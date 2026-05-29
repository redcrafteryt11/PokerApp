/**
 * Pure Texas Hold'em state machine.
 * Every function is (state) → newState with no side effects.
 * Animations and UI state live separately — this engine is animation-agnostic.
 */
import type { GameState, GameAction, Pot, RoundResult, ActionLogEntry } from '@/types/game'
import type { Player } from '@/types/player'
import { createDeck, shuffleDeck, dealCards } from './deck'
import { evaluateHand, compareHands } from './hand-evaluator'
import { createRNG, randomSeed, type SeededRNG } from '@/lib/rng'

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function getActivePlayers(players: Player[]): Player[] {
  return players.filter(p => p.status === 'active' || p.status === 'all-in')
}

export function getNonFoldedPlayers(players: Player[]): Player[] {
  return players.filter(p => p.status !== 'folded' && p.status !== 'sitting-out' && p.status !== 'waiting')
}

function nextSeatIndex(players: Player[], fromIndex: number): number {
  const n = players.length
  for (let i = 1; i <= n; i++) {
    const idx = (fromIndex + i) % n
    if (players[idx].status !== 'sitting-out' && players[idx].status !== 'waiting' && players[idx].chips > 0) {
      return idx
    }
  }
  return fromIndex
}

function nextActiveIndex(players: Player[], fromIndex: number): number {
  const n = players.length
  for (let i = 1; i <= n; i++) {
    const idx = (fromIndex + i) % n
    if (players[idx].status === 'active') return idx
  }
  return -1
}

export function totalPot(pots: Pot[]): number {
  return pots.reduce((s, p) => s + p.amount, 0)
}

// ─── Side-pot calculation ─────────────────────────────────────────────────────

export function buildPots(players: Player[]): Pot[] {
  const levels = [...new Set(players.filter(p => p.totalBetThisHand > 0).map(p => p.totalBetThisHand))].sort((a, b) => a - b)

  const pots: Pot[] = []
  let prev = 0

  for (const level of levels) {
    const contributors = players.filter(p => p.totalBetThisHand >= level)
    const contribution = (level - prev) * contributors.length

    if (contribution <= 0) { prev = level; continue }

    const eligible = contributors.filter(p => p.status !== 'folded').map(p => p.id)

    // Merge consecutive pots with identical eligibility
    const last = pots[pots.length - 1]
    if (last && last.eligiblePlayerIds.length === eligible.length && last.eligiblePlayerIds.every(id => eligible.includes(id))) {
      last.amount += contribution
    } else {
      pots.push({ amount: contribution, eligiblePlayerIds: eligible })
    }

    prev = level
  }

  return pots
}

// ─── Betting-round completion ────────────────────────────────────────────────

export function isBettingRoundComplete(state: GameState): boolean {
  const active = state.players.filter(p => p.status === 'active')

  // Only one or zero active players left → round over
  if (active.length <= 1) return true

  // All active players must have matched minBet
  return active.every(p => p.currentBet === state.minBet)
}

// ─── Start new hand ───────────────────────────────────────────────────────────

export function startNewHand(state: GameState, rng?: SeededRNG): GameState {
  const seed = rng ? state.rngSeed : randomSeed()
  const r = rng ?? createRNG(seed)

  // Remove busted players
  const eligiblePlayers = state.players
    .filter(p => p.chips > 0)
    .map(p => ({
      ...p,
      status: 'active' as const,
      holeCards: [],
      holeCardsRevealed: false,
      currentBet: 0,
      totalBetThisHand: 0,
      isDealer: false,
      isSmallBlind: false,
      isBigBlind: false,
    }))

  if (eligiblePlayers.length < 2) return state // can't deal

  // Rotate dealer
  let newDealerIdx = nextSeatIndex(eligiblePlayers, state.dealerIndex)
  eligiblePlayers[newDealerIdx] = { ...eligiblePlayers[newDealerIdx], isDealer: true }

  const sbIdx = nextSeatIndex(eligiblePlayers, newDealerIdx)
  const bbIdx = nextSeatIndex(eligiblePlayers, sbIdx)

  // Post blinds
  const { bigBlind, smallBlind } = state
  let players: Player[] = eligiblePlayers.map((p, i) => {
    if (i === sbIdx) {
      const bet = Math.min(smallBlind, p.chips)
      return { ...p, isSmallBlind: true, chips: p.chips - bet, currentBet: bet, totalBetThisHand: bet, status: bet === p.chips ? 'all-in' as const : 'active' as const }
    }
    if (i === bbIdx) {
      const bet = Math.min(bigBlind, p.chips)
      return { ...p, isBigBlind: true, chips: p.chips - bet, currentBet: bet, totalBetThisHand: bet, status: bet === p.chips ? 'all-in' as const : 'active' as const }
    }
    return p
  })

  // Deal hole cards
  let deck = shuffleDeck(createDeck(), r)
  for (const p of players) {
    const { cards, remainingDeck } = dealCards(deck, 2)
    deck = remainingDeck
    players = players.map((pl): Player => pl.id === p.id ? { ...pl, holeCards: cards } : pl)
  }

  const firstToAct = nextActiveIndex(players, bbIdx)

  return {
    ...state,
    phase: 'pre-flop',
    players,
    communityCards: [],
    deck,
    pots: [],
    currentPlayerIndex: firstToAct,
    dealerIndex: newDealerIdx,
    minBet: bigBlind,
    lastRaiseAmount: bigBlind,
    roundNumber: state.roundNumber + 1,
    lastAction: null,
    roundResult: null,
    isAnimating: false,
    actionLog: [],
    rngSeed: seed,
  }
}

