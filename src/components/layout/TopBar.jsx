import React, { useState } from 'react'
import { Shield, Globe, Play, Square, Loader } from 'lucide-react'
import { useScan } from '../../context/ScanContext'

const isValidURL = (url) => {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const TopBar = () => {
  const { targetURL, setTargetURL, sessionId, scanStatus,
    setScanStatus, setScanProgress, setActiveScanId, setFindings,
    scanProgress, addFeedItem } = useScan()
  const [urlError, setURLError] = useState('')

  const handleScan = async (e) => {
    e.preventDefault()
    if (!targetURL) return
    if (!isValidURL(targetURL)) {
      setURLError('Enter a valid URL starting with http:// or https://')
      return
    }
    setURLError('')
    setScanStatus('running')
    setScanProgress(0)

    try {
      const savedSettings = JSON.parse(localStorage.getItem('vibeguard_settings') || '{}')
      const keys = savedSettings.apiKeys || {}
      const activeProvider = savedSettings.provider || 'gemini'
      const GROQ_DEPRECATED = { 'llama3-8b-8192': 'llama-3.1-8b-instant', 'llama2-70b-4096': 'llama-3.1-70b-versatile', 'mixtral-8x7b-32768': 'llama-3.3-70b-versatile' }
      const DEFAULT_MODELS = { gemini: 'gemini-2.5-flash', groq: 'llama-3.1-8b-instant' }
      let savedModel = savedSettings.model || DEFAULT_MODELS[activeProvider] || 'gemini-2.5-flash'
      if (activeProvider === 'groq' && GROQ_DEPRECATED[savedModel]) savedModel = GROQ_DEPRECATED[savedModel]
      const config = {
        provider: activeProvider,
        model: savedModel,
        scope: savedSettings.scope || 'url',
        verbose: savedSettings.verbose || false,
      }
      // Pass whichever key is set for the active provider
      if (activeProvider === 'gemini' && keys.gemini) config.gemini_api_key = keys.gemini
      if (activeProvider === 'groq' && keys.groq) config.groq_api_key = keys.groq

      const res = await fetch('http://localhost:5050/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, url: targetURL, config })
      })
      const data = await res.json()
      const scan_id = data.scan_id || data.data?.scan_id
      if (scan_id) {
        setActiveScanId(scan_id)
        pollScanStatus(scan_id)
      } else {
        throw new Error('No scan_id received')
      }
    } catch (err) {
      console.error('Scan failed:', err)
      setScanStatus('idle')
      setURLError('Could not connect to server. Is it running?')
    }
  }

  const pollScanStatus = (scanId) => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:5050/api/scan/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scan_id: scanId, session_id: sessionId })
        })
        const data = await res.json()
        const scan = data.scan || data.data?.scan

        if (scan) {
          setScanProgress(scan.progress || 0)
          const activeStatuses = ['initializing', 'running', 'preparing', 'generating_report']
          if (activeStatuses.includes(scan.status)) {
            setScanStatus('running')
            addFeedItem(`Agent progress: ${scan.progress}%`, 'info')
          }
          if (scan.status === 'completed') {
            clearInterval(interval)
            setScanStatus('completed')
            addFeedItem('Scan completed successfully', 'success')
            if (scan.report_dir) {
              const reportRes = await fetch(`http://localhost:5050/api/report/${scan.report_dir}`)
              const reportData = await reportRes.json()
              const findings = reportData.findings || reportData.data?.findings
              if (findings) setFindings(findings)
            }
          }
          if (scan.status === 'error') {
            clearInterval(interval)
            setScanStatus('error')
            addFeedItem('Scan encountered an error', 'error')
          }
        }
      } catch (err) {
        console.error('Polling error:', err)
        clearInterval(interval)
      }
    }, 3000)
  }

  const isRunning = scanStatus === 'running'
  const isCompleted = scanStatus === 'completed'

  return (
    <div className='flex items-center justify-between h-full w-full gap-6'>

      {/* Brand */}
      <div className='flex items-center gap-2.5 shrink-0'>
        <div className='w-8 h-8 rounded-lg flex items-center justify-center'
          style={{ background: 'linear-gradient(135deg, #00f5a0 0%, #00b4d8 100%)' }}>
          <Shield size={16} className='text-black' />
        </div>
        <h3 className='font-sans text-lg font-extrabold tracking-tight text-white'>
          Vibe<span style={{ color: '#00f5a0' }}>Guard</span>
        </h3>
      </div>

      {/* URL Input */}
      <div className='flex-1 max-w-xl flex flex-col gap-1'>
        <div className='relative flex items-center'>
          <Globe size={14} className='absolute left-3 shrink-0'
            style={{ color: isRunning ? '#00f5a0' : isCompleted ? '#00f5a0' : '#4a6a80' }} />
          <input
            type='text'
            placeholder='https://target.com/login  (specific page = focused scan)'
            value={targetURL}
            onChange={(e) => { setTargetURL(e.target.value); setURLError('') }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleScan(e) }}
            disabled={isRunning}
            className='w-full pl-9 pr-4 py-1.5 text-sm rounded-lg transition-all duration-300 focus:outline-none'
            style={{
              background: '#0b1520',
              color: '#c8dce8',
              border: urlError ? '1px solid #ff4560'
                : isRunning ? '1px solid rgba(0,245,160,0.5)'
                : isCompleted ? '1px solid rgba(0,245,160,0.3)'
                : '1px solid #1a2e44',
              boxShadow: isRunning ? '0 0 0 3px rgba(0,245,160,0.05)' : 'none',
              opacity: isRunning ? 0.7 : 1,
            }}
          />
          {isRunning && (
            <div className='absolute right-3'>
              <Loader size={12} className='animate-spin' style={{ color: '#00f5a0' }} />
            </div>
          )}
        </div>
        {urlError && (
          <span className='font-mono text-[10px] text-red-400 pl-1'>⚠ {urlError}</span>
        )}
      </div>

      {/* Progress + Actions */}
      <div className='flex items-center gap-4 shrink-0'>
        {isRunning && (
          <div className='flex items-center gap-3'>
            <div className='flex flex-col gap-1'>
              <div className='w-28 h-1 rounded-full overflow-hidden' style={{ background: '#1a2e44' }}>
                <div
                  className='h-full rounded-full transition-all duration-500'
                  style={{ width: `${scanProgress}%`, background: 'linear-gradient(90deg, #00b4d8, #00f5a0)' }}
                />
              </div>
            </div>
            <span className='font-mono text-[11px] tabular-nums' style={{ color: '#00f5a0' }}>
              {scanProgress}%
            </span>
          </div>
        )}

        {isCompleted && (
          <span className='font-mono text-[10px] font-bold px-2.5 py-1 rounded-md'
            style={{ color: '#00f5a0', background: 'rgba(0,245,160,0.08)', border: '1px solid rgba(0,245,160,0.2)' }}>
            ✓ DONE
          </span>
        )}

        {!isRunning ? (
          <button
            type='button'
            onClick={handleScan}
            className='flex items-center gap-2 font-mono text-[11px] font-bold px-4 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95'
            style={{ background: 'linear-gradient(135deg, #00f5a0, #00b4d8)', color: '#0b1520' }}>
            <Play size={12} />
            NEW SCAN
          </button>
        ) : (
          <button
            type='button'
            onClick={() => setScanStatus('idle')}
            className='flex items-center gap-2 font-mono text-[11px] font-bold px-4 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95'
            style={{ background: 'rgba(255,69,96,0.15)', color: '#ff4560', border: '1px solid rgba(255,69,96,0.3)' }}>
            <Square size={11} />
            STOP
          </button>
        )}
      </div>

    </div>
  )
}

export default TopBar
