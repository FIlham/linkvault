import { useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Sparkles, MailCheck, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth'

export function VerifyEmailPage() {
  const { email } = useSearch({ strict: false }) as { email?: string }
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)

  const handleResend = async () => {
    if (!email) return
    setResending(true)
    try {
      await authClient.sendVerificationEmail({ email, callbackURL: '/dashboard' })
      setResent(true)
      setTimeout(() => setResent(false), 5000)
    } catch {
      // silently fail
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center aurora">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md px-6"
      >
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Sparkles className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold gradient-text">LinkVault</span>
          </Link>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card/50 p-8 backdrop-blur-sm text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"
          >
            <MailCheck className="h-8 w-8 text-primary" />
          </motion.div>

          <h1 className="text-2xl font-bold mb-2">Check your email</h1>
          <p className="text-muted-foreground text-sm mb-1">
            We've sent a verification link to
          </p>
          {email && (
            <p className="font-semibold text-foreground mb-6">{email}</p>
          )}
          {!email && (
            <p className="text-muted-foreground text-sm mb-6">your email address</p>
          )}

          <p className="text-muted-foreground text-sm mb-6">
            Click the link in the email to verify your account and get started.
            The link will expire in 24 hours.
          </p>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={resending || resent}
            >
              {resending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : resent ? (
                'Email sent! Check your inbox'
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Resend verification email
                </>
              )}
            </Button>

            <Link to="/login" className="block">
              <Button variant="ghost" className="w-full">
                Back to Sign In
              </Button>
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Didn't receive the email? Check your spam folder or try resending.
        </p>
      </motion.div>
    </div>
  )
}
