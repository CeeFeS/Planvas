import { getUtilization } from '@/server/planvas-service'
import { readQuery, withAuth } from '@/server/rest'
import { UtilizationQuery } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  getUtilization(ctx, id, UtilizationQuery.parse(readQuery(request)))
)
