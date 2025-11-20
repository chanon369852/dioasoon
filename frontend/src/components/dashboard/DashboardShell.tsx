import React from 'react'
import { Bell, LogOut } from 'lucide-react'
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
  onLogout?: () => void
  onProfileClick?: () => void
  children: React.ReactNode
}

const DashboardShell: React.FC<DashboardShellProps> = ({
  title,
  subtitle,
  roleLabel,
  menuItems,
  actions,
  onLogout,
  onProfileClick,
  children,
}) => {
  const { user, loading } = useCurrentUser()
  const displayName = user?.firstName || user?.email || 'Guest'
  const displayEmail = user?.email || '—'
  const displayTitle = user?.title || '—'
  const displayTeam = user?.team || '—'
  const displayLocation = user?.location || '—'
  const displayLastLogin = user?.lastLogin || '—'

  return (
    <div className="min-h-screen bg-[#fdf6f0] flex">
      <aside className="hidden xl:flex flex-col w-80 bg-gradient-to-b from-[#0f0f0f] to-[#1c1c1c] text-white p-6 space-y-8">
        <div>
          <p className="text-2xl font-black tracking-tight leading-none text-orange-400">RGA</p>
          <p className="text-xs text-orange-200 tracking-[0.4em] uppercase">Rise Group Asia</p>
        </div>
        <div className="rounded-2xl p-5 space-y-4 shadow-inner bg-gradient-to-b from-[#1a1a1a] via-[#0c0c0c] to-[#050505] border border-orange-500/30">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl overflow-hidden bg-white/10">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-lg font-bold">
                  {displayName.charAt(0)}
                </div>
              )}
            </div>
            <div>
              <p className="text-sm uppercase text-orange-300 tracking-[0.3em]">Profile</p>
              <p className="text-lg font-semibold text-white">
                {loading ? 'Loading…' : displayName}
              </p>
              <p className="text-xs text-orange-200/80">{loading ? 'Please wait' : displayTitle}</p>
            </div>
          </div>
          <div className="text-base space-y-2 text-white">
            <p className="truncate text-orange-200">{displayEmail}</p>
            <p className="text-white">Team: {displayTeam}</p>
            <div className="space-y-1 text-white/70">
              <p>{displayLocation}</p>
              <p>{displayLastLogin}</p>
            </div>
          </div>
          <button
            className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-sm font-semibold text-black hover:opacity-90 transition"
            onClick={onProfileClick}
          >
            View full profile
          </button>
        </div>
        <nav className="flex-1 flex flex-col">
          <div className="space-y-2">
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
          </div>
          <button
            className="mt-auto w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-100 hover:bg-white/10 transition"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-6 lg:p-10 space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="text-xs uppercase text-gray-500 tracking-[0.3em]">{roleLabel}</p>
            <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
            <p className="text-base text-gray-500 max-w-2xl">{subtitle}</p>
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
