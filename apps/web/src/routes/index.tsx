import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowRight, BarChart3, Link2, Sparkles, Zap, Shield, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const features = [
  {
    icon: Link2,
    title: 'Smart Links',
    description: 'Manage all your important links in one beautiful, customizable page.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description: 'Track clicks, views, devices, and referrers with detailed analytics.',
  },
  {
    icon: Zap,
    title: 'AI Insights',
    description: 'Get weekly AI-powered summaries about your link performance.',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'No cookies, no tracking pixels. Just clean, privacy-respecting analytics.',
  },
  {
    icon: Globe,
    title: 'Custom Slug',
    description: 'Claim your unique URL and make your profile truly yours.',
  },
  {
    icon: Sparkles,
    title: 'Beautiful Themes',
    description: 'Choose from stunning themes or create your own custom design.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 z-50 w-full border-b border-border bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold gradient-text">LinkVault</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden aurora pt-16">
        {/* Animated grid bg */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        <motion.div
          className="relative z-10 mx-auto max-w-4xl px-6 text-center"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3" />
              Your links, beautifully organized
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="mb-6 text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
          >
            One link for{' '}
            <span className="gradient-text">everything</span>
            <br />
            you create
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground"
          >
            Create a stunning link-in-bio page with real-time analytics and AI-powered insights.
            Know exactly who clicks what, when, and from where.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="text-base">
                Start for Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="text-base">
              See Demo
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={fadeInUp}
            className="mt-16 flex items-center justify-center gap-12"
          >
            {[
              { value: '10K+', label: 'Active Creators' },
              { value: '1M+', label: 'Links Tracked' },
              { value: '99.9%', label: 'Uptime' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative border-t border-border py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
              Everything you need to{' '}
              <span className="gradient-text">stand out</span>
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Powerful features designed for creators who want more than just a list of links.
            </p>
          </div>

          <motion.div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeInUp}
                className="group rounded-2xl border border-border bg-card/30 p-6 backdrop-blur-sm transition-all duration-300 hover:border-primary/20 hover:bg-card/50 hover:shadow-glow"
              >
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative border-t border-border py-24 aurora">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
            Ready to <span className="gradient-text">level up</span> your links?
          </h2>
          <p className="mb-8 text-muted-foreground">
            Join thousands of creators already using LinkVault. It&apos;s free to start.
          </p>
          <Link to="/register">
            <Button size="lg" className="text-base">
              Get Started — it&apos;s free
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>LinkVault</span>
          </div>
          <span>© {new Date().getFullYear()} LinkVault. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