// ─── Apply player action ──────────────────────────────────────────────────────

export function applyAction(state: GameState, action: GameAction): GameState {
  const playerIdx = state.players.findIndex(p => p.id === action.playerId)
  if (playerIdx === -1) return state

  const player = state.players[playerIdx]
  let players = [...state.players]

  switch (action.type) {
    case 'fold': {
      players[playerIdx] = { ...player, status: 'folded' }
      break
    }

    case 'check': {
      // Valid only when player's currentBet already matches minBet
      if (player.currentBet !== state.minBet) return state
      break
    }

    case 'call': {
      const callAmount = Math.min(state.minBet - player.currentBet, player.chips)
      players[playerIdx] = {
        ...player,
        chips: player.chips - callAmount,
        currentBet: player.currentBet + callAmount,
        totalBetThisHand: player.totalBetThisHand + callAmount,
        status: player.chips - callAmount === 0 ? 'all-in' : 'active',
      }
      break
    }

    case 'raise': {
      const raiseTotal = action.amount ?? state.minBet * 2
      const raiseBy = raiseTotal - player.currentBet
      if (raiseBy <= 0 || raiseBy > player.chips) return state
      players[playerIdx] = {
        ...player,
        chips: player.chips - raiseBy,
        currentBet: raiseTotal,
        totalBetThisHand: player.totalBetThisHand + raiseBy,
        status: player.chips - raiseBy === 0 ? 'all-in' : 'active',
      }
      break
    }

    case 'all-in': {
      const allIn = player.chips
      players[playerIdx] = {
        ...player,
        chips: 0,
        currentBet: player.currentBet + allIn,
        totalBetThisHand: player.totalBetThisHand + allIn,
        status: 'all-in',
      }
      break
    }
  }

  // Update minBet after raise/all-in
  let minBet = state.minBet
  let lastRaiseAmount = state.lastRaiseAmount

  if (action.type === 'raise' || action.type === 'all-in') {
    const newBet = players[playerIdx].currentBet
    if (newBet > minBet) {
      lastRaiseAmount = newBet - minBet
      minBet = newBet
    }
  }

  // Rebuild pots from all bets
  const pots = buildPots(players)

  const logEntry: ActionLogEntry = {
    sequence: state.actionLog.length,
    phase: state.phase,
    action,
    potAfter: pots.reduce((s, p) => s + p.amount, 0),
  }

  let newState: GameState = {
    ...state,
    players,
    pots,
    minBet,
    lastRaiseAmount,
    lastAction: action,
    actionLog: [...state.actionLog, logEntry],
  }

  // Advance to next active player
  const nextIdx = nextActiveIndex(newState.players, playerIdx)
  newState = { ...newState, currentPlayerIndex: nextIdx === -1 ? playerIdx : nextIdx }

  // Check if betting round or hand is complete
  const nonFolded = getNonFoldedPlayers(newState.players)

  if (nonFolded.length === 1) {
    // Everyone else folded — single winner
    return resolveShowdown(newState)
  }

  if (isBettingRoundComplete(newState)) {
    return advancePhase(newState)
  }

  return newState
}

// ─── Advance game phase ───────────────────────────────────────────────────────

