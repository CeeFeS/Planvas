import { login, publicUser } from '@/server/pocketbase-server'
import { readJson, withErrors } from '@/server/rest'
import { LoginInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const POST = withErrors(async request => {
  const { email, password } = LoginInput.parse(await readJson(request))
  const { token, user } = await login(email, password)
  return { token, user: publicUser(user) }
})
