import { z } from 'zod'
import { APP_VERSION } from '@/lib/utils'
import * as S from './schemas'

/**
 * OpenAPI 3.1 description of /api/v1. Request schemas are the same zod schemas
 * the routes validate with, so the document cannot drift from the API.
 */

const example = <T extends z.ZodType>(schema: T, value: unknown) => schema.meta({ examples: [value] })

const RecordId = example(z.string(), 'k3x9p2m7q1w8e5r')
const Timestamp = example(z.string(), '2027-01-04 09:30:00.000Z')
const DateOnly = example(z.string(), '2027-03-01')
const SlotKey = example(z.string(), '2027-03-01').describe(
  'Slot key: "YYYY-MM-DD" (day; Monday for weeks), "YYYY-MM" (month) or "YYYY" (year)'
)
const Color = example(z.string(), '#216E39')
const Permission = z.enum(['owner', 'edit', 'view'])

// ==================== Response models ====================

const ErrorModel = z.object({
  error: z.object({
    status: example(z.number().int(), 404),
    message: example(z.string(), 'Not found or no access'),
    details: z.unknown().optional().describe('Field errors for invalid input'),
  }),
})

const User = z.object({
  id: RecordId,
  email: example(z.string(), 'anna@example.com'),
  name: example(z.string(), 'Anna'),
  isAdmin: z.boolean(),
})

const Me = User.extend({
  preferences: z
    .object({
      brushPercentages: z.array(z.number()).optional(),
      brushBaseColor: Color.optional(),
      customColors: z.array(z.string()).optional(),
    })
    .describe('Brush settings stored on the account'),
})

const Login = z.object({ token: example(z.string(), 'eyJhbGciOiJIUzI1NiIs…'), user: User })
const Health = z.object({ status: z.literal('ok'), version: example(z.string(), APP_VERSION || '0.12.0') })
const Deleted = z.object({ deleted: z.literal(true) })

const Project = z.object({
  id: RecordId,
  name: example(z.string(), 'Website relaunch'),
  resolution: S.ResolutionSchema,
  start_date: DateOnly,
  end_date: example(z.string(), '2027-12-31'),
  priority: S.PrioritySchema,
  owner_id: RecordId,
  share_enabled: z.boolean(),
  share_path: z.string().nullable().describe('Public view-only path, only visible to the owner'),
  created: Timestamp,
  updated: Timestamp,
})

const ProjectListItem = Project.extend({
  owner_name: z.string().nullable(),
  permission: Permission.describe('Your access level'),
})

const Task = z.object({
  id: RecordId,
  project_id: RecordId,
  parent_id: RecordId.nullable().describe('Root task this subtask belongs to'),
  display_id: example(z.string(), '1.2'),
  name: example(z.string(), 'Wireframes'),
  sort_order: z.number(),
})

const Resource = z.object({
  id: RecordId,
  task_id: RecordId,
  name: example(z.string(), 'Anna'),
  color_hex: Color.nullable().describe('Fixed color of this resource name; null = brush color'),
  sort_order: z.number(),
})

const CustomCell = z.object({ column_id: RecordId, column: example(z.string(), 'Notes'), value: z.string() })
const TreeAllocation = z.object({ date: SlotKey, percentage: example(z.number(), 50), color_hex: Color })
const TreeResource = Resource.extend({ custom: z.array(CustomCell), allocations: z.array(TreeAllocation) })
const TreeTask = z.object({
  id: RecordId,
  display_id: example(z.string(), '1'),
  name: example(z.string(), 'Design'),
  custom: z.array(CustomCell),
  resources: z.array(TreeResource),
})

const ProjectTree = z.object({
  project: Project,
  permission: Permission,
  columns: z.array(z.object({ id: RecordId, name: z.string() })),
  tasks: z.array(TreeTask.extend({ subtasks: z.array(TreeTask) })),
})

const AllocationResult = z.object({
  resource_id: RecordId,
  resolution: S.ResolutionSchema,
  slots: z.array(SlotKey),
  percentage: example(z.number(), 50),
  color_hex: Color,
  created: z.number().int(),
  updated: z.number().int(),
  unchanged: z.number().int(),
})

const ClearResult = z.object({ resource_id: RecordId, deleted: z.number().int(), slots: z.array(SlotKey) })

