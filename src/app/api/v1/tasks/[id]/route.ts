import { deleteTask, updateTask } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { UpdateTaskInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const PATCH = withAuth<Params>(async (ctx, request, { id }) =>
  updateTask(ctx, id, UpdateTaskInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, _request, { id }) => deleteTask(ctx, id))
