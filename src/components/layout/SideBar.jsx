import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, ScanLine, ShieldAlert, FileText, Settings, Cloud } from 'lucide-react'

const NAV = [
  { group: 'OVERVIEW', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/scanner',   icon: ScanLine,        label: 'Scan Manager' },
  ]},
  { group: 'DETECTION', items: [
    { to: '/vulnerabilities', icon: ShieldAlert, label: 'Vulnerabilities' },
    { to: '/reports',         icon: FileText,    label: 'Reports' },
  ]},
  { group: 'CONFIG', items: [
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]},
]

const SideBar = () => {
  const [model, setModel] = useState('llama-3.3-70b-versatile')

  useEffect(() => {
    const s = JSON.parse(localStorage.getItem('vibeguard_settings') || '{}')
    if (s.model) setModel(s.model)
  }, [])

  return (
    <div className='flex flex-col h-full px-2 py-4'
      style={{ background: '#0b1520', borderRight: '1px solid #1a2e44' }}>

      {NAV.map((section) => (
        <div key={section.group} className='mb-1'>
          <p className='font-mono text-[9px] tracking-[2.5px] uppercase px-4 pt-4 pb-2'
            style={{ color: '#2a4a64' }}>
            {section.group}
          </p>
          {section.items.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 mx-1 rounded-lg text-sm font-medium transition-all duration-150 border-l-2 ${
                  isActive
                    ? 'border-[#00f5a0] bg-[#00f5a0]/5 text-[#00f5a0]'
                    : 'border-transparent text-[#4a6a80] hover:text-[#c8dce8] hover:bg-white/5'
                }`
              }>
              <Icon size={15} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      ))}

      {/* Footer */}
      <div className='mt-auto mx-2 rounded-lg p-3'
        style={{ background: 'rgba(0,245,160,0.03)', border: '1px solid rgba(0,245,160,0.08)' }}>
        <div className='flex items-center gap-2 mb-2'>
          <Cloud size={11} style={{ color: '#00f5a0' }} />
          <span className='font-mono text-[10px] font-bold' style={{ color: '#00f5a0' }}>Groq Cloud</span>
          <span className='ml-auto w-1.5 h-1.5 rounded-full bg-[#00f5a0] animate-pulse' />
        </div>
        <p className='font-mono text-[10px] leading-relaxed truncate' style={{ color: '#4a6a80' }} title={model}>
          {model}
        </p>
        <p className='font-mono text-[9px] mt-1' style={{ color: '#2a4a64' }}>
          Engine v2.1.4
        </p>
      </div>

    </div>
  )
}

export default SideBar
