import { setResourceColor } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { ResourceColorInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const PUT = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  setResourceColor(ctx, id, ResourceColorInput.parse(await readJson(request)))
)