const Utilization = z.object({
  project_id: RecordId,
  resolution: S.ResolutionSchema,
  from: SlotKey.nullable(),
  to: SlotKey.nullable(),
  resources: z.array(
    z.object({
      name: example(z.string(), 'Anna'),
      peak: example(z.number(), 110).describe('Highest load of any slot in percent'),
      overallocated: z.array(SlotKey).describe('Slots above 100%'),
      slots: z.array(z.object({ slot: SlotKey, percentage: example(z.number(), 110) })),
    })
  ),
})

const ResourceColorResult = z.object({
  name: z.string(),
  color_hex: Color.nullable(),
  resource_ids: z.array(RecordId),
  recolored_allocations: z.number().int(),
})

const Column = z.object({
  id: RecordId,
  project_id: RecordId,
  name: example(z.string(), 'Notes'),
  sort_order: z.number(),
  width: z.number().describe('Pixels; 0 = automatic'),
})

const CustomValue = z.object({ column_id: RecordId, row_type: S.RowTypeSchema, row_id: RecordId, value: z.string() })
const ShareLink = z.object({ project_id: RecordId, share_enabled: z.boolean(), share_path: z.string().nullable() })
const Member = z.object({
  user_id: RecordId,
  name: z.string().nullable(),
  email: z.string().nullable(),
  permission: S.PermissionSchema,
})
const Members = z.object({ project_id: RecordId, owner_id: RecordId, members: z.array(Member) })
const ProjectOwner = z.object({ project_id: RecordId, owner_id: RecordId, owner_name: example(z.string(), 'Ben') })

const ManagedUser = User.extend({ created: Timestamp })
const UserListItem = ManagedUser.extend({ projects: example(z.number().int(), 3).describe('Number of projects the user owns') })
const DeletedUser = Deleted.extend({ transferred_to: RecordId.nullable().describe('New owner of the user’s projects') })

const MODELS = {
  Error: ErrorModel,
  User,
  Me,
  Login,
  Health,
  Deleted,
  Project,
  ProjectListItem,
  Task,
  Resource,
  ProjectTree,
  AllocationResult,
  ClearResult,
  Utilization,
  ResourceColorResult,
  Column,
  CustomValue,
  ShareLink,
  Member,
  Members,
  ProjectOwner,
  ManagedUser,
  UserListItem,
  DeletedUser,
} satisfies Record<string, z.ZodType>

const ShareLinkInput = z.object({
  regenerate: z.boolean().default(false).describe('Issue a new token so old links stop working'),
})

const INPUTS = {
  LoginInput: S.LoginInput,
  CreateProjectInput: S.CreateProjectInput,
  UpdateProjectInput: S.UpdateProjectInput,
  CreateTaskInput: S.CreateTaskInput,
  UpdateTaskInput: S.UpdateTaskInput,
  CreateResourceInput: S.CreateResourceInput,
  UpdateResourceInput: S.UpdateResourceInput,
  ResourceColorInput: S.ResourceColorInput,
  SetAllocationsInput: S.SetAllocationsInput,
  ClearAllocationsInput: S.ClearAllocationsInput,
  CreateColumnInput: S.CreateColumnInput,
  UpdateColumnInput: S.UpdateColumnInput,
  SetCustomValueInput: S.SetCustomValueInput,
  ShareLinkInput,
  SetMemberInput: S.SetMemberInput,
  ProjectOwnerInput: S.ProjectOwnerInput,
  CreateUserInput: S.CreateUserInput,
  UpdateUserInput: S.UpdateUserInput,
} satisfies Record<string, z.ZodType>

type ModelName = keyof typeof MODELS
type InputName = keyof typeof INPUTS

// ==================== Operations ====================

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'

interface OperationDef {
  method: Method
  path: string
  tag: string
  id: string
  summary: string
  description?: string
  public?: boolean
  body?: InputName
  bodyExample?: unknown
  query?: z.ZodObject
  status?: number
  response: ModelName | { array: ModelName } | 'csv'
  responseDescription?: string
  errors?: number[]
}

const PATH_PARAMS: Record<string, string> = {
  id: 'Record id',
  userId: 'User id',
}

const ID_EXAMPLE = 'k3x9p2m7q1w8e5r'

