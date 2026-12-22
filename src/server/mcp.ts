import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import { APP_VERSION } from '@/lib/utils'
import * as service from './planvas-service'
import { toErrorBody, type PlanvasContext } from './pocketbase-server'
import {
  ClearAllocationsInput,
  CreateColumnInput,
  CreateProjectInput,
  CreateResourceInput,
  CreateTaskInput,
  CreateUserInput,
  DeleteUserInput,
  Id,
  LanguageSchema,
  ListProjectsQuery,
  ProjectOwnerInput,
  ResourceColorInput,
  SetAllocationsInput,
  SetCustomValueInput,
  SetMemberInput,
  ShareLinkAction,
  UpdateColumnInput,
  UpdateProjectInput,
  UpdateResourceInput,
  UpdateTaskInput,
  UpdateUserInput,
  UtilizationQuery,
} from './schemas'

const INSTRUCTIONS = `Planvas is a resource planner. A project has a resolution (day, week, month or year) that sets the size of one grid column ("slot").
Projects contain root tasks with at most one level of subtasks. Each task has resources (people, rooms, …); a resource is painted with allocations: one percentage per slot.
Resources with the same name are the same person across tasks: they share one color, and get_utilization sums them per slot (over 100% = overallocated).
Dates are YYYY-MM-DD; any date inside a slot addresses that slot (weeks start on Monday). Start with list_projects, then get_project for ids.`

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false }
const IDEMPOTENT_WRITE = { ...WRITE, idempotentHint: true }
const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false }

async function run(fn: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    const result = await fn()
    const text = typeof result === 'string' ? result : JSON.stringify(result, null, 2)
    return { content: [{ type: 'text', text }] }
  } catch (error) {
    const { error: body } = toErrorBody(error)
    const details = body.details ? `\n${JSON.stringify(body.details)}` : ''
    return { isError: true, content: [{ type: 'text', text: `Error ${body.status}: ${body.message}${details}` }] }
  }
}

