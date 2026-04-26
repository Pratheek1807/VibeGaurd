import React, { useState, useEffect } from 'react'
import { Cloud, Zap, Save, Check, Eye, EyeOff, Key } from 'lucide-react'

const PROVIDERS = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    badge: 'RECOMMENDED',
    tagline: 'Free: 15 RPM · 1500 req/day  |  Pro (paid): 2000 RPM · no daily limit',
    speed: '~600 tok/s',
    keyEnv: 'GEMINI_API_KEY',
    keyPlaceholder: 'AIza...',
    keyHint: 'Get free key → aistudio.google.com/apikey',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', badge: 'RECOMMENDED', note: 'Newest · best quality · own quota pool' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash', badge: null, note: 'Stable · good tool calling' },
      { id: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite', badge: 'FAST', note: 'Lightest · highest free RPM' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq Cloud',
    badge: null,
    tagline: 'Free: 6–14.4k req/day  |  Ultra-fast inference',
    speed: '~800 tok/s',
    keyEnv: 'GROQ_API_KEY',
    keyPlaceholder: 'gsk_...',
    keyHint: 'Get free key → console.groq.com',
    models: [
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant', badge: 'HIGH LIMIT', note: 'Fastest · highest free RPM' },
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile', badge: null, note: 'Best quality · lower rate limit' },
      { id: 'gemma2-9b-it', label: 'Gemma 2 9B', badge: null, note: 'Good reasoning · mid-tier limits' },
      { id: 'meta-llama/llama-4-scout-17b-16e-instruct', label: 'Llama 4 Scout 17B', badge: 'NEW', note: 'Latest Llama 4 · tool calling' },
    ],
  },
]

const DEFAULT_MODEL = { gemini: 'gemini-2.5-flash', groq: 'llama-3.1-8b-instant' }

const SCOPE_INFO = {
  url: 'Scan only the exact URL — fastest, most targeted (e.g. /login)',
  domain: 'Crawl and scan all pages found on the domain',
  subdomain: 'Scan the domain and all discovered subdomains',
}

const ApiKeyInput = ({ providerId, placeholder, hint, value, onChange }) => {
  const [show, setShow] = useState(false)
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-center justify-between'>
        <label className='flex items-center gap-1.5 font-mono text-[11px]' style={{ color: '#c8dce8' }}>
          <Key size={11} style={{ color: '#4a6a80' }} />
          API Key
        </label>
        <span className='font-mono text-[10px]' style={{ color: '#4a6a80' }}>{hint}</span>
      </div>
      <div className='relative flex items-center'>
        <input
          type={show ? 'text' : 'password'}
          placeholder={value ? '••••••••••••••••' : placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          className='w-full pr-8 pl-3 py-2 rounded-lg font-mono text-[11px] focus:outline-none'
          style={{
            background: '#060e18',
            color: '#c8dce8',
            border: value ? '1px solid rgba(0,245,160,0.3)' : '1px solid #1a2e44',
          }}
        />
        <button
          type='button'
          onClick={() => setShow(s => !s)}
          className='absolute right-2.5'
          style={{ color: '#4a6a80' }}>
          {show ? <EyeOff size={12} /> : <Eye size={12} />}
        </button>
      </div>
      {value && (
        <p className='font-mono text-[10px] flex items-center gap-1' style={{ color: '#00f5a0' }}>
          <span>✓</span> Key saved — will override .env
        </p>
      )}
    </div>
  )
}

