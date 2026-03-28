import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  GripVertical,
  ExternalLink,
  Trash2,
  Pencil,
  X,
  Check,
  Link2,
} from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { client } from '@/lib/api'

interface LinkItem {
  id: string
  title: string
  url: string
  icon: string | null
  position: number
  isActive: boolean
}

const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
}

export function DashboardLinks() {
  const queryClient = useQueryClient()
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editUrl, setEditUrl] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['links'],
    queryFn: async () => {
      const res = await client.api.links.$get()
      if (!res.ok) throw new Error('Failed to fetch links')
      return res.json()
    },
  })

  const addLink = useMutation({
    mutationFn: async (payload: { title: string; url: string }) => {
      const res = await client.api.links.$post({
        json: payload,
      })
      if (!res.ok) throw new Error('Failed to add link')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
      setIsAdding(false)
      setNewTitle('')
      setNewUrl('')
    },
  })

  const updateLink = useMutation({
    mutationFn: async ({ id, ...payload }: { id: string; title: string; url: string }) => {
      const res = await client.api.links[':id'].$patch({
        param: { id },
        json: payload,
      })
      if (!res.ok) throw new Error('Failed to update link')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
      setEditingId(null)
    },
  })

  const deleteLink = useMutation({
    mutationFn: async (id: string) => {
      const res = await client.api.links[':id'].$delete({
        param: { id },
      })
      if (!res.ok) throw new Error('Failed to delete link')
      return res.json()
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  })

  const toggleLink = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await client.api.links[':id'].$patch({
        param: { id },
        json: { isActive },
      })
      if (!res.ok) throw new Error('Failed to toggle link')
      return res.json()
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  })

  const startEdit = (link: LinkItem) => {
    setEditingId(link.id)
    setEditTitle(link.title)
    setEditUrl(link.url)
  }

  const links = data?.links ?? []

  return (
    <DashboardLayout>
      <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}>
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Links</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {links.length} link{links.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button onClick={() => setIsAdding(true)} disabled={isAdding}>
            <Plus className="h-4 w-4" />
            Add Link
          </Button>
        </motion.div>

        {/* Add new link form */}
        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="border-primary/20">
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      placeholder="My Website"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>URL</Label>
                    <Input
                      placeholder="https://example.com"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsAdding(false)
                        setNewTitle('')
                        setNewUrl('')
                      }}
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        addLink.mutate({ title: newTitle, url: newUrl })
                      }
                      disabled={!newTitle || !newUrl || addLink.isPending}
                    >
                      <Check className="h-4 w-4" />
                      {addLink.isPending ? 'Adding...' : 'Add'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Links List */}
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            Loading links...
          </div>
        ) : links.length === 0 ? (
          <motion.div variants={fadeInUp}>
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Link2 className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-medium mb-1">No links yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your first link to get started
                </p>
                <Button onClick={() => setIsAdding(true)}>
                  <Plus className="h-4 w-4" />
                  Add Link
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <motion.div key={link.id} variants={fadeInUp} layout>
                <Card className="group hover:border-primary/10 transition-all duration-200">
                  <CardContent className="flex items-center gap-4 p-4">
                    {/* Drag handle */}
                    <GripVertical className="h-5 w-5 text-muted-foreground/30 cursor-grab" />

                    {/* Link content */}
                    <div className="flex-1 min-w-0">
                      {editingId === link.id ? (
                        <div className="space-y-2">
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="h-8 text-sm"
                          />
                          <Input
                            value={editUrl}
                            onChange={(e) => setEditUrl(e.target.value)}
                            className="h-8 text-sm"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingId(null)}
                            >
                              <X className="h-3 w-3" /> Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() =>
                                updateLink.mutate({
                                  id: link.id,
                                  title: editTitle,
                                  url: editUrl,
                                })
                              }
                              disabled={updateLink.isPending}
                            >
                              <Check className="h-3 w-3" /> Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm font-medium truncate">{link.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {link.url}
                          </p>
                        </>
                      )}
                    </div>

                    {/* Actions */}
                    {editingId !== link.id && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => startEdit(link)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </a>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 hover:text-destructive"
                          onClick={() => deleteLink.mutate(link.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}

                    {/* Toggle */}
                    <button
                      onClick={() =>
                        toggleLink.mutate({ id: link.id, isActive: !link.isActive })
                      }
                      className={`relative h-6 w-11 rounded-full transition-colors duration-200 cursor-pointer ${
                        link.isActive ? 'bg-primary' : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${
                          link.isActive ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  )
}
