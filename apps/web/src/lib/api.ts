import { hc } from 'hono/client'
import type { AppType } from 'api/src/index'

// Using the hcWithType trick from Hono docs for better IDE performance
// This pre-calculates the type at compile time instead of runtime
export type Client = ReturnType<typeof hc<AppType>>
export const hcWithType = (...args: Parameters<typeof hc>): Client =>
  hc<AppType>(...args)

export const client = hcWithType('/', {
  init: {
    credentials: 'include',
  },
})
