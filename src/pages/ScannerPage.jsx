import React from 'react'
import { ScanLine, Radio, AlertCircle } from 'lucide-react'
import { useScan } from '../context/ScanContext'

const statusStyle = {
  running:   { color: '#00f5a0', border: 'rgba(0,245,160,0.3)',   bg: 'rgba(0,245,160,0.05)',  label: '● SCANNING' },
  completed: { color: '#00f5a0', border: 'rgba(0,245,160,0.3)',   bg: 'transparent',             label: '✓ COMPLETED' },
  error:     { color: '#ff4560', border: 'rgba(255,69,96,0.3)',   bg: 'rgba(255,69,96,0.05)',  label: '✕ ERROR' },
  idle:      { color: '#4a6a80', border: '#1a2e44',               bg: 'transparent',             label: '○ IDLE' },
}

const feedColor = { error: '#ff4560', success: '#00f5a0', warning: '#f5a623', info: '#c8dce8' }

const ScannerPage = () => {
  const { scanStatus, scanProgress, targetURL, activeScanId, actionPlan, liveFeed } = useScan()
  const ss = statusStyle[scanStatus] || statusStyle.idle

  return (
    <div className='flex flex-col gap-6'>

      {/* Header */}
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold text-white tracking-tight'>
            Scan <span style={{ color: '#00f5a0' }}>Manager</span>
          </h1>
          <p className='font-mono text-[11px] mt-1' style={{ color: '#4a6a80' }}>
            $ vibeguard scan --status --live
          </p>
        </div>
        <span className='font-mono text-[11px] font-bold px-3 py-1.5 rounded-lg'
          style={{ color: ss.color, border: `1px solid ${ss.border}`, background: ss.bg }}>
          {ss.label}
        </span>
      </div>

      {/* Status + Plan row */}
      <div className='grid grid-cols-2 gap-5'>

        {/* Current Scan Card */}
        <div className='rounded-xl p-5' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <p className='font-mono text-[10px] tracking-widest uppercase mb-5' style={{ color: '#4a6a80' }}>
            Current Scan
          </p>

          <div className='flex flex-col gap-4'>
            <div>
              <p className='font-mono text-[10px] mb-1' style={{ color: '#4a6a80' }}>TARGET</p>
              <p className='text-sm font-bold text-white truncate'>{targetURL || '—'}</p>
            </div>
            <div>
              <p className='font-mono text-[10px] mb-1' style={{ color: '#4a6a80' }}>SCAN ID</p>
              <p className='font-mono text-[11px] truncate' style={{ color: '#c8dce8' }}>{activeScanId || '—'}</p>
            </div>
            <div>
              <div className='flex items-center justify-between mb-2'>
                <p className='font-mono text-[10px]' style={{ color: '#4a6a80' }}>PROGRESS</p>
                <p className='font-mono text-[11px] font-bold tabular-nums' style={{ color: '#00f5a0' }}>{scanProgress}%</p>
              </div>
              <div className='w-full h-1.5 rounded-full overflow-hidden' style={{ background: '#1a2e44' }}>
                <div
                  className='h-full rounded-full transition-all duration-500'
                  style={{
                    width: `${scanProgress}%`,
                    background: 'linear-gradient(90deg, #00b4d8, #00f5a0)',
                    boxShadow: scanProgress > 0 ? '0 0 8px rgba(0,245,160,0.4)' : 'none'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Plan Card */}
        <div className='rounded-xl p-5' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <p className='font-mono text-[10px] tracking-widest uppercase mb-5' style={{ color: '#4a6a80' }}>
            Action Plan
          </p>

          {actionPlan.length === 0 ? (
            <div className='flex flex-col items-center justify-center h-28 gap-2'>
              <ScanLine size={24} style={{ color: '#1a2e44' }} />
              <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>No active scan</p>
            </div>
          ) : (
            <div className='flex flex-col gap-2.5 max-h-44 overflow-y-auto pr-1'>
              {actionPlan.map((step, i) => {
                const done = step.includes('Completed')
                const err = step.includes('Error')
                return (
                  <div key={i} className='flex items-start gap-2.5'>
                    <span className='font-mono text-[11px] mt-0.5 shrink-0'
                      style={{ color: done ? '#00f5a0' : err ? '#ff4560' : '#f5a623' }}>
                      {done ? '✓' : err ? '✕' : '●'}
                    </span>
                    <p className='font-mono text-[11px] leading-relaxed' style={{ color: '#c8dce8' }}>{step}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Feed */}
      <div className='rounded-xl overflow-hidden' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
        <div className='px-5 py-3 flex items-center justify-between' style={{ borderBottom: '1px solid #1a2e44' }}>
          <div className='flex items-center gap-2'>
            <Radio size={13} style={{ color: '#4a6a80' }} />
            <p className='font-mono text-[10px] tracking-widest uppercase' style={{ color: '#4a6a80' }}>Live Feed</p>
          </div>
          {scanStatus === 'running' && (
            <span className='flex items-center gap-1.5 font-mono text-[10px] font-bold' style={{ color: '#00f5a0' }}>
              <span className='w-1.5 h-1.5 rounded-full bg-[#00f5a0] animate-pulse' />
              LIVE
            </span>
          )}
          {scanStatus === 'error' && (
            <span className='flex items-center gap-1.5 font-mono text-[10px]' style={{ color: '#ff4560' }}>
              <AlertCircle size={11} /> ERROR
            </span>
          )}
        </div>

        <div className='p-4 h-72 overflow-y-auto flex flex-col gap-1.5'>
          {liveFeed.length === 0 ? (
            <div className='flex items-center justify-center h-full'>
              <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>
                Waiting for scan activity...
              </p>
            </div>
          ) : (
            [...liveFeed].reverse().map((item, i) => (
              <div key={i} className='flex items-start gap-3 font-mono text-[11px]'>
                <span className='shrink-0 tabular-nums' style={{ color: '#2a4a64' }}>{item.time}</span>
                <span className='leading-relaxed' style={{ color: feedColor[item.type] || '#c8dce8' }}>
                  {item.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  )
}

export default ScannerPage
