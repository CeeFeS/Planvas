import { clearAllocations, setAllocations } from '@/server/planvas-service'
import { readBodyOrQuery, readJson, withAuth } from '@/server/rest'
import { ClearAllocationsInput, SetAllocationsInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const PUT = withAuth<Params>(async (ctx, request, { id }) =>
  setAllocations(ctx, id, SetAllocationsInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, request, { id }) =>
  clearAllocations(ctx, id, ClearAllocationsInput.parse(await readBodyOrQuery(request)))
)
