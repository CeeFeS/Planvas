import { buildOpenApiDocument } from '@/server/openapi'

export const runtime = 'nodejs'

export function GET() {
  return Response.json(buildOpenApiDocument(), {
    headers: { 'Cache-Control': 'public, max-age=300' },
  })
}
