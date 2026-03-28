import { Link, useLocation } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  LayoutDashboard,
  Link2,
  Palette,
  Settings,
  Sparkles,
  LogOut,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { client } from '@/lib/api'
import { signOut } from '@/lib/auth'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { to: '/dashboard/links', icon: Link2, label: 'Links' },
  { to: '/dashboard/appearance', icon: Palette, label: 'Appearance' },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar() {
  const location = useLocation()

  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await client.api.profiles.$get()
      if (!res.ok) throw new Error('Failed to fetch profile')
      return res.json()
    },
  })

  const profile = profileData?.profile as { slug: string } | null | undefined

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-60 flex-col border-r border-border bg-card/30 backdrop-blur-xl">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-6 border-b border-border">
        <Sparkles className="h-6 w-6 text-primary" />
        <span className="text-lg font-bold gradient-text">LinkVault</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            item.to === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(item.to)
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary shadow-glow'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="space-y-1 border-t border-border px-3 py-4">
        {profile?.slug ? (
          <a
            href={`/p/${profile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-all duration-200"
          >
            <ExternalLink className="h-4 w-4" />
            View Profile
          </a>
        ) : (
          <span className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground/50 cursor-not-allowed">
            <ExternalLink className="h-4 w-4" />
            View Profile
          </span>
        )}
        <button
          onClick={() => signOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
