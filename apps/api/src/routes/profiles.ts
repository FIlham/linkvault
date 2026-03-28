import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import { profiles, user as userTable } from '../db/schema'
import { createProfileSchema, updateProfileSchema } from 'shared/validators'
import { authMiddleware } from '../middleware/auth'

const app = new Hono<{ Variables: { user: any; session: any } }>()
  .use('/*', authMiddleware)

  // Get current user's profile
  .get('/', async (c) => {
    const user = c.get('user') as { id: string }
    const result = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!result) {
      return c.json({ profile: null })
    }

    if (!result.avatarUrl) {
      const account = await db.query.user.findFirst({
        where: eq(userTable.id, result.userId),
      })
      result.avatarUrl = account?.image || null
    }

    return c.json({ profile: result })
  })

  // Create profile
  .post('/', zValidator('json', createProfileSchema), async (c) => {
    const user = c.get('user') as { id: string }
    const data = c.req.valid('json')

    // Check if user already has a profile
    const existing = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (existing) {
      return c.json({ error: 'Profile already exists' }, 409)
    }

    // Check slug uniqueness
    const slugExists = await db.query.profiles.findFirst({
      where: eq(profiles.slug, data.slug),
    })

    if (slugExists) {
      return c.json({ error: 'Slug is already taken' }, 409)
    }

    const [profile] = await db
      .insert(profiles)
      .values({
        userId: user.id,
        ...data,
      })
      .returning()

    return c.json({ profile }, 201)
  })

  // Update profile
  .patch('/', zValidator('json', updateProfileSchema), async (c) => {
    const user = c.get('user') as { id: string }
    const data = c.req.valid('json')

    // If slug is being changed, check uniqueness
    if (data.slug) {
      const slugExists = await db.query.profiles.findFirst({
        where: eq(profiles.slug, data.slug),
      })
      if (slugExists && slugExists.userId !== user.id) {
        return c.json({ error: 'Slug is already taken' }, 409)
      }
    }

    const [updated] = await db
      .update(profiles)
      .set(data)
      .where(eq(profiles.userId, user.id))
      .returning()

    if (!updated) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    return c.json({ profile: updated })
  })

export default app
