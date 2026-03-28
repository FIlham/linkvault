import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Palette, Check, Eye } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { client } from '@/lib/api'
import { cn } from '@/lib/utils'

interface Profile {
  id: string
  slug: string
  title: string
  bio: string | null
  avatarUrl: string | null
  theme: string
  isPublic: boolean
}

const themes = [
  { id: 'default', name: 'Midnight', bg: '#09090b', accent: '#7c3aed' },
  { id: 'ocean', name: 'Ocean', bg: '#0c1222', accent: '#3b82f6' },
  { id: 'forest', name: 'Forest', bg: '#0a150a', accent: '#22c55e' },
  { id: 'sunset', name: 'Sunset', bg: '#1a0a0a', accent: '#f97316' },
  { id: 'rose', name: 'Rose', bg: '#1a0a12', accent: '#ec4899' },
  { id: 'minimal', name: 'Minimal', bg: '#ffffff', accent: '#171717' },
]

const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
}

export function DashboardAppearance() {
  const queryClient = useQueryClient()

  const { data } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await client.api.profiles.$get()
      if (!res.ok) throw new Error('Failed to fetch profile')
      return res.json()
    },
  })

  const profile = data?.profile as Profile | null | undefined

  const [title, setTitle] = useState('')
  const [bio, setBio] = useState('')
  const [slug, setSlug] = useState('')
  const [selectedTheme, setSelectedTheme] = useState('default')

  useEffect(() => {
    if (profile) {
      setTitle(profile.title)
      setBio(profile.bio || '')
      setSlug(profile.slug)
      setSelectedTheme(profile.theme)
    }
  }, [profile])

  const createProfile = useMutation({
    mutationFn: async (payload: { title: string; bio?: string; slug: string; theme: string }) => {
      const res = await client.api.profiles.$post({ json: payload })
      if (!res.ok) throw new Error('Failed to create profile')
      return res.json()
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  })

  const updateProfile = useMutation({
    mutationFn: async (payload: { title?: string; bio?: string; slug?: string; theme?: string }) => {
      const res = await client.api.profiles.$patch({ json: payload })
      if (!res.ok) throw new Error('Failed to update profile')
      return res.json()
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  })

  const handleSave = () => {
    const payload = { title, bio, slug, theme: selectedTheme }
    if (profile) {
      updateProfile.mutate(payload)
    } else {
      createProfile.mutate(payload)
    }
  }

  const isSaving = createProfile.isPending || updateProfile.isPending

  return (
    <DashboardLayout>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
      >
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Appearance</h1>
            <p className="text-sm text-muted-foreground mt-1">Customize your public profile</p>
          </div>
          <div className="flex gap-2">
            {profile && (
              <a href={`/p/${profile.slug}`} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
              </a>
            )}
            <Button onClick={handleSave} disabled={isSaving} size="sm">
              <Check className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Info */}
          <motion.div variants={fadeInUp} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Profile Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Page Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Your Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell the world about yourself..."
                    rows={3}
                    className="flex w-full rounded-xl border border-border bg-secondary/50 px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Custom Slug</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">linkvault.app/p/</span>
                    <Input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                      placeholder="your-slug"
                      className="flex-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Theme Picker */}
          <motion.div variants={fadeInUp}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Palette className="h-4 w-4" />
                  Theme
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {themes.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setSelectedTheme(theme.id)}
                      className={cn(
                        'group relative flex flex-col items-center gap-2 rounded-xl border p-4 transition-all duration-200 cursor-pointer',
                        selectedTheme === theme.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/30'
                      )}
                    >
                      <div
                        className="h-16 w-full rounded-lg border border-border/50"
                        style={{ background: theme.bg }}
                      >
                        <div
                          className="mx-auto mt-3 h-2 w-3/4 rounded-full"
                          style={{ background: theme.accent }}
                        />
                        <div
                          className="mx-auto mt-2 h-1.5 w-1/2 rounded-full opacity-30"
                          style={{ background: theme.accent }}
                        />
                      </div>
                      <span className="text-xs font-medium">{theme.name}</span>
                      {selectedTheme === theme.id && (
                        <div className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </DashboardLayout>
  )
}
