import React, { useState } from 'react'
import { ShieldOff, X } from 'lucide-react'
import { useScan } from '../context/ScanContext'

const SEV = {
  critical: { color: '#ff4560', bg: 'rgba(255,69,96,0.08)',  border: 'rgba(255,69,96,0.2)' },
  high:     { color: '#f5a623', bg: 'rgba(245,166,35,0.08)', border: 'rgba(245,166,35,0.2)' },
  medium:   { color: '#7b61ff', bg: 'rgba(123,97,255,0.08)', border: 'rgba(123,97,255,0.2)' },
  low:      { color: '#4a6a80', bg: 'rgba(74,106,128,0.08)', border: 'rgba(74,106,128,0.2)' },
  info:     { color: '#00b4d8', bg: 'rgba(0,180,216,0.08)',  border: 'rgba(0,180,216,0.2)' },
}

const SevBadge = ({ severity }) => {
  const s = SEV[severity] || SEV.low
  return (
    <span className='font-mono text-[10px] font-bold px-2 py-0.5 rounded'
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>
      {severity?.toUpperCase()}
    </span>
  )
}

const FILTERS = [
  { label: 'All',      value: 'all',      color: '#c8dce8' },
  { label: 'Critical', value: 'critical', color: '#ff4560' },
  { label: 'High',     value: 'high',     color: '#f5a623' },
  { label: 'Medium',   value: 'medium',   color: '#7b61ff' },
  { label: 'Low',      value: 'low',      color: '#4a6a80' },
  { label: 'Info',     value: 'info',     color: '#00b4d8' },
]

const VulnerabilitiesPage = () => {
  const { findings } = useScan()
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = filter === 'all' ? findings : findings.filter(f => f.severity === filter)

  return (
    <div className='flex flex-col gap-6'>

      {/* Header */}
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold text-white tracking-tight'>
            Vulnerability <span style={{ color: '#00f5a0' }}>Explorer</span>
          </h1>
          <p className='font-mono text-[11px] mt-1' style={{ color: '#4a6a80' }}>
            $ vibeguard findings --list --sort severity
          </p>
        </div>
        <span className='font-mono text-[10px] px-3 py-1 rounded-lg'
          style={{ color: '#4a6a80', border: '1px solid #1a2e44' }}>
          {findings.length} total
        </span>
      </div>

      {/* Filter Bar */}
      <div className='flex items-center gap-2'>
        {FILTERS.map((f) => {
          const count = f.value === 'all' ? findings.length : findings.filter(x => x.severity === f.value).length
          const active = filter === f.value
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className='flex items-center gap-1.5 font-mono text-[11px] px-3 py-1.5 rounded-lg border transition-all duration-150'
              style={{
                color: active ? f.color : '#4a6a80',
                borderColor: active ? f.color : '#1a2e44',
                background: active ? `${f.color}12` : 'transparent',
              }}>
              {f.label}
              <span className='font-mono text-[10px] px-1.5 py-0.5 rounded-full'
                style={{
                  background: active ? `${f.color}20` : 'rgba(74,106,128,0.15)',
                  color: active ? f.color : '#4a6a80'
                }}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className='flex gap-5'>

        {/* Table */}
        <div className='flex-1 rounded-xl overflow-hidden min-w-0'
          style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <div className='px-5 py-3' style={{ borderBottom: '1px solid #1a2e44' }}>
            <h2 className='text-sm font-bold text-white'>
              {filtered.length} {filter === 'all' ? 'Total' : filter.charAt(0).toUpperCase() + filter.slice(1)} Findings
            </h2>
          </div>

          {filtered.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-16 gap-3'>
              <ShieldOff size={36} style={{ color: '#1a2e44' }} />
              <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>
                {findings.length === 0 ? 'No scan results yet' : 'No findings for this filter'}
              </p>
            </div>
          ) : (
            <table className='w-full'>
              <thead>
                <tr style={{ borderBottom: '1px solid #1a2e44' }}>
                  {['Title', 'Severity', 'Type', 'Validated'].map(h => (
                    <th key={h} className='text-left font-mono text-[10px] tracking-widest uppercase px-5 py-3'
                      style={{ color: '#4a6a80' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((f, i) => (
                  <tr
                    key={i}
                    onClick={() => setSelected(selected?.title === f.title ? null : f)}
                    className='cursor-pointer transition-colors'
                    style={{
                      borderBottom: '1px solid #1a2e44',
                      background: selected?.title === f.title ? 'rgba(0,245,160,0.04)' : undefined,
                    }}
                    onMouseEnter={e => { if (selected?.title !== f.title) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                    onMouseLeave={e => { if (selected?.title !== f.title) e.currentTarget.style.background = '' }}>
                    <td className='px-5 py-3 text-sm max-w-[200px] truncate' style={{ color: '#c8dce8' }}>{f.title}</td>
                    <td className='px-5 py-3'><SevBadge severity={f.severity} /></td>
                    <td className='px-5 py-3 font-mono text-xs max-w-[140px] truncate' style={{ color: '#4a6a80' }}>{f.type}</td>
                    <td className='px-5 py-3'>
                      <span className='font-mono text-[10px]'
                        style={{ color: f.validated ? '#00f5a0' : '#4a6a80' }}>
                        {f.validated ? '✓ Confirmed' : '○ Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className='w-[38%] shrink-0 rounded-xl p-5 flex flex-col gap-4 overflow-y-auto'
            style={{ background: '#0b1520', border: '1px solid #1a2e44', maxHeight: '600px' }}>

            <div className='flex items-start justify-between'>
              <SevBadge severity={selected.severity} />
              <button onClick={() => setSelected(null)}
                className='w-6 h-6 flex items-center justify-center rounded transition-colors'
                style={{ color: '#4a6a80' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c8dce8'}
                onMouseLeave={e => e.currentTarget.style.color = '#4a6a80'}>
                <X size={13} />
              </button>
            </div>

            <p className='text-sm font-bold text-white leading-snug'>{selected.title}</p>

            <div>
              <p className='font-mono text-[10px] tracking-widest uppercase mb-1.5' style={{ color: '#4a6a80' }}>Description</p>
              <p className='text-xs leading-relaxed' style={{ color: '#c8dce8' }}>{selected.description}</p>
            </div>

            <div>
              <p className='font-mono text-[10px] tracking-widest uppercase mb-1.5' style={{ color: '#4a6a80' }}>Evidence</p>
              <p className='font-mono text-[11px] leading-relaxed p-3 rounded-lg'
                style={{ color: '#00f5a0', background: 'rgba(0,245,160,0.04)', border: '1px solid rgba(0,245,160,0.15)' }}>
                {selected.evidence}
              </p>
            </div>

            {selected.reproduction?.length > 0 && (
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-1.5' style={{ color: '#4a6a80' }}>Reproduction</p>
                <ol className='flex flex-col gap-2'>
                  {selected.reproduction.map((step, i) => (
                    <li key={i} className='flex gap-2 text-xs' style={{ color: '#c8dce8' }}>
                      <span className='font-mono font-bold shrink-0' style={{ color: '#00f5a0' }}>{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div>
              <p className='font-mono text-[10px] tracking-widest uppercase mb-1.5' style={{ color: '#4a6a80' }}>Remediation</p>
              <p className='text-xs leading-relaxed' style={{ color: '#c8dce8' }}>{selected.remediation}</p>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}

export default VulnerabilitiesPage
