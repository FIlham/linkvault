import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq, and, asc } from 'drizzle-orm'
import { db } from '../db'
import { links, profiles } from '../db/schema'
import { createLinkSchema, updateLinkSchema, reorderLinksSchema } from 'shared/validators'
import { authMiddleware } from '../middleware/auth'

const app = new Hono<{ Variables: { user: any; session: any } }>()
  .use('/*', authMiddleware)

  // Get all links for current user's profile
  .get('/', async (c) => {
    const user = c.get('user') as { id: string }

    let profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      const defaultSlug = 'user-' + Math.random().toString(36).substring(2, 8)
      const [newProfile] = await db.insert(profiles).values({
        userId: user.id,
        slug: defaultSlug,
        title: 'My Profile',
      }).returning()
      profile = newProfile
    }
    const result = await db.query.links.findMany({
      where: eq(links.profileId, profile.id),
      orderBy: asc(links.position),
    })

    return c.json({ links: result })
  })

  // Create link
  .post('/', zValidator('json', createLinkSchema), async (c) => {
    const user = c.get('user') as { id: string }
    const data = c.req.valid('json')

    let profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      const defaultSlug = 'user-' + Math.random().toString(36).substring(2, 8)
      const [newProfile] = await db.insert(profiles).values({
        userId: user.id,
        slug: defaultSlug,
        title: 'My Profile',
      }).returning()
      profile = newProfile
    }

    // Get max position
    const existingLinks = await db.query.links.findMany({
      where: eq(links.profileId, profile.id),
      orderBy: asc(links.position),
    })

    const maxPosition = existingLinks.length > 0
      ? Math.max(...existingLinks.map((l) => l.position))
      : -1

    const [link] = await db
      .insert(links)
      .values({
        profileId: profile.id,
        ...data,
        position: data.position ?? maxPosition + 1,
      })
      .returning()

    return c.json({ link }, 201)
  })

  // Update link
  .patch('/:id', zValidator('json', updateLinkSchema), async (c) => {
    const id = c.req.param('id')
    const user = c.get('user') as { id: string }
    const data = c.req.valid('json')

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    const [updated] = await db
      .update(links)
      .set(data)
      .where(and(eq(links.id, id), eq(links.profileId, profile.id)))
      .returning()

    if (!updated) {
      return c.json({ error: 'Link not found' }, 404)
    }

    return c.json({ link: updated })
  })

  // Delete link
  .delete('/:id', async (c) => {
    const id = c.req.param('id')
    const user = c.get('user') as { id: string }

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    const [deleted] = await db
      .delete(links)
      .where(and(eq(links.id, id), eq(links.profileId, profile.id)))
      .returning()

    if (!deleted) {
      return c.json({ error: 'Link not found' }, 404)
    }

    return c.json({ success: true })
  })

  // Reorder links
  .put('/reorder', zValidator('json', reorderLinksSchema), async (c) => {
    const user = c.get('user') as { id: string }
    const { links: linkUpdates } = c.req.valid('json')

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    // Update each link position
    for (const { id, position } of linkUpdates) {
      await db
        .update(links)
        .set({ position })
        .where(and(eq(links.id, id), eq(links.profileId, profile.id)))
    }

    return c.json({ success: true })
  })

export default app
