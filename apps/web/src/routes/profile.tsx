import { useState, useEffect } from 'react'
import { useParams } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ExternalLink, Sparkles, User } from 'lucide-react'
import { client } from '@/lib/api'

interface ProfileData {
  profile: {
    title: string
    bio: string | null
    avatarUrl: string | null
    theme: string
    slug: string
  }
  links: {
    id: string
    title: string
    url: string
    icon: string | null
  }[]
}

const themeConfig: Record<string, { bg: string; accent: string; text: string; card: string; subtle: string }> = {
  default: { bg: '#09090b', accent: '#7c3aed', text: '#fafafa', card: 'rgba(255,255,255,0.05)', subtle: 'rgba(255,255,255,0.5)' },
  ocean: { bg: '#0c1222', accent: '#3b82f6', text: '#e0f2fe', card: 'rgba(59,130,246,0.06)', subtle: 'rgba(224,242,254,0.5)' },
  forest: { bg: '#0a150a', accent: '#22c55e', text: '#dcfce7', card: 'rgba(34,197,94,0.06)', subtle: 'rgba(220,252,231,0.5)' },
  sunset: { bg: '#1a0a0a', accent: '#f97316', text: '#fff7ed', card: 'rgba(249,115,22,0.06)', subtle: 'rgba(255,247,237,0.5)' },
  rose: { bg: '#1a0a12', accent: '#ec4899', text: '#fce7f3', card: 'rgba(236,72,153,0.06)', subtle: 'rgba(252,231,243,0.5)' },
  minimal: { bg: '#ffffff', accent: '#171717', text: '#171717', card: 'rgba(0,0,0,0.04)', subtle: 'rgba(0,0,0,0.5)' },
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } },
}

export function PublicProfilePage() {
  const { slug } = useParams({ strict: false }) as { slug: string }
  const [data, setData] = useState<ProfileData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await client.api.public[':slug'].$get({ param: { slug } })
        if (!res.ok) {
          setError('Profile not found')
          return
        }
        const json = await res.json()
        setData(json)
      } catch {
        setError('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] text-white">
        <Sparkles className="h-12 w-12 text-violet-500 mb-4 opacity-40" />
        <h1 className="text-2xl font-bold mb-2">Profile not found</h1>
        <p className="text-sm text-zinc-500">This page doesn't exist or has been made private.</p>
      </div>
    )
  }

  const theme = themeConfig[data.profile.theme] || themeConfig.default

  const handleLinkClick = (linkId: string, url: string) => {
    // Fire click tracking via the API in the background
    fetch(`/api/public/${slug}/click/${linkId}`, { redirect: 'manual' }).catch(() => {})
    // Open URL directly
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center py-16 px-6 transition-colors"
      style={{ background: theme.bg, color: theme.text }}
    >
      {/* Avatar / Initials */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6"
      >
        {data.profile.avatarUrl ? (
          <img
            src={data.profile.avatarUrl}
            alt={data.profile.title}
            className="h-24 w-24 rounded-full border-2 object-cover"
            style={{ borderColor: theme.accent }}
          />
        ) : (
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full border-2"
            style={{ borderColor: theme.accent, background: theme.card }}
          >
            <User className="h-10 w-10" style={{ color: theme.accent }} />
          </div>
        )}
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="text-2xl font-bold mb-1 text-center"
      >
        {data.profile.title}
      </motion.h1>

      {/* Bio */}
      {data.profile.bio && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="text-sm text-center max-w-md mb-8"
          style={{ color: theme.subtle }}
        >
          {data.profile.bio}
        </motion.p>
      )}

      {/* Links */}
      <motion.div
        className="w-full max-w-md space-y-3"
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        {data.links.map((link) => (
          <motion.button
            key={link.id}
            variants={fadeInUp}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => handleLinkClick(link.id, link.url)}
            className="group flex w-full items-center justify-between rounded-2xl border px-6 py-4 text-left transition-all duration-200 cursor-pointer"
            style={{
              background: theme.card,
              borderColor: `${theme.accent}22`,
              color: theme.text,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = `${theme.accent}66`
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = `0 8px 30px ${theme.accent}15`
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = `${theme.accent}22`
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
            }}
          >
            <span className="text-sm font-medium">{link.title}</span>
            <ExternalLink className="h-4 w-4 opacity-40 group-hover:opacity-100 transition-opacity" />
          </motion.button>
        ))}
      </motion.div>

      {/* Powered by */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-12 flex items-center gap-1.5 text-xs"
        style={{ color: theme.subtle }}
      >
        <Sparkles className="h-3 w-3" style={{ color: theme.accent }} />
        Powered by LinkVault
      </motion.div>
    </div>
  )
}
