import { setCustomValue } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { SetCustomValueInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const PUT = withAuth<{ id: string }>(async (ctx, request, { id }) =>
  setCustomValue(ctx, id, SetCustomValueInput.parse(await readJson(request)))
)
