import { me } from '@/server/planvas-service'
import { withAuth } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth(async ctx => me(ctx))
