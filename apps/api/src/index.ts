import 'dotenv/config'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { auth } from './lib/auth'
import profileRoutes from './routes/profiles'
import linkRoutes from './routes/links'
import analyticsRoutes from './routes/analytics'
import publicRoutes from './routes/public'

const app = new Hono()

// Global middleware
app.use(
  '*',
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
)
app.use('*', logger())

// Better Auth handler — handles /api/auth/*
app.on(['POST', 'GET'], '/api/auth/**', (c) => {
  return auth.handler(c.req.raw)
})

// Chain API routes for RPC type inference
const routes = app
  .route('/api/profiles', profileRoutes)
  .route('/api/links', linkRoutes)
  .route('/api/analytics', analyticsRoutes)
  .route('/api/public', publicRoutes)

// Health check
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Export the type for Hono RPC client
export type AppType = typeof routes
export default app
