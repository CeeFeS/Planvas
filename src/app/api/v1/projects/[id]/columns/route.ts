import { createColumn } from '@/server/planvas-service'
import { created, readJson, withAuth } from '@/server/rest'
import { CreateColumnInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  created(await createColumn(ctx, id, CreateColumnInput.parse(await readJson(request))))
)
