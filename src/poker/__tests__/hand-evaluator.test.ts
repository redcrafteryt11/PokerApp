import { describe, it, expect } from 'vitest'
import { evaluateFive, evaluateHand, compareHands } from '../hand-evaluator'
import type { Card } from '@/types/card'

function c(rank: number, suit: string): Card {
  return { rank: rank as Card['rank'], suit: suit as Card['suit'], id: `${rank}-${suit}` }
}

describe('evaluateFive', () => {
  it('detects royal flush', () => {
    const result = evaluateFive([c(14,'spades'), c(13,'spades'), c(12,'spades'), c(11,'spades'), c(10,'spades')])
    expect(result.rank).toBe('royal-flush')
  })

  it('detects straight flush', () => {
    const result = evaluateFive([c(9,'hearts'), c(8,'hearts'), c(7,'hearts'), c(6,'hearts'), c(5,'hearts')])
    expect(result.rank).toBe('straight-flush')
    expect(result.tiebreakers[0]).toBe(9)
  })

  it('detects four of a kind', () => {
    const result = evaluateFive([c(8,'spades'), c(8,'hearts'), c(8,'diamonds'), c(8,'clubs'), c(3,'spades')])
    expect(result.rank).toBe('four-of-a-kind')
    expect(result.tiebreakers[0]).toBe(8)
  })

  it('detects full house', () => {
    const result = evaluateFive([c(10,'spades'), c(10,'hearts'), c(10,'diamonds'), c(7,'clubs'), c(7,'spades')])
    expect(result.rank).toBe('full-house')
    expect(result.tiebreakers).toEqual([10, 7])
  })

  it('detects flush', () => {
    const result = evaluateFive([c(14,'clubs'), c(10,'clubs'), c(7,'clubs'), c(5,'clubs'), c(2,'clubs')])
    expect(result.rank).toBe('flush')
  })

  it('detects straight', () => {
    const result = evaluateFive([c(9,'spades'), c(8,'hearts'), c(7,'clubs'), c(6,'diamonds'), c(5,'spades')])
    expect(result.rank).toBe('straight')
    expect(result.tiebreakers[0]).toBe(9)
  })

  it('detects wheel straight (A-2-3-4-5)', () => {
    const result = evaluateFive([c(14,'spades'), c(2,'hearts'), c(3,'clubs'), c(4,'diamonds'), c(5,'spades')])
    expect(result.rank).toBe('straight')
    expect(result.tiebreakers[0]).toBe(5)
  })

  it('detects three of a kind', () => {
    const result = evaluateFive([c(6,'spades'), c(6,'hearts'), c(6,'clubs'), c(14,'diamonds'), c(9,'spades')])
    expect(result.rank).toBe('three-of-a-kind')
  })

  it('detects two pair', () => {
    const result = evaluateFive([c(13,'spades'), c(13,'hearts'), c(11,'clubs'), c(11,'diamonds'), c(2,'spades')])
    expect(result.rank).toBe('two-pair')
    expect(result.tiebreakers[0]).toBe(13)
    expect(result.tiebreakers[1]).toBe(11)
  })

  it('detects pair', () => {
    const result = evaluateFive([c(5,'spades'), c(5,'hearts'), c(14,'clubs'), c(13,'diamonds'), c(9,'spades')])
    expect(result.rank).toBe('pair')
    expect(result.tiebreakers[0]).toBe(5)
  })

  it('detects high card', () => {
    const result = evaluateFive([c(14,'spades'), c(9,'hearts'), c(7,'clubs'), c(5,'diamonds'), c(2,'spades')])
    expect(result.rank).toBe('high-card')
    expect(result.tiebreakers[0]).toBe(14)
  })
})

describe('evaluateHand (7 cards)', () => {
  it('finds best 5 from 7', () => {
    const hole = [c(14,'spades'), c(13,'spades')]
    const community = [c(12,'spades'), c(11,'spades'), c(10,'spades'), c(2,'hearts'), c(3,'clubs')]
    const result = evaluateHand(hole, community)
    expect(result.rank).toBe('royal-flush')
  })

  it('picks best hand from multiple options', () => {
    const hole = [c(7,'spades'), c(7,'hearts')]
    const community = [c(7,'clubs'), c(7,'diamonds'), c(14,'spades'), c(2,'hearts'), c(3,'clubs')]
    const result = evaluateHand(hole, community)
    expect(result.rank).toBe('four-of-a-kind')
  })
})

describe('compareHands', () => {
  it('higher rank wins', () => {
    const flush = evaluateFive([c(14,'clubs'), c(10,'clubs'), c(7,'clubs'), c(5,'clubs'), c(2,'clubs')])
    const straight = evaluateFive([c(9,'spades'), c(8,'hearts'), c(7,'clubs'), c(6,'diamonds'), c(5,'spades')])
    expect(compareHands(flush, straight)).toBeGreaterThan(0)
  })

  it('same rank uses kickers', () => {
    const highA = evaluateFive([c(14,'spades'), c(10,'hearts'), c(7,'clubs'), c(4,'diamonds'), c(2,'spades')])
    const highK = evaluateFive([c(13,'spades'), c(10,'hearts'), c(7,'clubs'), c(4,'diamonds'), c(2,'spades')])
    expect(compareHands(highA, highK)).toBeGreaterThan(0)
  })

  it('returns 0 for exact tie', () => {
    const a = evaluateFive([c(14,'spades'), c(13,'hearts'), c(7,'clubs'), c(4,'diamonds'), c(2,'spades')])
    const b = evaluateFive([c(14,'hearts'), c(13,'clubs'), c(7,'spades'), c(4,'clubs'), c(2,'hearts')])
    expect(compareHands(a, b)).toBe(0)
  })
})
