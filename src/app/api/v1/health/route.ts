import { APP_VERSION } from '@/lib/utils'
import { withErrors } from '@/server/rest'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withErrors(async () => ({ status: 'ok', version: APP_VERSION }))
