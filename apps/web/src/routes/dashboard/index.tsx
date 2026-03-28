import { motion } from 'framer-motion'
import { Eye, MousePointerClick, TrendingUp, ArrowUpRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { useQuery } from '@tanstack/react-query'
import { client } from '@/lib/api'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export function DashboardOverview() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: async () => {
      const res = await client.api.analytics.overview.$get({
        query: { days: '7' },
      })
      if (!res.ok) throw new Error('Failed to fetch analytics')
      return res.json()
    },
  })

  const stats = [
    {
      title: 'Page Views',
      value: data?.totalPageViews ?? 0,
      icon: Eye,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      title: 'Total Clicks',
      value: data?.totalClicks ?? 0,
      icon: MousePointerClick,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
    },
    {
      title: 'Click Rate (CTR)',
      value: `${data?.ctr ?? 0}%`,
      icon: TrendingUp,
      color: 'text-violet-400',
      bg: 'bg-violet-400/10',
    },
  ]

  // Merge views and clicks by day for chart
  const chartData = data?.viewsByDay?.map((v) => ({
    date: v.date.slice(5), // MM-DD
    views: v.views,
    clicks: data.clicksByDay?.find((c) => c.date === v.date)?.clicks ?? 0,
  })) ?? []

  return (
    <DashboardLayout>
      <motion.div initial="hidden" animate="visible" variants={stagger}>
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8">
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">Last 7 days performance</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={fadeInUp} className="grid gap-4 sm:grid-cols-3 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover:border-primary/10 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold mt-1">
                      {isLoading ? '—' : stat.value}
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Chart */}
        <motion.div variants={fadeInUp}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Views & Clicks</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex h-64 items-center justify-center text-muted-foreground">
                  Loading chart...
                </div>
              ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="date" stroke="#71717a" fontSize={12} />
                    <YAxis stroke="#71717a" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: '#18181b',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                        color: '#fafafa',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      stroke="#7c3aed"
                      fill="url(#gradViews)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="clicks"
                      stroke="#ec4899"
                      fill="url(#gradClicks)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center text-muted-foreground">
                  <Eye className="h-10 w-10 mb-3 opacity-30" />
                  <p>No data yet. Share your profile to start tracking!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Links Table */}
        <motion.div variants={fadeInUp} className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Links</CardTitle>
            </CardHeader>
            <CardContent>
              {data?.topLinks && data.topLinks.length > 0 ? (
                <div className="space-y-3">
                  {data.topLinks.map((link, i) => (
                    <div
                      key={link.linkId}
                      className="flex items-center justify-between rounded-xl bg-secondary/30 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium">{link.title}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{link.clicks} clicks</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  No link data yet
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  )
}
