import { createProject, listProjects } from '@/server/planvas-service'
import { created, readJson, withAuth } from '@/server/rest'
import { CreateProjectInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth(async ctx => listProjects(ctx))

export const POST = withAuth(async (ctx, request) =>
  created(await createProject(ctx, CreateProjectInput.parse(await readJson(request))))
)
