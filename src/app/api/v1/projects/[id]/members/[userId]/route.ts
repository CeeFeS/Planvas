import { removeMember } from '@/server/planvas-service'
import { withAuth } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const DELETE = withAuth<{ id: string; userId: string }>(async (ctx, _request, { id, userId }) =>
  removeMember(ctx, id, userId)
)
