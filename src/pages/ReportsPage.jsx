import React, { useState, useEffect } from 'react'
import { FileText, AlertTriangle } from 'lucide-react'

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

const ReportsPage = () => {
  const [reports, setReports] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    fetch('http://localhost:5050/api/reports')
      .then(r => r.json())
      .then(d => setReports(d.reports || d.data?.reports || []))
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (!selected?.id) return
    fetch(`http://localhost:5050/api/report/${selected.id}`)
      .then(r => r.json())
      .then(d => setSelected(prev => ({ ...prev, findings: d.findings || d.data?.findings || [], summary: d.summary || d.data?.summary })))
      .catch(console.error)
  }, [selected?.id])

  const summaryStats = selected?.summary ? [
    { label: 'Total',    count: selected.summary.total_vulnerabilities, color: '#00f5a0' },
    { label: 'Critical', count: selected.summary.severity_counts?.critical || 0, color: '#ff4560' },
    { label: 'High',     count: selected.summary.severity_counts?.high || 0,     color: '#f5a623' },
    { label: 'Medium',   count: selected.summary.severity_counts?.medium || 0,   color: '#7b61ff' },
  ] : []

  return (
    <div className='flex flex-col gap-6'>

      {/* Header */}
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold text-white tracking-tight'>
            Scan <span style={{ color: '#00f5a0' }}>Reports</span>
          </h1>
          <p className='font-mono text-[11px] mt-1' style={{ color: '#4a6a80' }}>
            $ vibeguard reports --list --sort date
          </p>
        </div>
        <span className='font-mono text-[10px] px-3 py-1 rounded-lg'
          style={{ color: '#4a6a80', border: '1px solid #1a2e44' }}>
          {reports.length} reports
        </span>
      </div>

      <div className='flex gap-5'>

        {/* Reports List */}
        <div className='flex flex-col gap-2.5 w-[38%] shrink-0'>
          {reports.length === 0 ? (
            <div className='rounded-xl p-10 flex flex-col items-center gap-3'
              style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
              <FileText size={32} style={{ color: '#1a2e44' }} />
              <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>No reports found</p>
            </div>
          ) : (
            reports.map((report) => {
              const isSelected = selected?.id === report.id
              return (
                <button
                  key={report.id}
                  onClick={() => setSelected(report)}
                  className='w-full text-left rounded-xl p-4 transition-all duration-150'
                  style={{
                    background: isSelected ? 'rgba(0,245,160,0.05)' : '#0b1520',
                    border: `1px solid ${isSelected ? 'rgba(0,245,160,0.35)' : '#1a2e44'}`,
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = '#2a4a64' }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = '#1a2e44' }}>
                  <div className='flex items-start gap-3'>
                    <div className='w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5'
                      style={{
                        background: isSelected ? 'rgba(0,245,160,0.1)' : 'rgba(26,46,68,0.8)',
                        border: `1px solid ${isSelected ? 'rgba(0,245,160,0.2)' : '#1a2e44'}`
                      }}>
                      <FileText size={14} style={{ color: isSelected ? '#00f5a0' : '#4a6a80' }} />
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='text-sm font-bold text-white truncate mb-1'>{report.url}</p>
                      <div className='flex items-center justify-between gap-2'>
                        <span className='font-mono text-[10px]' style={{ color: '#4a6a80' }}>{report.date}</span>
                        <span className='font-mono text-[10px] font-bold px-2 py-0.5 rounded shrink-0'
                          style={{
                            color: report.vulnerabilities > 0 ? '#ff4560' : '#00f5a0',
                            background: report.vulnerabilities > 0 ? 'rgba(255,69,96,0.1)' : 'rgba(0,245,160,0.1)',
                            border: `1px solid ${report.vulnerabilities > 0 ? 'rgba(255,69,96,0.2)' : 'rgba(0,245,160,0.2)'}`
                          }}>
                          {report.vulnerabilities > 0 && <span className='mr-1'>⚠</span>}
                          {report.vulnerabilities} vuln{report.vulnerabilities !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Report Detail */}
        <div className='flex-1 min-w-0'>
          {!selected ? (
            <div className='rounded-xl flex flex-col items-center justify-center gap-3 py-20'
              style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
              <FileText size={36} style={{ color: '#1a2e44' }} />
              <p className='font-mono text-[11px]' style={{ color: '#4a6a80' }}>Select a report to view details</p>
            </div>
          ) : (
            <div className='flex flex-col gap-4'>

              {/* Summary Cards */}
              {summaryStats.length > 0 && (
                <div className='grid grid-cols-4 gap-3'>
                  {summaryStats.map((stat) => (
                    <div key={stat.label} className='rounded-xl p-4'
                      style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
                      <p className='font-mono text-[10px] tracking-widest uppercase mb-2' style={{ color: stat.color }}>
                        {stat.label}
                      </p>
                      <p className='text-3xl font-extrabold leading-none' style={{ color: stat.color }}>
                        {stat.count}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Findings Table */}
              <div className='rounded-xl overflow-hidden' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
                <div className='px-5 py-3 flex items-center gap-2' style={{ borderBottom: '1px solid #1a2e44' }}>
                  <AlertTriangle size={13} style={{ color: '#f5a623' }} />
                  <h2 className='text-sm font-bold text-white'>Findings</h2>
                </div>
                <table className='w-full'>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #1a2e44' }}>
                      {['Title', 'Severity', 'Validated'].map(h => (
                        <th key={h} className='text-left font-mono text-[10px] tracking-widest uppercase px-5 py-3'
                          style={{ color: '#4a6a80' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.findings?.map((f, i) => (
                      <tr key={i} className='transition-colors'
                        style={{ borderBottom: '1px solid #1a2e44' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <td className='px-5 py-3 text-sm' style={{ color: '#c8dce8' }}>{f.title}</td>
                        <td className='px-5 py-3'><SevBadge severity={f.severity} /></td>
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
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  )
}

export default ReportsPage
