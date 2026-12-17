import { deleteResource, updateResource } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { UpdateResourceInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const PATCH = withAuth<Params>(async (ctx, request, { id }) =>
  updateResource(ctx, id, UpdateResourceInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, _request, { id }) => deleteResource(ctx, id))
