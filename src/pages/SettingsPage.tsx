import React from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/components/shared/Modal'
import { Input } from '@/components/shared/Input'
import { Button } from '@/components/shared/Button'
import { useSettingsStore, type Settings } from '@/store/settings-store'
import { useUIStore } from '@/store/ui-store'

function VolumeSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <label className="text-xs text-gray-400 tracking-wider uppercase">{label}</label>
        <span className="text-xs text-gray-500 tabular-nums">{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-white h-1 rounded-full cursor-pointer"
      />
    </div>
  )
}

export function SettingsPage() {
  const settings = useSettingsStore()
  const open = useUIStore(s => s.settingsOpen)
  const setOpen = useUIStore(s => s.setSettingsOpen)

  function update(key: keyof Settings, value: unknown) {
    settings.update({ [key]: value } as Partial<Settings>)
  }

  const speedOptions: Settings['animationSpeed'][] = ['slow', 'normal', 'fast']

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Settings" maxWidth="max-w-sm">
      <div className="flex flex-col gap-6">
        <VolumeSlider label="Master volume" value={settings.masterVolume} onChange={v => update('masterVolume', v)} />
        <VolumeSlider label="SFX volume" value={settings.sfxVolume} onChange={v => update('sfxVolume', v)} />

        <Input
          label="Player name"
          value={settings.playerName}
          onChange={e => update('playerName', e.target.value)}
          maxLength={20}
        />

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-400 tracking-wider uppercase">Animation speed</label>
          <div className="flex gap-2">
            {speedOptions.map(s => (
              <button
                key={s}
                onClick={() => update('animationSpeed', s)}
                className={[
                  'flex-1 py-2 text-xs rounded-lg border transition-colors duration-150 capitalize',
                  settings.animationSpeed === s
                    ? 'border-white bg-white text-black'
                    : 'border-[#2a2a2a] text-gray-400 hover:border-white/30',
                ].join(' ')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Server URL"
          value={settings.serverUrl}
          onChange={e => update('serverUrl', e.target.value)}
          placeholder="http://localhost:3001"
        />

        <div className="flex gap-2 pt-2">
          <Button variant="ghost" size="sm" className="flex-1" onClick={settings.reset}>Reset defaults</Button>
          <Button variant="primary" size="sm" className="flex-1" onClick={() => setOpen(false)}>Done</Button>
        </div>
      </div>
    </Modal>
  )
}
