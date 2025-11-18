import React from 'react'
import { Bell } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useCurrentUser } from '../../hooks/useCurrentUser'

interface MenuItem {
  label: string
  icon: React.ReactNode
  active?: boolean
  onClick?: () => void
}

interface DashboardShellProps {
  title: string
  subtitle: string
  roleLabel: string
  menuItems: MenuItem[]
  actions?: React.ReactNode
  children: React.ReactNode
}

const DashboardShell: React.FC<DashboardShellProps> = ({
  title,
  subtitle,
  roleLabel,
  menuItems,
  actions,
  children,
}) => {
  const { user, loading } = useCurrentUser()
  const displayName = user?.firstName || user?.email || 'Guest'
  const displayEmail = user?.email || '—'

  return (
    <div className="min-h-screen bg-[#fdf6f0] flex">
      <aside className="hidden xl:flex flex-col w-72 bg-gradient-to-b from-[#0f0f0f] to-[#1c1c1c] text-white p-6 space-y-8">
        <div>
          <p className="text-2xl font-black tracking-tight leading-none">RGA</p>
          <p className="text-xs text-orange-400 tracking-[0.4em] uppercase">Rise Group Asia</p>
        </div>
        <div className="bg-white/5 rounded-2xl p-4 space-y-2 shadow-inner">
          <p className="text-xs text-gray-400 uppercase tracking-widest">Profile</p>
          <div>
            <p className="font-semibold">
              {loading ? 'กำลังโหลด...' : displayName}
            </p>
            <p className="text-sm text-gray-400">
              {loading ? 'กรุณารอสักครู่' : displayEmail}
            </p>
          </div>
        </div>
        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.label}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left text-sm font-semibold',
                item.active ? 'bg-white text-gray-900 shadow-lg' : 'text-gray-300 hover:bg-white/10'
              )}
              onClick={item.onClick}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="space-y-3">
          <button className="w-full px-4 py-3 rounded-xl border border-white/15 text-sm font-medium hover:bg-white/10">
            Settings
          </button>
          <button className="w-full px-4 py-3 rounded-xl border border-white/15 text-sm font-medium hover:bg-white/10">
            Reports & Automation
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-10 space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase text-gray-500 tracking-[0.3em]">{roleLabel}</p>
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            <p className="text-gray-500">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            {actions}
            <button className="p-3 bg-white rounded-full shadow-lg text-gray-700 hover:shadow-xl transition">
              <Bell className="h-5 w-5" />
            </button>
          </div>
        </div>
        {children}
      </main>
    </div>
  )
}

export default DashboardShell
