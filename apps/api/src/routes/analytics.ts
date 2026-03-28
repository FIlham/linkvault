import { Hono } from 'hono'
import { eq, sql, desc, and, gte, inArray } from 'drizzle-orm'
import { db } from '../db'
import { clicks, links, pageViews, profiles } from '../db/schema'
import { authMiddleware } from '../middleware/auth'

const app = new Hono<{ Variables: { user: any; session: any } }>()
  .use('/*', authMiddleware)

  // Get analytics overview
  .get('/overview', async (c) => {
    const user = c.get('user') as { id: string }
    const days = Number(c.req.query('days') || '7')

    const profile = await db.query.profiles.findFirst({
      where: eq(profiles.userId, user.id),
    })

    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404)
    }

    const since = new Date()
    since.setDate(since.getDate() - days)

    // Total page views
    const [pvCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(pageViews)
      .where(
        and(eq(pageViews.profileId, profile.id), gte(pageViews.viewedAt, since))
      )

    // Total clicks
    const profileLinks = await db.query.links.findMany({
      where: eq(links.profileId, profile.id),
      columns: { id: true },
    })
    const linkIds = profileLinks.map((l) => l.id)

    let totalClicks = 0
    if (linkIds.length > 0) {
      const [clickCount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(clicks)
        .where(
          and(
            inArray(clicks.linkId, linkIds),
            gte(clicks.clickedAt, since)
          )
        )
      totalClicks = clickCount.count
    }

    // Top links by clicks
    const topLinksResult =
      linkIds.length > 0
        ? await db
            .select({
              linkId: clicks.linkId,
              clicks: sql<number>`count(*)::int`,
            })
            .from(clicks)
            .where(
              and(
                inArray(clicks.linkId, linkIds),
                gte(clicks.clickedAt, since)
              )
            )
            .groupBy(clicks.linkId)
            .orderBy(desc(sql`count(*)`))
            .limit(5)
        : []

    // Enrich top links with title
    const topLinks = await Promise.all(
      topLinksResult.map(async (item) => {
        const link = await db.query.links.findFirst({
          where: eq(links.id, item.linkId),
          columns: { title: true },
        })
        return {
          linkId: item.linkId,
          title: link?.title || 'Unknown',
          clicks: item.clicks,
        }
      })
    )

    // Views by day
    const viewsByDay = await db
      .select({
        date: sql<string>`to_char(${pageViews.viewedAt}, 'YYYY-MM-DD')`,
        views: sql<number>`count(*)::int`,
      })
      .from(pageViews)
      .where(
        and(eq(pageViews.profileId, profile.id), gte(pageViews.viewedAt, since))
      )
      .groupBy(sql`to_char(${pageViews.viewedAt}, 'YYYY-MM-DD')`)
      .orderBy(sql`to_char(${pageViews.viewedAt}, 'YYYY-MM-DD')`)

    // Clicks by day
    const clicksByDay =
      linkIds.length > 0
        ? await db
            .select({
              date: sql<string>`to_char(${clicks.clickedAt}, 'YYYY-MM-DD')`,
              clicks: sql<number>`count(*)::int`,
            })
            .from(clicks)
            .where(
              and(
                inArray(clicks.linkId, linkIds),
                gte(clicks.clickedAt, since)
              )
            )
            .groupBy(sql`to_char(${clicks.clickedAt}, 'YYYY-MM-DD')`)
            .orderBy(sql`to_char(${clicks.clickedAt}, 'YYYY-MM-DD')`)
        : []

    const totalPageViews = pvCount.count
    const ctr = totalPageViews > 0 ? (totalClicks / totalPageViews) * 100 : 0

    return c.json({
      totalPageViews,
      totalClicks,
      ctr: Math.round(ctr * 100) / 100,
      topLinks,
      viewsByDay,
      clicksByDay,
    })
  })

export default app