const SettingsPage = () => {
  const [provider, setProvider] = useState('gemini')
  const [model, setModel] = useState('gemini-2.5-flash')
  const [scope, setScope] = useState('url')
  const [verbose, setVerbose] = useState(false)
  const [apiKeys, setApiKeys] = useState({ gemini: '', groq: '' })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const s = JSON.parse(localStorage.getItem('vibeguard_settings') || '{}')
    if (s.provider) setProvider(s.provider)
    if (s.model) setModel(s.model)
    if (s.scope) setScope(s.scope)
    if (s.verbose !== undefined) setVerbose(s.verbose)
    if (s.apiKeys) setApiKeys(prev => ({ ...prev, ...s.apiKeys }))
  }, [])

  const handleProviderChange = (p) => {
    setProvider(p)
    setModel(DEFAULT_MODEL[p])
  }

  const handleSave = async () => {
    localStorage.setItem('vibeguard_settings', JSON.stringify({
      provider, model, scope, verbose, apiKeys
    }))

    // Persist non-empty keys to server .env so they survive restarts
    const keysToSave = {}
    if (apiKeys.gemini) keysToSave.gemini = apiKeys.gemini
    if (apiKeys.groq) keysToSave.groq = apiKeys.groq
    if (Object.keys(keysToSave).length > 0) {
      try {
        await fetch('http://localhost:5050/api/settings/save-keys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ keys: keysToSave })
        })
      } catch {
        // Non-fatal — keys are still in localStorage
      }
    }

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const activeProvider = PROVIDERS.find((p) => p.id === provider)

  return (
    <div className='flex flex-col gap-6'>

      {/* Header */}
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold text-white tracking-tight'>
            Scan <span style={{ color: '#00f5a0' }}>Settings</span>
          </h1>
          <p className='font-mono text-[11px] mt-1' style={{ color: '#4a6a80' }}>
            $ vibeguard config --edit
          </p>
        </div>
        <button
          onClick={handleSave}
          className='flex items-center gap-2 font-mono text-[11px] font-bold px-4 py-2 rounded-lg transition-all duration-200'
          style={{
            background: saved ? 'rgba(0,245,160,0.12)' : 'rgba(0,245,160,0.08)',
            color: '#00f5a0',
            border: '1px solid rgba(0,245,160,0.25)'
          }}>
          {saved ? <Check size={13} /> : <Save size={13} />}
          {saved ? 'SAVED' : 'SAVE SETTINGS'}
        </button>
      </div>

      <div className='flex flex-col gap-5'>

        {/* LLM Provider */}
        <div className='rounded-xl p-5' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <p className='font-mono text-[10px] tracking-widest uppercase mb-4' style={{ color: '#4a6a80' }}>
            LLM Provider
          </p>

          {/* Provider toggle */}
          <div className='flex gap-3 mb-5'>
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleProviderChange(p.id)}
                className='flex-1 flex items-center gap-3 p-4 rounded-xl text-left transition-all duration-150'
                style={{
                  background: provider === p.id ? 'rgba(0,245,160,0.06)' : 'rgba(26,46,68,0.4)',
                  border: provider === p.id ? '1px solid rgba(0,245,160,0.3)' : '1px solid #1a2e44',
                }}>
                <div className='w-9 h-9 rounded-lg flex items-center justify-center shrink-0'
                  style={{
                    background: provider === p.id
                      ? 'linear-gradient(135deg, rgba(0,245,160,0.2), rgba(0,180,216,0.2))'
                      : 'rgba(26,46,68,0.8)',
                    border: provider === p.id ? '1px solid rgba(0,245,160,0.2)' : '1px solid #1a2e44'
                  }}>
                  <Cloud size={16} style={{ color: provider === p.id ? '#00f5a0' : '#4a6a80' }} />
                </div>
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 flex-wrap'>
                    <p className='text-sm font-bold' style={{ color: provider === p.id ? '#fff' : '#6a8a9a' }}>
                      {p.label}
                    </p>
                    {p.badge && (
                      <span className='font-mono text-[9px] font-bold px-1.5 py-0.5 rounded'
                        style={{ background: 'rgba(0,245,160,0.12)', color: '#00f5a0', border: '1px solid rgba(0,245,160,0.2)' }}>
                        {p.badge}
                      </span>
                    )}
                    {apiKeys[p.id] && (
                      <span className='font-mono text-[9px] px-1.5 py-0.5 rounded'
                        style={{ background: 'rgba(0,245,160,0.08)', color: '#00f5a0', border: '1px solid rgba(0,245,160,0.15)' }}>
                        KEY SET
                      </span>
                    )}
                  </div>
                  <p className='font-mono text-[10px] mt-0.5 leading-relaxed' style={{ color: '#4a6a80' }}>
                    {p.tagline}
                  </p>
                </div>
                <div className='flex items-center gap-1 font-mono text-[10px] shrink-0' style={{ color: '#4a6a80' }}>
                  <Zap size={11} style={{ color: '#f5a623' }} />
                  {p.speed}
                </div>
              </button>
            ))}
          </div>

          {/* API Key for active provider */}
          <div className='mb-5 p-4 rounded-lg' style={{ background: 'rgba(6,14,24,0.6)', border: '1px solid #1a2e44' }}>
            <ApiKeyInput
              providerId={provider}
              placeholder={activeProvider?.keyPlaceholder}
              hint={activeProvider?.keyHint}
              value={apiKeys[provider] || ''}
              onChange={v => setApiKeys(prev => ({ ...prev, [provider]: v }))}
            />
          </div>

          {/* Model Selection */}
          <div className='flex flex-col gap-2'>
            <label className='font-mono text-[11px]' style={{ color: '#c8dce8' }}>Model</label>
            <div className='flex flex-col gap-2'>
              {activeProvider?.models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className='flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150'
                  style={{
                    background: model === m.id ? 'rgba(0,245,160,0.06)' : 'rgba(26,46,68,0.5)',
                    border: model === m.id ? '1px solid rgba(0,245,160,0.3)' : '1px solid #1a2e44',
                  }}>
                  <div className='w-3.5 h-3.5 rounded-full border-2 shrink-0 flex items-center justify-center'
                    style={{ borderColor: model === m.id ? '#00f5a0' : '#4a6a80' }}>
                    {model === m.id && (
                      <div className='w-1.5 h-1.5 rounded-full' style={{ background: '#00f5a0' }} />
                    )}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-[11px] font-bold' style={{ color: model === m.id ? '#00f5a0' : '#c8dce8' }}>
                        {m.label}
                      </span>
                      {m.badge && (
                        <span className='font-mono text-[9px] font-bold px-1.5 py-0.5 rounded'
                          style={{
                            background: m.badge === 'RECOMMENDED' ? 'rgba(0,245,160,0.12)' : 'rgba(245,166,35,0.12)',
                            color: m.badge === 'RECOMMENDED' ? '#00f5a0' : '#f5a623',
                            border: `1px solid ${m.badge === 'RECOMMENDED' ? 'rgba(0,245,160,0.2)' : 'rgba(245,166,35,0.2)'}`
                          }}>
                          {m.badge}
                        </span>
                      )}
                    </div>
                    <p className='font-mono text-[10px] mt-0.5' style={{ color: '#4a6a80' }}>{m.note}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scan Configuration */}
        <div className='rounded-xl p-5' style={{ background: '#0b1520', border: '1px solid #1a2e44' }}>
          <p className='font-mono text-[10px] tracking-widest uppercase mb-5' style={{ color: '#4a6a80' }}>
            Scan Configuration
          </p>

          <div className='flex flex-col gap-6'>

            {/* Scope */}
            <div className='flex flex-col gap-3'>
              <label className='font-mono text-[11px]' style={{ color: '#c8dce8' }}>Scan Scope</label>
              <div className='flex gap-2'>
                {['url', 'domain', 'subdomain'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setScope(s)}
                    className='font-mono text-[11px] px-4 py-2 rounded-lg border transition-all duration-200'
                    style={{
                      color: scope === s ? '#00f5a0' : '#4a6a80',
                      borderColor: scope === s ? 'rgba(0,245,160,0.4)' : '#1a2e44',
                      background: scope === s ? 'rgba(0,245,160,0.06)' : 'transparent',
                    }}>
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
              <p className='font-mono text-[10px]' style={{ color: '#4a6a80' }}>
                {SCOPE_INFO[scope]}
              </p>
            </div>

            {/* Verbose */}
            <div className='flex items-center justify-between' style={{ maxWidth: '320px' }}>
              <div>
                <p className='font-mono text-[11px]' style={{ color: '#c8dce8' }}>Verbose Logging</p>
                <p className='font-mono text-[10px] mt-0.5' style={{ color: '#4a6a80' }}>Show detailed agent output in feed</p>
              </div>
              <button
                onClick={() => setVerbose(!verbose)}
                className='w-11 h-6 rounded-full transition-all duration-200 relative shrink-0'
                style={{ background: verbose ? '#00f5a0' : '#1a2e44' }}>
                <span
                  className='absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 shadow-sm'
                  style={{ left: verbose ? '24px' : '4px' }}
                />
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default SettingsPage