export function advancePhase(state: GameState, rng?: SeededRNG): GameState {
  // Reset per-round bets before dealing new community cards
  const resetPlayers = state.players.map(p =>
    p.status === 'active' ? { ...p, currentBet: 0 } : p,
  )

  const firstToAct = nextActiveIndex(resetPlayers, state.dealerIndex)

  let newState: GameState = { ...state, players: resetPlayers, minBet: 0, lastRaiseAmount: state.bigBlind, currentPlayerIndex: firstToAct }

  switch (state.phase) {
    case 'pre-flop': {
      const { cards, remainingDeck } = dealCards(state.deck, 3)
      return { ...newState, phase: 'flop', communityCards: cards, deck: remainingDeck }
    }
    case 'flop': {
      const { cards, remainingDeck } = dealCards(state.deck, 1)
      return { ...newState, phase: 'turn', communityCards: [...state.communityCards, ...cards], deck: remainingDeck }
    }
    case 'turn': {
      const { cards, remainingDeck } = dealCards(state.deck, 1)
      return { ...newState, phase: 'river', communityCards: [...state.communityCards, ...cards], deck: remainingDeck }
    }
    case 'river':
      return resolveShowdown(newState)
    default:
      return state
  }
}

// ─── Showdown & winner resolution ─────────────────────────────────────────────

export function resolveShowdown(state: GameState): GameState {
  const nonFolded = getNonFoldedPlayers(state.players)

  // Reveal cards of all non-folded players
  let players = state.players.map(p => ({
    ...p,
    holeCardsRevealed: nonFolded.some(nf => nf.id === p.id),
  }))

  // Single winner (everyone else folded)
  if (nonFolded.length === 1) {
    const winner = nonFolded[0]
    const pot = totalPot(state.pots)
    players = players.map(p => p.id === winner.id ? { ...p, chips: p.chips + pot } : p)
    const roundResult: RoundResult = {
      winners: [{ playerId: winner.id, amount: pot }],
      allHandResults: [],
    }
    return { ...state, players, phase: 'round-over', roundResult }
  }

  // Evaluate hands
  const handResults = nonFolded.map(p => ({
    playerId: p.id,
    handResult: evaluateHand(p.holeCards, state.communityCards),
  }))

  // Distribute each pot
  const winnings = new Map<string, number>()
  const allWinners: RoundResult['winners'] = []

  for (const pot of state.pots) {
    const contenders = handResults.filter(hr => pot.eligiblePlayerIds.includes(hr.playerId))
    if (contenders.length === 0) continue

    contenders.sort((a, b) => compareHands(b.handResult, a.handResult))
    const best = contenders[0].handResult
    const potWinners = contenders.filter(hr => compareHands(hr.handResult, best) === 0)

    const share = Math.floor(pot.amount / potWinners.length)
    const remainder = pot.amount % potWinners.length

    potWinners.forEach((hw, idx) => {
      const amount = share + (idx === 0 ? remainder : 0)
      winnings.set(hw.playerId, (winnings.get(hw.playerId) ?? 0) + amount)
      allWinners.push({ playerId: hw.playerId, amount, handResult: hw.handResult })
    })
  }

  players = players.map(p => ({ ...p, chips: p.chips + (winnings.get(p.id) ?? 0) }))

  const roundResult: RoundResult = {
    winners: allWinners,
    allHandResults: handResults,
  }

  return { ...state, players, phase: 'round-over', roundResult }
}

// ─── Initialise a fresh local-AI game ────────────────────────────────────────

export function createInitialGameState(
  humanName: string,
  aiCount: number,
  aiLevel: import('@/types/player').AILevel,
  startingChips = 1000,
  bigBlind = 20,
): GameState {
  const players: Player[] = [
    {
      id: 'human',
      name: humanName,
      chips: startingChips,
      holeCards: [],
      holeCardsRevealed: false,
      status: 'active',
      currentBet: 0,
      totalBetThisHand: 0,
      isDealer: false,
      isSmallBlind: false,
      isBigBlind: false,
      seatIndex: 0,
      isAI: false,
      isLocalPlayer: true,
    },
    ...Array.from({ length: aiCount }, (_, i) => ({
      id: `ai-${i + 1}`,
      name: `AI ${i + 1}`,
      chips: startingChips,
      holeCards: [],
      holeCardsRevealed: false,
      status: 'active' as const,
      currentBet: 0,
      totalBetThisHand: 0,
      isDealer: false,
      isSmallBlind: false,
      isBigBlind: false,
      seatIndex: i + 1,
      isAI: true,
      aiLevel,
      isLocalPlayer: false,
    })),
  ]

  const seed = randomSeed()

  const blank: GameState = {
    phase: 'idle',
    mode: 'local-ai',
    players,
    communityCards: [],
    deck: [],
    pots: [],
    currentPlayerIndex: 0,
    dealerIndex: players.length - 1, // will be rotated on first deal
    minBet: bigBlind,
    bigBlind,
    smallBlind: bigBlind / 2,
    lastRaiseAmount: bigBlind,
    roundNumber: 0,
    lastAction: null,
    roundResult: null,
    isAnimating: false,
    actionLog: [],
    rngSeed: seed,
  }

  return startNewHand(blank, createRNG(seed))
}
