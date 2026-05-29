import { useCallback, useRef } from 'react'
import { useSettingsStore } from '@/store/settings-store'

type SoundKey = 'cardDeal' | 'chipPlace' | 'chipCollect' | 'buttonClick' | 'fold' | 'win'

const FREQUENCIES: Record<SoundKey, { freq: number; duration: number; type: OscillatorType }> = {
  cardDeal:    { freq: 1200, duration: 0.06, type: 'sine' },
  chipPlace:   { freq: 600,  duration: 0.08, type: 'square' },
  chipCollect: { freq: 800,  duration: 0.12, type: 'sine' },
  buttonClick: { freq: 900,  duration: 0.04, type: 'sine' },
  fold:        { freq: 300,  duration: 0.10, type: 'sawtooth' },
  win:         { freq: 523,  duration: 0.30, type: 'sine' },
}

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') audioCtx.resume()
  return audioCtx
}

function playTone(freq: number, duration: number, type: OscillatorType, volume: number): void {
  try {
    const ctx = getAudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    gain.gain.setValueAtTime(volume * 0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  } catch {
    // AudioContext unavailable (e.g., test environment)
  }
}

export function useAudioManager() {
  const masterVolume = useSettingsStore(s => s.masterVolume)
  const sfxVolume = useSettingsStore(s => s.sfxVolume)

  const play = useCallback((sound: SoundKey) => {
    const volume = masterVolume * sfxVolume
    const config = FREQUENCIES[sound]
    playTone(config.freq, config.duration, config.type, volume)
  }, [masterVolume, sfxVolume])

  return { play }
}
