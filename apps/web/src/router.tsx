import { createRouter, createRoute, createRootRoute } from '@tanstack/react-router'
import { Root } from './routes/__root'
import { LandingPage } from './routes/index'
import { LoginPage } from './routes/auth/login'
import { RegisterPage } from './routes/auth/register'
import { VerifyEmailPage } from './routes/auth/verify-email'
import { DashboardOverview } from './routes/dashboard/index'
import { DashboardLinks } from './routes/dashboard/links'
import { DashboardAppearance } from './routes/dashboard/appearance'
import { DashboardSettings } from './routes/dashboard/settings'
import { PublicProfilePage } from './routes/profile'

const rootRoute = createRootRoute({
  component: Root,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
})

const verifyEmailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/verify-email',
  component: VerifyEmailPage,
})

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: DashboardOverview,
})

const dashboardLinksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/links',
  component: DashboardLinks,
})

const dashboardAppearanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/appearance',
  component: DashboardAppearance,
})

const dashboardSettingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/settings',
  component: DashboardSettings,
})

const publicProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/p/$slug',
  component: PublicProfilePage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  verifyEmailRoute,
  dashboardRoute,
  dashboardLinksRoute,
  dashboardAppearanceRoute,
  dashboardSettingsRoute,
  publicProfileRoute,
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
