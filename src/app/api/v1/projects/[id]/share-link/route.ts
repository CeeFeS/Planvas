import { z } from 'zod'
import { setShareLink } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EnableInput = z.object({ regenerate: z.boolean().default(false) })

type Params = { id: string }

export const PUT = withAuth<Params>(async (ctx, request, { id }) => {
  const { regenerate } = EnableInput.parse(await readJson(request))
  return setShareLink(ctx, id, regenerate ? 'regenerate' : 'enable')
})

export const DELETE = withAuth<Params>(async (ctx, _request, { id }) => setShareLink(ctx, id, 'disable'))
