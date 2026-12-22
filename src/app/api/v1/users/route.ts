import { createUser, listUsers } from '@/server/planvas-service'
import { created, readJson, withAuth } from '@/server/rest'
import { CreateUserInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth(async ctx => listUsers(ctx))

export const POST = withAuth(async (ctx, request) =>
  created(await createUser(ctx, CreateUserInput.parse(await readJson(request))))
)