/** One server per request: the tools act with the rights of the authenticated user. */
export function createMcpServer(ctx: PlanvasContext): McpServer {
  const server = new McpServer({ name: 'planvas', version: APP_VERSION || '0.0.0' }, { instructions: INSTRUCTIONS })

  // ---------- Projects ----------

  server.registerTool(
    'list_projects',
    {
      description: 'List all projects you own or that are shared with you. Admins can pass all=true to list every project.',
      inputSchema: ListProjectsQuery.shape,
      annotations: READ_ONLY,
    },
    input => run(() => service.listProjects(ctx, input))
  )

  server.registerTool(
    'get_project',
    {
      description: 'Get a project as a tree: root tasks, their subtasks, resources, allocations and custom column values.',
      inputSchema: { project_id: Id },
      annotations: READ_ONLY,
    },
    ({ project_id }) => run(() => service.getProjectTree(ctx, project_id))
  )

  server.registerTool(
    'create_project',
    { description: 'Create a new project owned by you.', inputSchema: CreateProjectInput.shape, annotations: WRITE },
    input => run(() => service.createProject(ctx, input))
  )

  server.registerTool(
    'update_project',
    {
      description: 'Rename a project or change its dates or priority (owner only).',
      inputSchema: { project_id: Id, ...UpdateProjectInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ project_id, ...input }) => run(() => service.updateProject(ctx, project_id, input))
  )

  server.registerTool(
    'delete_project',
    {
      description: 'Delete a project with all its tasks, resources and allocations (owner only).',
      inputSchema: { project_id: Id },
      annotations: DESTRUCTIVE,
    },
    ({ project_id }) => run(() => service.deleteProject(ctx, project_id))
  )

  // ---------- Tasks ----------

  server.registerTool(
    'create_task',
    {
      description: 'Add a task to a project, or a subtask when parent_id is given. Display id and order are assigned automatically.',
      inputSchema: { project_id: Id, ...CreateTaskInput.shape },
      annotations: WRITE,
    },
    ({ project_id, ...input }) => run(() => service.createTask(ctx, project_id, input))
  )

  server.registerTool(
    'update_task',
    {
      description: 'Rename a task, change its display id, or move it (parent_id: root task id, or null to make it a root task).',
      inputSchema: { task_id: Id, ...UpdateTaskInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ task_id, ...input }) => run(() => service.updateTask(ctx, task_id, input))
  )

  server.registerTool(
    'delete_task',
    {
      description: 'Delete a task including its subtasks, resources and allocations.',
      inputSchema: { task_id: Id },
      annotations: DESTRUCTIVE,
    },
    ({ task_id }) => run(() => service.deleteTask(ctx, task_id))
  )

  // ---------- Resources ----------

  server.registerTool(
    'create_resource',
    {
      description: 'Add a resource row to a task. It takes over the color of other resources with the same name.',
      inputSchema: { task_id: Id, ...CreateResourceInput.shape },
      annotations: WRITE,
    },
    ({ task_id, ...input }) => run(() => service.createResource(ctx, task_id, input))
  )

  server.registerTool(
    'update_resource',
    {
      description: 'Rename a resource or change its order within the task.',
      inputSchema: { resource_id: Id, ...UpdateResourceInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ resource_id, ...input }) => run(() => service.updateResource(ctx, resource_id, input))
  )

  server.registerTool(
    'set_resource_color',
    {
      description: 'Set or remove the fixed color of a resource name; applies to every resource with that name in the project.',
      inputSchema: { resource_id: Id, ...ResourceColorInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ resource_id, ...input }) => run(() => service.setResourceColor(ctx, resource_id, input))
  )

  server.registerTool(
    'delete_resource',
    {
      description: 'Delete a resource row and its allocations.',
      inputSchema: { resource_id: Id },
      annotations: DESTRUCTIVE,
    },
    ({ resource_id }) => run(() => service.deleteResource(ctx, resource_id))
  )

  // ---------- Allocations ----------

  server.registerTool(
    'set_allocations',
    {
      description: 'Paint a resource at a percentage for the given dates or for every slot from..to. Existing cells are overwritten.',
      inputSchema: { resource_id: Id, ...SetAllocationsInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ resource_id, ...input }) => run(() => service.setAllocations(ctx, resource_id, input))
  )

  server.registerTool(
    'clear_allocations',
    {
      description: 'Remove allocations of a resource for the given dates, a from..to range, or all of them.',
      inputSchema: { resource_id: Id, ...ClearAllocationsInput.shape },
      annotations: DESTRUCTIVE,
    },
    ({ resource_id, ...input }) => run(() => service.clearAllocations(ctx, resource_id, input))
  )

  server.registerTool(
    'get_utilization',
    {
      description: 'Load per resource name and slot, summed across tasks, with the slots above 100%.',
      inputSchema: { project_id: Id, ...UtilizationQuery.shape },
      annotations: READ_ONLY,
    },
    ({ project_id, ...query }) => run(() => service.getUtilization(ctx, project_id, query))
  )

  // ---------- Custom columns ----------

  server.registerTool(
    'create_custom_column',
    {
      description: 'Add a free-text (Markdown) column to a project.',
      inputSchema: { project_id: Id, ...CreateColumnInput.shape },
      annotations: WRITE,
    },
    ({ project_id, ...input }) => run(() => service.createColumn(ctx, project_id, input))
  )

  server.registerTool(
    'update_custom_column',
    {
      description: 'Rename a custom column or set its width.',
      inputSchema: { column_id: Id, ...UpdateColumnInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ column_id, ...input }) => run(() => service.updateColumn(ctx, column_id, input))
  )

  server.registerTool(
    'delete_custom_column',
    {
      description: 'Delete a custom column and all its values.',
      inputSchema: { column_id: Id },
      annotations: DESTRUCTIVE,
    },
    ({ column_id }) => run(() => service.deleteColumn(ctx, column_id))
  )

  server.registerTool(
    'set_custom_value',
    {
      description: 'Write the cell of a custom column for a task or resource row. Markdown; "- [ ]" items become checkboxes.',
      inputSchema: { column_id: Id, ...SetCustomValueInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ column_id, ...input }) => run(() => service.setCustomValue(ctx, column_id, input))
  )

  // ---------- Sharing & export ----------

  server.registerTool(
    'export_project_csv',
    {
      description: 'Export a project as CSV (semicolon-separated, one row per allocation).',
      inputSchema: { project_id: Id, lang: LanguageSchema.default('en') },
      annotations: READ_ONLY,
    },
    ({ project_id, lang }) => run(async () => (await service.exportCsv(ctx, project_id, lang)).content)
  )

  server.registerTool(
    'set_share_link',
    {
      description: 'Enable, disable or regenerate the public view-only link of a project (owner only). Returns the /share path.',
      inputSchema: { project_id: Id, action: ShareLinkAction },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ project_id, action }) => run(() => service.setShareLink(ctx, project_id, action))
  )

  server.registerTool(
    'list_members',
    {
      description: 'List the users a project is shared with and their access level.',
      inputSchema: { project_id: Id },
      annotations: READ_ONLY,
    },
    ({ project_id }) => run(() => service.listMembers(ctx, project_id))
  )

  server.registerTool(
    'set_member',
    {
      description: 'Share a project with a user (by email or user id) with view or edit access (owner only).',
      inputSchema: { project_id: Id, ...SetMemberInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ project_id, ...input }) => run(() => service.setMember(ctx, project_id, input))
  )

  server.registerTool(
    'remove_member',
    {
      description: 'Revoke a user’s access to a project (owner only).',
      inputSchema: { project_id: Id, user_id: Id },
      annotations: DESTRUCTIVE,
    },
    ({ project_id, user_id }) => run(() => service.removeMember(ctx, project_id, user_id))
  )

  server.registerTool(
    'set_project_owner',
    {
      description: 'Hand a project to another user (by email or user id). Admins, or the current owner.',
      inputSchema: { project_id: Id, ...ProjectOwnerInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ project_id, ...input }) => run(() => service.setProjectOwner(ctx, project_id, input))
  )

  // ---------- Users (admins only) ----------

  server.registerTool(
    'list_users',
    {
      description: 'List every account with its role and number of owned projects (admins only).',
      annotations: READ_ONLY,
    },
    () => run(() => service.listUsers(ctx))
  )

  server.registerTool(
    'create_user',
    {
      description: 'Create an account with name, email and initial password; isAdmin makes it an administrator (admins only).',
      inputSchema: CreateUserInput.shape,
      annotations: WRITE,
    },
    input => run(() => service.createUser(ctx, input))
  )

  server.registerTool(
    'update_user',
    {
      description: 'Change name, email, password or admin role of an account (admins only). The last admin keeps the role.',
      inputSchema: { user_id: Id, ...UpdateUserInput.shape },
      annotations: IDEMPOTENT_WRITE,
    },
    ({ user_id, ...input }) => run(() => service.updateUser(ctx, user_id, input))
  )

  server.registerTool(
    'delete_user',
    {
      description: 'Delete an account (admins only). If it owns projects, transfer_to names the new owner. Its shares are removed.',
      inputSchema: { user_id: Id, ...DeleteUserInput.shape },
      annotations: DESTRUCTIVE,
    },
    ({ user_id, ...input }) => run(() => service.deleteUser(ctx, user_id, input))
  )

  return server
}
