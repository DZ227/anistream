'use client'

import { useState } from 'react'
import type { IVideoSource } from '@/models/Episode'

interface Props {
  sources: IVideoSource[]
  selected: IVideoSource | null
  onSelect: (source: IVideoSource) => void
}

export default function ServerSelector({ sources, selected, onSelect }: Props) {
  const qualities = ['360p', '480p', '720p', '1080p'] as const
  const servers   = [...new Set(sources.map(s => s.server_name))]
  const speeds    = [0.5, 0.75, 1, 1.25, 1.5, 2]
  const [speed, setSpeed] = useState(1)
  const [audioLang, setAudioLang] = useState<'sub' | 'dub'>('sub')

  return (
    <div className="bg-bg3 border border-border rounded-xl p-4 space-y-3">
      {/* Servers */}
      <Row label="Server">
        {servers.map(s => (
          <Chip
            key={s}
            active={selected?.server_name === s}
            onClick={() => {
              const src = sources.find(x => x.server_name === s) ?? null
              if (src) onSelect(src)
            }}
          >{s}</Chip>
        ))}
      </Row>

      {/* Quality */}
      <Row label="Quality">
        {qualities.map(q => {
          const src = sources.find(s => s.quality === q && s.server_name === selected?.server_name)
          return (
            <Chip
              key={q}
              active={selected?.quality === q}
              disabled={!src}
              onClick={() => src && onSelect(src)}
            >{q}</Chip>
          )
        })}
      </Row>

      {/* Speed */}
      <Row label="Speed">
        {speeds.map(s => (
          <Chip key={s} active={speed === s} onClick={() => setSpeed(s)}>
            {s}×
          </Chip>
        ))}
      </Row>

      {/* Audio */}
      <Row label="Audio">
        <Chip active={audioLang === 'sub'} onClick={() => setAudioLang('sub')}>Japanese (Sub)</Chip>
        <Chip active={audioLang === 'dub'} onClick={() => setAudioLang('dub')}>English (Dub)</Chip>
      </Row>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-[10px] font-display font-bold uppercase tracking-wider text-muted w-14 flex-shrink-0">
        {label}
      </span>
      <div className="flex gap-2 flex-wrap">{children}</div>
    </div>
  )
}

function Chip({ active, disabled, onClick, children }: {
  active: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold border transition-all ${
        active
          ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
          : disabled
          ? 'opacity-30 cursor-not-allowed border-border text-muted'
          : 'border-border text-muted hover:border-indigo-500/40 hover:text-indigo-400'
      }`}
    >
      {children}
    </button>
  )
}