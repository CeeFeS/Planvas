import PocketBase, { ClientResponseError } from 'pocketbase'
import { ZodError } from 'zod'
import type { User } from '@/lib/types'

/** Authenticated request context handed to every service function. */
export interface PlanvasContext {
  pb: PocketBase
  user: User
  /** Fresh token from the refresh that validated the request */
  token: string
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message)
  }
}

function pocketBaseUrl(): string {
  return process.env.POCKETBASE_INTERNAL_URL || process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090'
}

/** A fresh client per request: auth state must never leak between callers. */
export function createServerPocketBase(token?: string): PocketBase {
  const pb = new PocketBase(pocketBaseUrl())
  pb.autoCancellation(false)
  // Next.js caches server-side fetch() by default; every read must hit PocketBase
  pb.beforeSend = (url, options) => ({ url, options: { ...options, cache: 'no-store' } })
  if (token) pb.authStore.save(token, null)
  return pb
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get('authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(header.trim())
  return match ? match[1].trim() : null
}

/** Validates the bearer token against PocketBase and returns the caller's context. */
export async function authenticate(request: Request): Promise<PlanvasContext> {
  const token = bearerToken(request)
  if (!token) throw new ApiError(401, 'Missing bearer token')

  const pb = createServerPocketBase(token)
  try {
    const auth = await pb.collection('users').authRefresh<User>()
    return { pb, user: auth.record, token: auth.token }
  } catch {
    throw new ApiError(401, 'Invalid or expired token')
  }
}

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  const pb = createServerPocketBase()
  try {
    const auth = await pb.collection('users').authWithPassword<User>(email, password)
    return { token: auth.token, user: auth.record }
  } catch {
    throw new ApiError(401, 'Invalid email or password')
  }
}

export interface ErrorBody {
  error: { status: number; message: string; details?: unknown }
}

/** Maps service, validation and PocketBase errors onto an HTTP status and JSON body. */
export function toErrorBody(error: unknown): ErrorBody {
  if (error instanceof ApiError) {
    return { error: { status: error.status, message: error.message, details: error.details } }
  }
  if (error instanceof ZodError) {
    return {
      error: {
        status: 400,
        message: 'Invalid input',
        details: error.issues.map(i => ({ path: i.path.join('.'), message: i.message })),
      },
    }
  }
  if (error instanceof ClientResponseError) {
    // PocketBase answers 404 for records the ACL hides, so 403 and 404 look alike here
    const status = error.status >= 400 && error.status < 600 ? error.status : 502
    const message = status === 404 ? 'Not found or no access' : error.response?.message || error.message
    const data = error.response?.data
    return { error: { status, message, details: data && Object.keys(data).length ? data : undefined } }
  }
  console.error('[api] Unexpected error:', error)
  return { error: { status: 500, message: 'Internal server error' } }
}

export function publicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: !!user.isAdmin,
  }
}
