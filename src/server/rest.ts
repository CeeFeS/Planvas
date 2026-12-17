import { NextResponse } from 'next/server'
import { ApiError, authenticate, toErrorBody, type PlanvasContext } from './pocketbase-server'
import { Id } from './schemas'

type Params = Record<string, string>

export function errorResponse(error: unknown): NextResponse {
  const body = toErrorBody(error)
  const headers: HeadersInit = body.error.status === 401 ? { 'WWW-Authenticate': 'Bearer' } : {}
  return NextResponse.json(body, { status: body.error.status, headers })
}

function toResponse(result: unknown): Response {
  return result instanceof Response ? result : NextResponse.json(result)
}

export function created(body: unknown): NextResponse {
  return NextResponse.json(body, { status: 201 })
}

/** Route handler for unauthenticated endpoints (health, login). */
export function withErrors(handler: (request: Request) => Promise<unknown>) {
  return async (request: Request) => {
    try {
      return toResponse(await handler(request))
    } catch (error) {
      return errorResponse(error)
    }
  }
}

/** Route handler that requires `Authorization: Bearer <token>`; ids in the path are validated. */
export function withAuth<P extends Params = Params>(
  handler: (ctx: PlanvasContext, request: Request, params: P) => Promise<unknown>
) {
  return async (request: Request, { params }: { params: P }) => {
    try {
      for (const value of Object.values(params ?? {})) Id.parse(value)
      const ctx = await authenticate(request)
      return toResponse(await handler(ctx, request, params))
    } catch (error) {
      return errorResponse(error)
    }
  }
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text()
  if (!text.trim()) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError(400, 'Request body must be valid JSON')
  }
}

/**
 * Query string as a plain object for schema parsing: `dates` may repeat or be
 * comma-separated, "true"/"false" become booleans.
 */
export function readQuery(request: Request): Record<string, unknown> {
  const params = new URL(request.url).searchParams
  const query: Record<string, unknown> = {}
  params.forEach((value, key) => {
    if (key === 'dates') {
      const list = (query.dates as string[] | undefined) ?? []
      query.dates = [...list, ...value.split(',').map(v => v.trim()).filter(Boolean)]
    } else if (value === 'true' || value === 'false') {
      query[key] = value === 'true'
    } else {
      query[key] = value
    }
  })
  return query
}

/** DELETE requests may carry their selection in the body or in the query string. */
export async function readBodyOrQuery(request: Request): Promise<unknown> {
  const body = await readJson(request)
  return body && typeof body === 'object' && Object.keys(body).length > 0 ? body : readQuery(request)
}
