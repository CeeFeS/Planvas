import { listMembers, setMember } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { SetMemberInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const GET = withAuth<Params>(async (ctx, _request, { id }) => listMembers(ctx, id))

export const PUT = withAuth<Params>(async (ctx, request, { id }) =>
  setMember(ctx, id, SetMemberInput.parse(await readJson(request)))
)
