import { z } from 'zod'

// Profile validators
export const createProfileSchema = z.object({
  slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(32, 'Slug must be at most 32 characters')
    .regex(/^[a-z0-9_-]+$/, 'Slug can only contain lowercase letters, numbers, hyphens, and underscores'),
  title: z.string().min(1, 'Title is required').max(100),
  bio: z.string().max(300).optional(),
  theme: z.string().default('default'),
})

export const updateProfileSchema = createProfileSchema.partial()

// Link validators
export const createLinkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  url: z.string().url('Must be a valid URL'),
  icon: z.string().optional(),
  position: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
})

export const updateLinkSchema = createLinkSchema.partial()

export const reorderLinksSchema = z.object({
  links: z.array(
    z.object({
      id: z.string(),
      position: z.number().int().min(0),
    })
  ),
})

// Auth validators
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = loginSchema.extend({
  name: z.string().min(1, 'Name is required').max(64),
})