const OPERATIONS: OperationDef[] = [
  // ---------- Auth ----------
  {
    method: 'get', path: '/health', tag: 'Auth', id: 'getHealth', public: true,
    summary: 'Health check', description: 'Returns the running Planvas version. No authentication.',
    response: 'Health', errors: [],
  },
  {
    method: 'post', path: '/auth/login', tag: 'Auth', id: 'login', public: true,
    summary: 'Log in',
    description: 'Exchanges email and password for a bearer token (valid for about 7 days). Send it as `Authorization: Bearer <token>`.',
    body: 'LoginInput', bodyExample: { email: 'anna@example.com', password: '••••••••' },
    response: 'Login', errors: [400, 401],
  },
  {
    method: 'post', path: '/auth/refresh', tag: 'Auth', id: 'refreshToken',
    summary: 'Refresh token', description: 'Returns a fresh token for the current one. Call it before the old token expires.',
    response: 'Login',
  },
  {
    method: 'get', path: '/me', tag: 'Auth', id: 'getMe',
    summary: 'Current user', description: 'The account behind the token, including its brush preferences.',
    response: 'Me',
  },

  // ---------- Projects ----------
  {
    method: 'get', path: '/projects', tag: 'Projects', id: 'listProjects',
    summary: 'List projects',
    description: 'All projects you own or that are shared with you, with your access level. Admins can pass `all=true` to list every project.',
    query: S.ListProjectsQuery, response: { array: 'ProjectListItem' },
  },
  {
    method: 'post', path: '/projects', tag: 'Projects', id: 'createProject',
    summary: 'Create project', description: 'Creates a project owned by you. The resolution cannot be changed later.',
    body: 'CreateProjectInput',
    bodyExample: { name: 'Website relaunch', resolution: 'week', start_date: '2027-01-01', end_date: '2027-12-31', priority: 'high' },
    status: 201, response: 'Project', errors: [400, 401],
  },
  {
    method: 'get', path: '/projects/{id}', tag: 'Projects', id: 'getProject',
    summary: 'Get project tree',
    description: 'The whole plan in one call: root tasks with their subtasks, each with resources, allocations and custom column values.',
    response: 'ProjectTree',
  },
  {
    method: 'patch', path: '/projects/{id}', tag: 'Projects', id: 'updateProject',
    summary: 'Update project', description: 'Rename the project or change its dates or priority. Owner only.',
    body: 'UpdateProjectInput', bodyExample: { name: 'Website relaunch 2027', priority: 'immediate' },
    response: 'Project', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/projects/{id}', tag: 'Projects', id: 'deleteProject',
    summary: 'Delete project', description: 'Deletes the project with all tasks, resources and allocations. Owner only.',
    response: 'Deleted',
  },

  // ---------- Tasks ----------
  {
    method: 'post', path: '/projects/{id}/tasks', tag: 'Tasks', id: 'createTask',
    summary: 'Create task',
    description: 'Adds a root task, or a subtask when `parent_id` is set (one nesting level). Display id ("3" or "1.2") and order are assigned unless given.',
    body: 'CreateTaskInput', bodyExample: { name: 'Wireframes', parent_id: ID_EXAMPLE },
    status: 201, response: 'Task', errors: [400, 401, 404],
  },
  {
    method: 'patch', path: '/tasks/{id}', tag: 'Tasks', id: 'updateTask',
    summary: 'Update or move task',
    description: 'Rename a task or change its display id. Set `parent_id` to a root task to indent it, or to `null` to make it a root task again; subtasks are renumbered like in the grid.',
    body: 'UpdateTaskInput', bodyExample: { name: 'Wireframes v2', parent_id: null },
    response: 'Task', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/tasks/{id}', tag: 'Tasks', id: 'deleteTask',
    summary: 'Delete task', description: 'Deletes the task with its subtasks, resources and allocations.',
    response: 'Deleted',
  },

  // ---------- Resources ----------
  {
    method: 'post', path: '/tasks/{id}/resources', tag: 'Resources', id: 'createResource',
    summary: 'Create resource',
    description: 'Adds a resource row (person, room, vehicle, …) to a task. Rows with the same name are the same resource: they share a color and roll up in the utilization.',
    body: 'CreateResourceInput', bodyExample: { name: 'Anna' },
    status: 201, response: 'Resource', errors: [400, 401, 404],
  },
  {
    method: 'patch', path: '/resources/{id}', tag: 'Resources', id: 'updateResource',
    summary: 'Update resource', description: 'Rename a resource or change its order. A rename into a colored name group adopts that color.',
    body: 'UpdateResourceInput', bodyExample: { name: 'Anna Schmidt' },
    response: 'Resource', errors: [400, 401, 404],
  },
  {
    method: 'put', path: '/resources/{id}/color', tag: 'Resources', id: 'setResourceColor',
    summary: 'Set resource color',
    description: 'Sets or removes the fixed color of the resource name, for every row with that name in the project. `recolor_existing` also repaints cells painted earlier.',
    body: 'ResourceColorInput', bodyExample: { color_hex: '#08519C', recolor_existing: true },
    response: 'ResourceColorResult', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/resources/{id}', tag: 'Resources', id: 'deleteResource',
    summary: 'Delete resource', description: 'Deletes the resource row and its allocations.',
    response: 'Deleted',
  },

  // ---------- Allocations ----------
  {
    method: 'put', path: '/resources/{id}/allocations', tag: 'Allocations', id: 'setAllocations',
    summary: 'Paint allocations',
    description: 'Sets the percentage for the slots that contain the given `dates`, or for every slot from `from` to `to`. Existing cells are overwritten; at most 1000 slots per call. The color defaults to the resource color, then your brush color.',
    body: 'SetAllocationsInput', bodyExample: { from: '2027-03-01', to: '2027-03-31', percentage: 50 },
    response: 'AllocationResult', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/resources/{id}/allocations', tag: 'Allocations', id: 'clearAllocations',
    summary: 'Clear allocations',
    description: 'Removes allocations for the given `dates`, a `from`–`to` range, or `all`. The selection can be sent as JSON body or as query string (`?from=…&to=…`, `?dates=a,b`, `?all=true`).',
    body: 'ClearAllocationsInput', bodyExample: { from: '2027-03-15', to: '2027-03-31' },
    response: 'ClearResult', errors: [400, 401, 404],
  },

  // ---------- Reports ----------
  {
    method: 'get', path: '/projects/{id}/utilization', tag: 'Reports', id: 'getUtilization',
    summary: 'Utilization',
    description: 'Load per resource name and slot, summed across all tasks - the same roll-up as the resource summary in the grid. Slots above 100% are listed in `overallocated`.',
    query: S.UtilizationQuery, response: 'Utilization',
  },
  {
    method: 'get', path: '/projects/{id}/export.csv', tag: 'Reports', id: 'exportCsv',
    summary: 'CSV export',
    description: 'Semicolon-separated CSV with one row per allocation, like the export in the share dialog. `lang=de` uses German headers and decimal commas.',
    query: z.object({ lang: S.LanguageSchema.default('en') }), response: 'csv',
  },

  // ---------- Custom columns ----------
  {
    method: 'post', path: '/projects/{id}/columns', tag: 'Custom columns', id: 'createColumn',
    summary: 'Create column', description: 'Adds a free-text (Markdown) column to the project.',
    body: 'CreateColumnInput', bodyExample: { name: 'Notes' },
    status: 201, response: 'Column', errors: [400, 401, 404],
  },
  {
    method: 'patch', path: '/columns/{id}', tag: 'Custom columns', id: 'updateColumn',
    summary: 'Update column', description: 'Rename a column or set its width in pixels (0 = automatic).',
    body: 'UpdateColumnInput', bodyExample: { name: 'Remarks', width: 0 },
    response: 'Column', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/columns/{id}', tag: 'Custom columns', id: 'deleteColumn',
    summary: 'Delete column', description: 'Deletes the column and all its values.',
    response: 'Deleted',
  },
  {
    method: 'put', path: '/columns/{id}/values', tag: 'Custom columns', id: 'setCustomValue',
    summary: 'Set cell value',
    description: 'Writes the cell of a task or resource row. Markdown is supported, `- [ ]` items become checkboxes. An empty string clears the cell.',
    body: 'SetCustomValueInput', bodyExample: { row_type: 'task', row_id: ID_EXAMPLE, value: '- [ ] Review with the client' },
    response: 'CustomValue', errors: [400, 401, 404],
  },

  // ---------- Sharing ----------
  {
    method: 'put', path: '/projects/{id}/share-link', tag: 'Sharing', id: 'enableShareLink',
    summary: 'Enable public link',
    description: 'Turns on the public view-only link. Re-enabling keeps the previous URL unless `regenerate` is true. Owner only.',
    body: 'ShareLinkInput', bodyExample: { regenerate: false },
    response: 'ShareLink',
  },
  {
    method: 'delete', path: '/projects/{id}/share-link', tag: 'Sharing', id: 'disableShareLink',
    summary: 'Disable public link', description: 'Turns the public link off. Owner only.',
    response: 'ShareLink',
  },
  {
    method: 'get', path: '/projects/{id}/members', tag: 'Sharing', id: 'listMembers',
    summary: 'List members', description: 'Users the project is shared with and their access level.',
    response: 'Members',
  },
  {
    method: 'put', path: '/projects/{id}/members', tag: 'Sharing', id: 'setMember',
    summary: 'Share with user', description: 'Grants or changes `view` or `edit` access for a user, found by email or id. Owner only.',
    body: 'SetMemberInput', bodyExample: { email: 'ben@example.com', permission: 'edit' },
    response: 'Member', errors: [400, 401, 404],
  },
  {
    method: 'delete', path: '/projects/{id}/members/{userId}', tag: 'Sharing', id: 'removeMember',
    summary: 'Revoke access', description: 'Removes a user’s access to the project. Owner only.',
    response: 'Deleted',
  },
  {
    method: 'put', path: '/projects/{id}/owner', tag: 'Sharing', id: 'setProjectOwner',
    summary: 'Transfer ownership',
    description: 'Hands the project to another user, found by email or id. Any separate access of the new owner is removed. Admins, or the current owner.',
    body: 'ProjectOwnerInput', bodyExample: { email: 'ben@example.com' },
    response: 'ProjectOwner', errors: [400, 401, 404],
  },

  // ---------- Users ----------
  {
    method: 'get', path: '/users', tag: 'Users', id: 'listUsers',
    summary: 'List users', description: 'Every account with its role and number of owned projects. Admins only.',
    response: { array: 'UserListItem' }, errors: [401, 403],
  },
  {
    method: 'post', path: '/users', tag: 'Users', id: 'createUser',
    summary: 'Create user', description: 'Creates an account with an initial password. `isAdmin` makes it an administrator. Admins only.',
    body: 'CreateUserInput', bodyExample: { name: 'Ben', email: 'ben@example.com', password: 'change-me-soon', isAdmin: false },
    status: 201, response: 'ManagedUser', errors: [400, 401, 403],
  },
  {
    method: 'patch', path: '/users/{id}', tag: 'Users', id: 'updateUser',
    summary: 'Update user',
    description: 'Changes name, email, password or admin role. A new password does not need the old one. Admins cannot drop their own role, and the last admin keeps it. Admins only.',
    body: 'UpdateUserInput', bodyExample: { isAdmin: true },
    response: 'ManagedUser', errors: [400, 401, 403, 404],
  },
  {
    method: 'delete', path: '/users/{id}', tag: 'Users', id: 'deleteUser',
    summary: 'Delete user',
    description: 'Deletes the account and its access to shared projects. If it owns projects, `transfer_to` (body or query string) names their new owner. Your own account and the last admin cannot be deleted. Admins only.',
    query: S.DeleteUserInput, response: 'DeletedUser', errors: [400, 401, 403, 404],
  },
]

