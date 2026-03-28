import { Hono } from 'hono'
import { eq, asc } from 'drizzle-orm'
import { db } from '../db'
import { profiles, links, clicks, pageViews, user as userTable } from '../db/schema'
import { createHash } from 'crypto'

function hashIp(ip: string): string {
  return createHash('sha256').update(ip).digest('hex').slice(0, 16)
}

function getDevice(ua: string): string {
  if (/mobile|android|iphone|ipad/i.test(ua)) return 'mobile'
  if (/tablet/i.test(ua)) return 'tablet'
  return 'desktop'
}

const app = new Hono()

  // Public profile page — GET /:slug
  .get('/:slug', async (c) => {
    const slug = c.req.param('slug')

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.slug, slug),
    })

    if (!profile || !profile.isPublic) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    if (!profile.avatarUrl) {
      const account = await db.query.user.findFirst({
        where: eq(userTable.id, profile.userId),
      })
      profile.avatarUrl = account?.image || null
    }

    const profileLinks = await db.query.links.findMany({
      where: eq(links.profileId, profile.id),
      orderBy: asc(links.position),
    })

    const activeLinks = profileLinks.filter((l) => l.isActive)

    // Fire-and-forget: record page view
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
    const ua = c.req.header('user-agent') || ''
    const referrer = c.req.header('referer') || null

    db.insert(pageViews)
      .values({
        profileId: profile.id,
        ipHash: hashIp(ip),
        device: getDevice(ua),
        referrer,
      })
      .then(() => {})
      .catch(() => {})

    return c.json({
      profile: {
        title: profile.title,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        theme: profile.theme,
        slug: profile.slug,
      },
      links: activeLinks.map((l) => ({
        id: l.id,
        title: l.title,
        url: l.url,
        icon: l.icon,
      })),
    })
  })

  // Click redirect — GET /:slug/click/:linkId
  .get('/:slug/click/:linkId', async (c) => {
    const { slug, linkId } = c.req.param()

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.slug, slug),
    })

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    const link = await db.query.links.findFirst({
      where: eq(links.id, linkId),
    })

    if (!link || link.profileId !== profile.id) {
      return c.json({ error: 'Link not found' }, 404)
    }

    // Fire-and-forget: record click
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
    const ua = c.req.header('user-agent') || ''
    const referrer = c.req.header('referer') || null

    db.insert(clicks)
      .values({
        linkId: link.id,
        ipHash: hashIp(ip),
        device: getDevice(ua),
        referrer,
      })
      .then(() => {})
      .catch(() => {})

    return c.redirect(link.url, 302)
  })

export default app
