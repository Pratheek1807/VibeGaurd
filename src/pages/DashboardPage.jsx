import React from 'react'
import { ShieldOff } from 'lucide-react'
import { useScan } from '../context/ScanContext'

const SEV = {
  critical: { color: '#ff4560', bg: 'rgba(255,69,96,0.07)', border: 'rgba(255,69,96,0.15)' },
  high:     { color: '#f5a623', bg: 'rgba(245,166,35,0.07)', border: 'rgba(245,166,35,0.15)' },
  medium:   { color: '#7b61ff', bg: 'rgba(123,97,255,0.07)', border: 'rgba(123,97,255,0.15)' },
  low:      { color: '#4a6a80', bg: 'rgba(74,106,128,0.07)', border: 'rgba(74,106,128,0.15)' },
  info:     { color: '#00b4d8', bg: 'rgba(0,180,216,0.07)', border: 'rgba(0,180,216,0.15)' },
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

const DashboardPage = () => {
  const { findings } = useScan()
  const [selected, setSelected] = React.useState(null)

  const stats = [
    { label: 'Critical', count: findings.filter(f => f.severity === 'critical').length, ...SEV.critical },
    { label: 'High',     count: findings.filter(f => f.severity === 'high').length,     ...SEV.high },
    { label: 'Medium',   count: findings.filter(f => f.severity === 'medium').length,   ...SEV.medium },
    { label: 'Total',    count: findings.length, color: '#00f5a0', bg: 'rgba(0,245,160,0.07)', border: 'rgba(0,245,160,0.15)' },
  ]

  return (
    <div className='flex flex-col gap-6'>

      {/* Header */}
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold text-white tracking-tight'>
            Security <span style={{ color: '#00f5a0' }}>Dashboard</span>
          </h1>
          <p className='font-mono text-[11px] mt-1' style={{ color: '#4a6a80' }}>
            $ vibeguard scan --provider gemini --model gemini-2.0-flash
          </p>
        </div>
        <span className='font-mono text-[10px] px-3 py-1 rounded-lg'
          style={{ color: '#4a6a80', border: '1px solid #1a2e44' }}>
          {findings.length} findings
        </span>
      </div>

      {/* Stat Cards */}
      <div className='grid grid-cols-4 gap-4'>
        {stats.map((stat) => (
          <div key={stat.label} className='rounded-xl p-5 flex flex-col gap-2'
            style={{ background: stat.bg, border: `1px solid ${stat.border}` }}>
            <p className='font-mono text-[10px] tracking-widest uppercase' style={{ color: stat.color }}>
              {stat.label}
            </p>
            <p className='text-4xl font-extrabold leading-none tracking-tight' style={{ color: stat.color }}>
              {stat.count}
            </p>
          </div>
        ))}
      </div>

      {/* Findings Table */}
      <div className='rounded-xl overflow-hidden' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
        <div className='px-5 py-4 flex items-center justify-between' style={{ borderBottom: '1px solid #1a2e44' }}>
          <h2 className='text-sm font-bold text-white'>Findings</h2>
          <span className='font-mono text-[10px]' style={{ color: '#4a6a80' }}>
            Click a row to inspect
          </span>
        </div>

        {findings.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16 gap-3'>
            <ShieldOff size={36} style={{ color: '#1a2e44' }} />
            <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>No findings yet — run a scan to start</p>
          </div>
        ) : (
          <table className='w-full'>
            <thead>
              <tr style={{ borderBottom: '1px solid #1a2e44' }}>
                {['Vulnerability', 'Type', 'Severity', 'Target', 'Validated'].map(h => (
                  <th key={h} className='text-left font-mono text-[10px] tracking-widest uppercase px-5 py-3'
                    style={{ color: '#4a6a80' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {findings.map((f, i) => (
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
                  <td className='px-5 py-3 font-mono text-xs' style={{ color: '#4a6a80' }}>{f.type}</td>
                  <td className='px-5 py-3'><SevBadge severity={f.severity} /></td>
                  <td className='px-5 py-3 font-mono text-xs max-w-[150px] truncate' style={{ color: '#4a6a80' }}>{f.target}</td>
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
        <div className='rounded-xl p-6' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <div className='flex items-start justify-between mb-5'>
            <div className='flex flex-col gap-2'>
              <h2 className='text-sm font-bold text-white'>{selected.title}</h2>
              <SevBadge severity={selected.severity} />
            </div>
            <button onClick={() => setSelected(null)}
              className='font-mono text-[10px] px-2 py-1 rounded transition-colors'
              style={{ color: '#4a6a80', border: '1px solid #1a2e44' }}
              onMouseEnter={e => e.currentTarget.style.color = '#c8dce8'}
              onMouseLeave={e => e.currentTarget.style.color = '#4a6a80'}>
              ✕ CLOSE
            </button>
          </div>

          <div className='grid grid-cols-2 gap-6'>
            <div className='flex flex-col gap-5'>
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: '#4a6a80' }}>Description</p>
                <p className='text-sm leading-relaxed' style={{ color: '#c8dce8' }}>{selected.description}</p>
              </div>
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: '#4a6a80' }}>Evidence</p>
                <p className='font-mono text-[11px] leading-relaxed p-3 rounded-lg'
                  style={{ color: '#00f5a0', background: 'rgba(0,245,160,0.04)', border: '1px solid rgba(0,245,160,0.15)' }}>
                  {selected.evidence}
                </p>
              </div>
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: '#4a6a80' }}>Impact</p>
                <p className='text-sm leading-relaxed' style={{ color: '#c8dce8' }}>{selected.impact}</p>
              </div>
            </div>

            <div className='flex flex-col gap-5'>
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: '#4a6a80' }}>Reproduction Steps</p>
                <ol className='flex flex-col gap-2'>
                  {selected.reproduction?.map((step, i) => (
                    <li key={i} className='flex gap-2 text-xs' style={{ color: '#c8dce8' }}>
                      <span className='font-mono font-bold shrink-0' style={{ color: '#00f5a0' }}>{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: '#4a6a80' }}>Remediation</p>
                <p className='text-sm leading-relaxed' style={{ color: '#c8dce8' }}>{selected.remediation}</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default DashboardPage
