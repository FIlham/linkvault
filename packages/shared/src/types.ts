export type Plan = 'free' | 'pro' | 'business'

export interface UserProfile {
  id: string
  userId: string
  slug: string
  title: string
  bio: string | null
  avatarUrl: string | null
  theme: string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Link {
  id: string
  profileId: string
  title: string
  url: string
  icon: string | null
  position: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ClickEvent {
  id: string
  linkId: string
  ipHash: string | null
  country: string | null
  device: string | null
  referrer: string | null
  clickedAt: Date
}

export interface PageView {
  id: string
  profileId: string
  ipHash: string | null
  country: string | null
  device: string | null
  referrer: string | null
  viewedAt: Date
}

export interface AnalyticsOverview {
  totalPageViews: number
  totalClicks: number
  ctr: number
  topLinks: { linkId: string; title: string; clicks: number }[]
  viewsByDay: { date: string; views: number }[]
  clicksByDay: { date: string; clicks: number }[]
}
