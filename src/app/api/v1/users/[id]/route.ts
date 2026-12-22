import { deleteUser, updateUser } from '@/server/planvas-service'
import { readBodyOrQuery, readJson, withAuth } from '@/server/rest'
import { DeleteUserInput, UpdateUserInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const PATCH = withAuth<Params>(async (ctx, request, { id }) =>
  updateUser(ctx, id, UpdateUserInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, request, { id }) =>
  deleteUser(ctx, id, DeleteUserInput.parse(await readBodyOrQuery(request)))
)
