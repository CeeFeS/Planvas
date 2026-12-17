import { deleteColumn, updateColumn } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { UpdateColumnInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const PATCH = withAuth<Params>(async (ctx, request, { id }) =>
  updateColumn(ctx, id, UpdateColumnInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, _request, { id }) => deleteColumn(ctx, id))
