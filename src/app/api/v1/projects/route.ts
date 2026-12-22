import { createProject, listProjects } from '@/server/planvas-service'
import { created, readJson, readQuery, withAuth } from '@/server/rest'
import { CreateProjectInput, ListProjectsQuery } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export const GET = withAuth(async (ctx, request) => listProjects(ctx, ListProjectsQuery.parse(readQuery(request))))

export const POST = withAuth(async (ctx, request) =>
  created(await createProject(ctx, CreateProjectInput.parse(await readJson(request))))
)
