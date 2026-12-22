import { setProjectOwner } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { ProjectOwnerInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const PUT = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  setProjectOwner(ctx, id, ProjectOwnerInput.parse(await readJson(request)))
)
