import { createResource } from '@/server/planvas-service'
import { created, readJson, withAuth } from '@/server/rest'
import { CreateResourceInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  created(await createResource(ctx, id, CreateResourceInput.parse(await readJson(request))))
)
