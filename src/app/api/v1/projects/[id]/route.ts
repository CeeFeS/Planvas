import { deleteProject, getProjectTree, updateProject } from '@/server/planvas-service'
import { readJson, withAuth } from '@/server/rest'
import { UpdateProjectInput } from '@/server/schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Params = { id: string }

export const GET = withAuth<Params>(async (ctx, _request, { id }) => getProjectTree(ctx, id))

export const PATCH = withAuth<Params>(async (ctx, request, { id }) =>
  updateProject(ctx, id, UpdateProjectInput.parse(await readJson(request)))
)

export const DELETE = withAuth<Params>(async (ctx, _request, { id }) => deleteProject(ctx, id))