const TAGS = [
  { name: 'Auth', description: 'Log in, refresh the token and check the service.' },
  { name: 'Projects', description: 'Plans with a date range and a resolution (day, week, month or year).' },
  { name: 'Tasks', description: 'Rows of the plan. Root tasks can have one level of subtasks.' },
  { name: 'Resources', description: 'People, rooms or anything else placed in time. Same name = same resource.' },
  { name: 'Allocations', description: 'Painted cells: one percentage per resource and slot.' },
  { name: 'Reports', description: 'Utilization and CSV export.' },
  { name: 'Custom columns', description: 'Free-text Markdown columns for tasks and resources.' },
  { name: 'Sharing', description: 'Public view-only links, access for other users and ownership.' },
  { name: 'Users', description: 'Accounts and the admin role. Administrators only.' },
]

const ERROR_TEXT: Record<number, string> = {
  400: 'Invalid input, or the operation is not allowed (e.g. writing with view access)',
  401: 'Missing, invalid or expired token',
  403: 'Only administrators can do this',
  404: 'Not found, or hidden because you have no access',
}

const DESCRIPTION = `Control Planvas from scripts, integrations and AI assistants.

**Authentication.** Exchange email and password for a token at \`POST /auth/login\` and send it as \`Authorization: Bearer <token>\`. Tokens last about 7 days; \`POST /auth/refresh\` returns a new one. Every call runs with your account's rights.

**Dates and slots.** Dates are \`YYYY-MM-DD\`. A project's resolution sets the size of one slot; any date inside a slot addresses that slot, and weeks start on Monday.

**Live updates.** Changes made through the API show up immediately in open Planvas grids.

**MCP.** The same operations are available to AI assistants as tools of the MCP server at \`/mcp\` (Streamable HTTP, same bearer token).`

