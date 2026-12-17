import { publicUser } from '@/server/pocketbase-server'
import { withAuth } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = withAuth(async ctx => ({ token: ctx.token, user: publicUser(ctx.user) }))
