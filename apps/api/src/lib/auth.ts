import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '../db'
import * as schema from '../db/schema'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      // TODO: replace with real email sender (e.g. Resend)
      console.log(`🔑 Password reset for ${user.email}: ${url}`)
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
    sendVerificationEmail: async ({ user, url }) => {
      // Rewrite callbackURL so after verification, user is redirected to frontend login
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
      const verificationUrl = new URL(url)
      verificationUrl.searchParams.set('callbackURL', `${frontendUrl}/login?verified=true`)
      const finalUrl = verificationUrl.toString()

      // TODO: replace with real email sender (e.g. Resend)
      console.log(`\n✉️  ──────────────────────────────────────────`)
      console.log(`  Verification email for: ${user.email}`)
      console.log(`  Click this URL to verify: ${finalUrl}`)
      console.log(`──────────────────────────────────────────────\n`)
    },
  },
  socialProviders: {
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
  },
  trustedOrigins: [process.env.FRONTEND_URL || 'http://localhost:5173'],
})