type JsonSchema = Record<string, unknown>

function componentSchemas(registryEntries: Record<string, z.ZodType>, io: 'input' | 'output'): Record<string, JsonSchema> {
  const registry = z.registry<{ id: string }>()
  for (const [id, schema] of Object.entries(registryEntries)) registry.add(schema, { id })
  const { schemas } = z.toJSONSchema(registry, {
    io,
    unrepresentable: 'any',
    uri: id => `#/components/schemas/${id}`,
  }) as { schemas: Record<string, JsonSchema> }
  return Object.fromEntries(
    Object.entries(schemas).map(([id, { $schema: _s, $id: _i, ...schema }]) => [id, schema])
  )
}

function queryParameters(query: z.ZodObject) {
  const schema = z.toJSONSchema(query, { io: 'input', unrepresentable: 'any' }) as {
    properties?: Record<string, JsonSchema>
    required?: string[]
  }
  return Object.entries(schema.properties ?? {}).map(([name, prop]) => ({
    name,
    in: 'query',
    required: schema.required?.includes(name) ?? false,
    description: prop.description,
    schema: prop,
  }))
}

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` })

function operationObject(op: OperationDef) {
  const pathParams = [...op.path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({
    name,
    in: 'path',
    required: true,
    description: PATH_PARAMS[name] ?? 'Record id',
    schema: { type: 'string', pattern: '^[a-z0-9]{15}$', examples: [ID_EXAMPLE] },
  }))

  const success =
    op.response === 'csv'
      ? { description: 'CSV file', content: { 'text/csv': { schema: { type: 'string' } } } }
      : {
          description: op.responseDescription ?? 'Success',
          content: {
            'application/json': {
              schema: typeof op.response === 'string' ? ref(op.response) : { type: 'array', items: ref(op.response.array) },
            },
          },
        }

  const errorCodes = op.errors ?? (op.public ? [] : [401, 404])
  const responses: Record<string, unknown> = { [String(op.status ?? 200)]: success }
  for (const code of errorCodes) {
    responses[String(code)] = {
      description: ERROR_TEXT[code],
      content: { 'application/json': { schema: ref('Error') } },
    }
  }

  return {
    operationId: op.id,
    tags: [op.tag],
    summary: op.summary,
    ...(op.description ? { description: op.description } : {}),
    ...(op.public ? { security: [] } : {}),
    parameters: [...pathParams, ...(op.query ? queryParameters(op.query) : [])],
    ...(op.body
      ? {
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: ref(op.body),
                ...(op.bodyExample !== undefined ? { example: op.bodyExample } : {}),
              },
            },
          },
        }
      : {}),
    responses,
  }
}

let cached: ReturnType<typeof build> | null = null

function build() {
  const paths: Record<string, Record<string, unknown>> = {}
  for (const op of OPERATIONS) {
    paths[op.path] = { ...paths[op.path], [op.method]: operationObject(op) }
  }

  return {
    openapi: '3.1.0',
    info: {
      title: 'Planvas API',
      version: APP_VERSION || '0.0.0',
      description: DESCRIPTION,
      license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
    },
    servers: [{ url: '/api/v1', description: 'This Planvas instance' }],
    security: [{ bearerAuth: [] }],
    tags: TAGS,
    paths,
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'Token from POST /auth/login (a PocketBase user token)',
        },
      },
      schemas: { ...componentSchemas(MODELS, 'output'), ...componentSchemas(INPUTS, 'input') },
    },
  }
}

export type OpenApiDocument = ReturnType<typeof build>

export function buildOpenApiDocument(): OpenApiDocument {
  cached ??= build()
  return cached
}
