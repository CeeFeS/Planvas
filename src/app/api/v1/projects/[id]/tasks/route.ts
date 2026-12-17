import { createTask } from '@/server/planvas-service'
import { created, readJson, withAuth } from '@/server/rest'
import { CreateTaskInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  created(await createTask(ctx, id, CreateTaskInput.parse(await readJson(request))))
)
