import type PocketBase from 'pocketbase'
import { parseISO } from 'date-fns'
import { buildProjectCsv, csvFileName } from '@/lib/csv-export'
import { t, type Language } from '@/lib/i18n'
import { generateShareToken, type ProjectFullData } from '@/lib/pocketbase-api'
import {
  colorForResourceName,
  nextSortOrder,
  nextTaskDisplayId,
  planTaskMove,
  subtaskRenumbering,
} from '@/lib/planning-rules'
import {
  DEFAULT_BASE_COLOR,
  DEFAULT_PRIORITY,
  type Allocation,
  type CustomColumn,
  type CustomRowType,
  type CustomValue,
  type PermissionLevel,
  type Project,
  type ProjectPermission,
  type Resource,
  type Task,
  type User,
} from '@/lib/types'
import { buildSlotKeys, dateToSlotKey, generateTimeSlots } from '@/lib/utils'
import { ApiError, type PlanvasContext } from './pocketbase-server'
import type {
  ClearAllocationsInput,
  CreateColumnInput,
  CreateProjectInput,
  CreateResourceInput,
  CreateTaskInput,
  CreateUserInput,
  DeleteUserInput,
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

// PocketBase's batch API is disabled by default, so bulk writes run as single
// requests with bounded concurrency.
const CONCURRENCY = 8
const MAX_SLOTS_PER_CALL = 1000
const ALLOCATION_FIELDS = 'id,resource_id,date,percentage,color_hex'
const SHARE_TOKEN_RE = /^[A-Za-z0-9_-]{32,128}$/

type Permission = 'owner' | PermissionLevel

async function inBatches<T, R>(items: T[], fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  for (let i = 0; i < items.length; i += CONCURRENCY) {
    results.push(...(await Promise.all(items.slice(i, i + CONCURRENCY).map(fn))))
  }
  return results
}

/** PocketBase date fields come back as "YYYY-MM-DD 00:00:00.000Z". */
function dateOnly(value: string | undefined): string {
  return value ? value.slice(0, 10) : ''
}

const round = (value: number) => Math.round(value * 100) / 100

// ==================== Views ====================

function projectView(project: Project) {
  return {
    id: project.id,
    name: project.name,
    resolution: project.resolution,
    start_date: dateOnly(project.start_date),
    end_date: dateOnly(project.end_date),
    priority: project.priority || DEFAULT_PRIORITY,
    owner_id: project.user_id,
    share_enabled: !!project.share_enabled,
    share_path: project.share_enabled && project.share_token ? `/share/${project.share_token}` : null,
    created: project.created,
    updated: project.updated,
  }
}

function taskView(task: Task) {
  return {
    id: task.id,
    project_id: task.project_id,
    parent_id: task.parent_id || null,
    display_id: task.display_id,
    name: task.name,
    sort_order: task.sort_order,
  }
}

function resourceView(resource: Resource) {
  return {
    id: resource.id,
    task_id: resource.task_id,
    name: resource.name,
    color_hex: resource.color_hex || null,
    sort_order: resource.sort_order,
  }
}

function columnView(column: CustomColumn) {
  return {
    id: column.id,
    project_id: column.project_id,
    name: column.name,
    sort_order: column.sort_order,
    width: column.width ?? 0,
  }
}

// ==================== Loaders ====================

function byProject(pb: PocketBase, field: string, projectId: string) {
  return pb.filter(`${field} = {:projectId}`, { projectId })
}

function loadTasks(pb: PocketBase, projectId: string) {
  return pb.collection('tasks').getFullList<Task>({
    filter: byProject(pb, 'project_id', projectId),
    sort: 'sort_order',
  })
}

function loadResources(pb: PocketBase, projectId: string) {
  return pb.collection('resources').getFullList<Resource>({
    filter: byProject(pb, 'task_id.project_id', projectId),
    sort: 'sort_order',
  })
}

function loadAllocations(pb: PocketBase, projectId: string) {
  return pb.collection('allocations').getFullList<Allocation>({
    filter: byProject(pb, 'resource_id.task_id.project_id', projectId),
    sort: 'date',
    fields: ALLOCATION_FIELDS,
  })
}

function loadResourceAllocations(pb: PocketBase, resourceId: string) {
  return pb.collection('allocations').getFullList<Allocation>({
    filter: pb.filter('resource_id = {:resourceId}', { resourceId }),
    sort: 'date',
    fields: ALLOCATION_FIELDS,
  })
}

function loadColumns(pb: PocketBase, projectId: string) {
  return pb.collection('custom_columns').getFullList<CustomColumn>({
    filter: byProject(pb, 'project_id', projectId),
    sort: 'sort_order',
  })
}

function loadCustomValues(pb: PocketBase, projectId: string) {
  return pb.collection('custom_values').getFullList<CustomValue>({
    filter: byProject(pb, 'column_id.project_id', projectId),
  })
}

async function resourceContext(pb: PocketBase, resourceId: string) {
  const resource = await pb.collection('resources').getOne<Resource>(resourceId)
  const task = await pb.collection('tasks').getOne<Task>(resource.task_id)
  const project = await pb.collection('projects').getOne<Project>(task.project_id)
  return { resource, task, project }
}

async function permissionFor({ pb, user }: PlanvasContext, project: Project): Promise<Permission> {
  if (project.user_id === user.id) return 'owner'
  const grant = await pb
    .collection('project_permissions')
    .getFirstListItem<ProjectPermission>(
      pb.filter('user_id = {:userId} && project_id = {:projectId}', { userId: user.id, projectId: project.id })
    )
    .catch(() => null)
  return grant?.permission_level ?? (user.isAdmin ? 'edit' : 'view')
}

/** Everything the grid shows for one project, fetched with the caller's rights. */
export async function getProjectData(ctx: PlanvasContext, projectId: string): Promise<ProjectFullData> {
  const { pb } = ctx
  const [project, tasks, resources, allocations, customColumns, customValues] = await Promise.all([
    pb.collection('projects').getOne<Project>(projectId),
    loadTasks(pb, projectId),
    loadResources(pb, projectId),
    loadAllocations(pb, projectId),
    loadColumns(pb, projectId),
    loadCustomValues(pb, projectId),
  ])
  const userPermission = await permissionFor(ctx, project)
  return { project, tasks, resources, allocations, customColumns, customValues, userPermission }
}

// ==================== Account ====================

export function me({ user }: PlanvasContext) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: !!user.isAdmin,
    preferences: user.preferences ?? {},
  }
}

// ==================== Users (admins) ====================

function requireAdmin({ user }: PlanvasContext) {
  if (!user.isAdmin) throw new ApiError(403, 'Only administrators can do this')
}

function userView(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    isAdmin: !!user.isAdmin,
    created: user.created,
  }
}

export async function listUsers(ctx: PlanvasContext) {
  requireAdmin(ctx)
  const { pb } = ctx
  const [users, projects] = await Promise.all([
    pb.collection('users').getFullList<User>({ sort: 'name' }),
    pb.collection('projects').getFullList<Project>({ fields: 'id,user_id' }),
  ])
  const owned = new Map<string, number>()
  projects.forEach(p => owned.set(p.user_id, (owned.get(p.user_id) ?? 0) + 1))
  return users.map(u => ({ ...userView(u), projects: owned.get(u.id) ?? 0 }))
}

export async function createUser(ctx: PlanvasContext, input: CreateUserInput) {
  requireAdmin(ctx)
  const user = await ctx.pb.collection('users').create<User>({
    email: input.email,
    name: input.name,
    password: input.password,
    passwordConfirm: input.password,
    isAdmin: input.isAdmin,
    emailVisibility: true,
  })
  return userView(user)
}

export async function updateUser(ctx: PlanvasContext, userId: string, input: UpdateUserInput) {
  requireAdmin(ctx)
  if (userId === ctx.user.id && input.isAdmin === false) {
    throw new ApiError(400, 'You cannot remove your own admin role')
  }
  const patch: Record<string, unknown> = {}
  if (input.email !== undefined) patch.email = input.email
  if (input.name !== undefined) patch.name = input.name
  if (input.isAdmin !== undefined) patch.isAdmin = input.isAdmin
  if (input.password !== undefined) {
    patch.password = input.password
    patch.passwordConfirm = input.password
  }
  const user = await ctx.pb.collection('users').update<User>(userId, patch)
  return userView(user)
}

/** Deletes an account; its projects go to `transfer_to` (enforced in pb_hooks/users.pb.js). */
export async function deleteUser(ctx: PlanvasContext, userId: string, { transfer_to }: DeleteUserInput) {
  requireAdmin(ctx)
  if (userId === ctx.user.id) throw new ApiError(400, 'You cannot delete your own account')
  await ctx.pb.collection('users').delete(userId, transfer_to ? { query: { transfer_to } } : undefined)
  return { deleted: true, transferred_to: transfer_to ?? null }
}

async function resolveUserId(pb: PocketBase, input: { email?: string; user_id?: string }): Promise<string> {
  if (input.user_id) return input.user_id
  if (!input.email) throw new ApiError(400, 'Pass email or user_id')
  const user = await pb
    .collection('users')
    .getFirstListItem<User>(pb.filter('email = {:email}', { email: input.email }))
    .catch(() => null)
  if (!user) throw new ApiError(404, 'No user with this email')
  return user.id
}

// ==================== Projects ====================

export async function listProjects(ctx: PlanvasContext, { all = false }: ListProjectsQuery = {}) {
  const { pb, user } = ctx
  if (all) requireAdmin(ctx)
  const [readable, grants] = await Promise.all([
    pb.collection('projects').getFullList<Project>({ sort: 'name' }),
    pb.collection('project_permissions').getFullList<ProjectPermission>({
      filter: pb.filter('user_id = {:userId}', { userId: user.id }),
    }),
  ])
  // Admins may read every project; without `all` they get the same list as everyone else
  const granted = new Set(grants.map(g => g.project_id))
  const projects = all
    ? readable
    : readable.filter(p => p.user_id === user.id || granted.has(p.id))

  const ownerIds = [...new Set(projects.map(p => p.user_id).filter(Boolean))]
  const owners = new Map<string, User>()
  if (ownerIds.length > 0) {
    const params = Object.fromEntries(ownerIds.map((id, i) => [`u${i}`, id]))
    const filter = pb.filter(ownerIds.map((_, i) => `id = {:u${i}}`).join(' || '), params)
    const users = await pb.collection('users').getFullList<User>({ filter }).catch(() => [])
    users.forEach(u => owners.set(u.id, u))
  }
  const grantByProject = new Map(grants.map(g => [g.project_id, g.permission_level]))

  return projects.map(project => ({
    ...projectView(project),
    owner_name: owners.get(project.user_id)?.name || owners.get(project.user_id)?.email || null,
    permission: (project.user_id === user.id
      ? 'owner'
      : grantByProject.get(project.id) ?? (user.isAdmin ? 'edit' : 'view')) as Permission,
  }))
}

/**
 * The project as a nested tree (root tasks → subtasks, each with its resources
 * and their allocations) - compact enough to read without joining records.
 */
export async function getProjectTree(ctx: PlanvasContext, projectId: string) {
  const data = await getProjectData(ctx, projectId)
  const columns = [...data.customColumns].sort((a, b) => a.sort_order - b.sort_order)
  const columnName = new Map(columns.map(c => [c.id, c.name]))

  const valuesByRow = new Map<string, Array<{ column_id: string; column: string; value: string }>>()
  for (const cv of data.customValues) {
    if (!cv.value) continue
    const key = `${cv.row_type}:${cv.row_id}`
    const list = valuesByRow.get(key) ?? []
    list.push({ column_id: cv.column_id, column: columnName.get(cv.column_id) ?? '', value: cv.value })
    valuesByRow.set(key, list)
  }
  const custom = (rowType: CustomRowType, id: string) => valuesByRow.get(`${rowType}:${id}`) ?? []

  const allocationsByResource = new Map<string, Allocation[]>()
  for (const a of data.allocations) {
    const list = allocationsByResource.get(a.resource_id) ?? []
    list.push(a)
    allocationsByResource.set(a.resource_id, list)
  }

  const resourceNode = (r: Resource) => ({
    ...resourceView(r),
    custom: custom('resource', r.id),
    allocations: (allocationsByResource.get(r.id) ?? []).map(a => ({
      date: a.date,
      percentage: a.percentage,
      color_hex: a.color_hex,
    })),
  })

  const bySort = <T extends { sort_order: number }>(a: T, b: T) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  const taskNode = (task: Task) => ({
    id: task.id,
    display_id: task.display_id,
    name: task.name,
    custom: custom('task', task.id),
    resources: data.resources.filter(r => r.task_id === task.id).sort(bySort).map(resourceNode),
  })

  const taskIds = new Set(data.tasks.map(t => t.id))
  const roots = data.tasks.filter(t => !t.parent_id || !taskIds.has(t.parent_id)).sort(bySort)

  return {
    project: projectView(data.project),
    permission: data.userPermission,
    columns: columns.map(c => ({ id: c.id, name: c.name })),
    tasks: roots.map(root => ({
      ...taskNode(root),
      subtasks: data.tasks.filter(t => t.parent_id === root.id).sort(bySort).map(taskNode),
    })),
  }
}

function assertDateOrder(start: string, end: string) {
  if (start >= end) throw new ApiError(400, 'start_date must be before end_date')
}

export async function createProject({ pb, user }: PlanvasContext, input: CreateProjectInput) {
  assertDateOrder(input.start_date, input.end_date)
  const project = await pb.collection('projects').create<Project>({
    name: input.name,
    resolution: input.resolution,
    start_date: input.start_date,
    end_date: input.end_date,
    priority: input.priority ?? DEFAULT_PRIORITY,
    user_id: user.id,
  })
  return projectView(project)
}

export async function updateProject({ pb }: PlanvasContext, projectId: string, input: UpdateProjectInput) {
  if (input.start_date || input.end_date) {
    const current = await pb.collection('projects').getOne<Project>(projectId)
    assertDateOrder(input.start_date ?? dateOnly(current.start_date), input.end_date ?? dateOnly(current.end_date))
  }
  const project = await pb.collection('projects').update<Project>(projectId, input)
  return projectView(project)
}

export async function deleteProject({ pb }: PlanvasContext, projectId: string) {
  await pb.collection('projects').delete(projectId)
  return { deleted: true }
}

// ==================== Tasks ====================

async function renumberSubtasks(pb: PocketBase, tasks: Task[], parent: Task) {
  await inBatches(subtaskRenumbering(tasks, parent), ({ id, display_id }) =>
    pb.collection('tasks').update(id, { display_id })
  )
}

export async function createTask({ pb }: PlanvasContext, projectId: string, input: CreateTaskInput) {
  const tasks = await loadTasks(pb, projectId)

  let parent: Task | null = null
  if (input.parent_id) {
    parent = tasks.find(t => t.id === input.parent_id) ?? null
    if (!parent) throw new ApiError(404, 'Parent task not found in this project')
    if (parent.parent_id) throw new ApiError(400, 'Subtasks cannot have subtasks')
  }

  const siblings = tasks.filter(t => (parent ? t.parent_id === parent.id : !t.parent_id))
  const task = await pb.collection('tasks').create<Task>({
    project_id: projectId,
    display_id: input.display_id ?? nextTaskDisplayId(tasks, parent),
    name: input.name,
    sort_order: nextSortOrder(siblings),
    ...(parent ? { parent_id: parent.id } : {}),
  })
  return taskView(task)
}

export async function updateTask({ pb }: PlanvasContext, taskId: string, input: UpdateTaskInput) {
  const task = await pb.collection('tasks').getOne<Task>(taskId)
  const tasks = await loadTasks(pb, task.project_id)
  const formerParentId = task.parent_id || null

  const patch: Partial<Task> = {}
  let moved = false
  if (input.parent_id !== undefined && (input.parent_id || null) !== formerParentId) {
    const move = planTaskMove(tasks, taskId, input.parent_id || null)
    if (!move) {
      throw new ApiError(400, 'Task cannot move there: one subtask level only, and the parent must be a root task')
    }
    Object.assign(patch, move)
    moved = true
  }
  if (input.name !== undefined) patch.name = input.name
  if (input.display_id !== undefined) patch.display_id = input.display_id
  if (Object.keys(patch).length === 0) return taskView(task)

  const updated = await pb.collection('tasks').update<Task>(taskId, patch)
  const next = tasks.map(t => (t.id === taskId ? updated : t))

  // Renaming a parent's id re-prefixes its subtasks ("2" -> "5" => "5.1", …)
  if (!updated.parent_id && patch.display_id !== undefined) {
    await renumberSubtasks(pb, next, updated)
  }
  // Close the gap in the group the task left
  if (moved && formerParentId) {
    const formerParent = next.find(t => t.id === formerParentId)
    if (formerParent) await renumberSubtasks(pb, next, formerParent)
  }
  return taskView(updated)
}

export async function deleteTask({ pb }: PlanvasContext, taskId: string) {
  const task = await pb.collection('tasks').getOne<Task>(taskId)
  // Subtasks, resources and allocations go with it (cascade delete)
  await pb.collection('tasks').delete(taskId)
  if (task.parent_id) {
    const tasks = await loadTasks(pb, task.project_id)
    const parent = tasks.find(t => t.id === task.parent_id)
    if (parent) await renumberSubtasks(pb, tasks, parent)
  }
  return { deleted: true }
}

// ==================== Resources ====================

export async function createResource(ctx: PlanvasContext, taskId: string, input: CreateResourceInput) {
  const { pb } = ctx
  const task = await pb.collection('tasks').getOne<Task>(taskId)
  const resources = await loadResources(pb, task.project_id)
  const groupColor = colorForResourceName(resources, input.name)

  const resource = await pb.collection('resources').create<Resource>({
    task_id: taskId,
    name: input.name,
    sort_order: resources.filter(r => r.task_id === taskId).length + 1,
    ...(groupColor && { color_hex: groupColor }),
  })

  if (input.color_hex && input.color_hex !== groupColor) {
    await setResourceColor(ctx, resource.id, { color_hex: input.color_hex, recolor_existing: false })
    return resourceView({ ...resource, color_hex: input.color_hex })
  }
  return resourceView(resource)
}

export async function updateResource({ pb }: PlanvasContext, resourceId: string, input: UpdateResourceInput) {
  const resource = await pb.collection('resources').getOne<Resource>(resourceId)
  const patch: Partial<Resource> = { ...input }

  // Renamed into an existing colored group: adopt the group's color
  if (input.name !== undefined && input.name !== resource.name) {
    const task = await pb.collection('tasks').getOne<Task>(resource.task_id)
    const groupColor = colorForResourceName(await loadResources(pb, task.project_id), input.name, resourceId)
    if (groupColor && groupColor !== resource.color_hex) patch.color_hex = groupColor
  }

  const updated = await pb.collection('resources').update<Resource>(resourceId, patch)
  return resourceView(updated)
}

/** The color belongs to the name: every resource with that name in the project gets it. */
export async function setResourceColor({ pb }: PlanvasContext, resourceId: string, input: ResourceColorInput) {
  const { resource, project } = await resourceContext(pb, resourceId)
  const group = (await loadResources(pb, project.id)).filter(r => r.name === resource.name)
  const nextColor = input.color_hex ?? ''

  await inBatches(
    group.filter(r => (r.color_hex ?? '') !== nextColor),
    r => pb.collection('resources').update(r.id, { color_hex: nextColor })
  )

  let recolored = 0
  if (input.recolor_existing && input.color_hex) {
    const color = input.color_hex
    const groupIds = new Set(group.map(r => r.id))
    const toRecolor = (await loadAllocations(pb, project.id)).filter(
      a => groupIds.has(a.resource_id) && a.color_hex !== color
    )
    await inBatches(toRecolor, a =>
      pb.collection('allocations').update(a.id, { color_hex: color }, { fields: ALLOCATION_FIELDS })
    )
    recolored = toRecolor.length
  }

  return {
    name: resource.name,
    color_hex: input.color_hex,
    resource_ids: group.map(r => r.id),
    recolored_allocations: recolored,
  }
}

export async function deleteResource({ pb }: PlanvasContext, resourceId: string) {
  await pb.collection('resources').delete(resourceId)
  return { deleted: true }
}

// ==================== Allocations ====================

/** Slot keys the grid uses for these dates: day "yyyy-MM-dd", week = its Monday, month "yyyy-MM", year "yyyy". */
function selectedSlotKeys(project: Project, input: { dates?: string[]; from?: string; to?: string }): string[] {
  const resolution = project.resolution
  let keys: string[]
  if (input.dates?.length) {
    keys = input.dates.map(d => dateToSlotKey(parseISO(d), resolution))
  } else if (input.from && input.to) {
    if (input.from > input.to) throw new ApiError(400, 'from must not be after to')
    keys = buildSlotKeys(generateTimeSlots(input.from, input.to, resolution), resolution)
  } else {
    throw new ApiError(400, 'Pass either dates or both from and to')
  }
  const unique = [...new Set(keys)]
  if (unique.length > MAX_SLOTS_PER_CALL) {
    throw new ApiError(400, `At most ${MAX_SLOTS_PER_CALL} slots per call`)
  }
  return unique
}

export async function setAllocations(ctx: PlanvasContext, resourceId: string, input: SetAllocationsInput) {
  const { pb, user } = ctx
  const { resource, project } = await resourceContext(pb, resourceId)
  const slots = selectedSlotKeys(project, input)
  const color = input.color_hex || resource.color_hex || user.preferences?.brushBaseColor || DEFAULT_BASE_COLOR
  const existing = new Map((await loadResourceAllocations(pb, resourceId)).map(a => [a.date, a]))

  let created = 0
  let updated = 0
  await inBatches(slots, async date => {
    const current = existing.get(date)
    if (!current) {
      await pb.collection('allocations').create(
        { resource_id: resourceId, date, percentage: input.percentage, color_hex: color },
        { fields: ALLOCATION_FIELDS }
      )
      created++
    } else if (current.percentage !== input.percentage || current.color_hex !== color) {
      await pb.collection('allocations').update(
        current.id,
        { percentage: input.percentage, color_hex: color },
        { fields: ALLOCATION_FIELDS }
      )
      updated++
    }
  })

  return {
    resource_id: resourceId,
    resolution: project.resolution,
    slots,
    percentage: input.percentage,
    color_hex: color,
    created,
    updated,
    unchanged: slots.length - created - updated,
  }
}

export async function clearAllocations({ pb }: PlanvasContext, resourceId: string, input: ClearAllocationsInput) {
  const { project } = await resourceContext(pb, resourceId)
  const existing = await loadResourceAllocations(pb, resourceId)
  const resolution = project.resolution

  let targets: Allocation[]
  if (input.all) {
    targets = existing
  } else if (input.dates?.length) {
    const keys = new Set(selectedSlotKeys(project, { dates: input.dates }))
    targets = existing.filter(a => keys.has(a.date))
  } else if (input.from && input.to) {
    // Keys of one resolution sort chronologically as strings
    const fromKey = dateToSlotKey(parseISO(input.from), resolution)
    const toKey = dateToSlotKey(parseISO(input.to), resolution)
    targets = existing.filter(a => a.date >= fromKey && a.date <= toKey)
  } else {
    throw new ApiError(400, 'Pass dates, both from and to, or all: true')
  }

  await inBatches(targets, a => pb.collection('allocations').delete(a.id))
  return { resource_id: resourceId, deleted: targets.length, slots: targets.map(a => a.date) }
}

/** Load per resource name and slot - the same roll-up as the grid's resource summary. */
export async function getUtilization(ctx: PlanvasContext, projectId: string, query: UtilizationQuery) {
  const data = await getProjectData(ctx, projectId)
  const resolution = data.project.resolution
  const fromKey = query.from ? dateToSlotKey(parseISO(query.from), resolution) : null
  const toKey = query.to ? dateToSlotKey(parseISO(query.to), resolution) : null

  const nameById = new Map(data.resources.map(r => [r.id, r.name]))
  const load = new Map<string, Map<string, number>>()
  for (const a of data.allocations) {
    const name = nameById.get(a.resource_id)
    if (name === undefined) continue
    if ((fromKey && a.date < fromKey) || (toKey && a.date > toKey)) continue
    const slots = load.get(name) ?? new Map<string, number>()
    slots.set(a.date, (slots.get(a.date) ?? 0) + a.percentage)
    load.set(name, slots)
  }

  const resources = [...load.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, slots]) => {
      const entries = [...slots.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([slot, percentage]) => ({ slot, percentage: round(percentage) }))
      return {
        name,
        peak: entries.reduce((max, e) => Math.max(max, e.percentage), 0),
        overallocated: entries.filter(e => e.percentage > 100).map(e => e.slot),
        slots: entries,
      }
    })

  return { project_id: projectId, resolution, from: fromKey, to: toKey, resources }
}

// ==================== Custom columns ====================

export async function createColumn({ pb }: PlanvasContext, projectId: string, input: CreateColumnInput) {
  const columns = await loadColumns(pb, projectId)
  const column = await pb.collection('custom_columns').create<CustomColumn>({
    project_id: projectId,
    name: input.name,
    sort_order: columns.length,
    // 0 = automatic (content-based) width until someone resizes the column
    width: 0,
  })
  return columnView(column)
}

export async function updateColumn({ pb }: PlanvasContext, columnId: string, input: UpdateColumnInput) {
  const column = await pb.collection('custom_columns').update<CustomColumn>(columnId, input)
  return columnView(column)
}

export async function deleteColumn({ pb }: PlanvasContext, columnId: string) {
  // custom_values are cascade-deleted via the relation
  await pb.collection('custom_columns').delete(columnId)
  return { deleted: true }
}

export async function setCustomValue({ pb }: PlanvasContext, columnId: string, input: SetCustomValueInput) {
  const column = await pb.collection('custom_columns').getOne<CustomColumn>(columnId)

  const rowProjectId =
    input.row_type === 'task'
      ? (await pb.collection('tasks').getOne<Task>(input.row_id)).project_id
      : (await resourceContext(pb, input.row_id)).project.id
  if (rowProjectId !== column.project_id) {
    throw new ApiError(400, 'The row does not belong to the column’s project')
  }

  const existing = await pb
    .collection('custom_values')
    .getFirstListItem<CustomValue>(
      pb.filter('column_id = {:columnId} && row_type = {:rowType} && row_id = {:rowId}', {
        columnId,
        rowType: input.row_type,
        rowId: input.row_id,
      })
    )
    .catch(() => null)

  const result = { column_id: columnId, row_type: input.row_type, row_id: input.row_id, value: input.value }
  if (input.value.trim() === '') {
    if (existing) await pb.collection('custom_values').delete(existing.id)
    return { ...result, value: '' }
  }
  if (existing) {
    await pb.collection('custom_values').update(existing.id, { value: input.value })
  } else {
    await pb.collection('custom_values').create({ ...result })
  }
  return result
}

// ==================== Sharing ====================

export async function setShareLink({ pb }: PlanvasContext, projectId: string, action: ShareLinkAction) {
  const project = await pb.collection('projects').getOne<Project>(projectId)
  let patch: Partial<Project>
  if (action === 'disable') {
    // Keep the token so re-enabling restores the same URL
    patch = { share_enabled: false }
  } else {
    const keep = action === 'enable' && project.share_token && SHARE_TOKEN_RE.test(project.share_token)
    patch = { share_enabled: true, share_token: keep ? project.share_token : generateShareToken() }
  }
  const updated = await pb.collection('projects').update<Project>(projectId, patch)
  const view = projectView(updated)
  return { project_id: projectId, share_enabled: view.share_enabled, share_path: view.share_path }
}

function memberView(permission: ProjectPermission) {
  const user = permission.expand?.user_id
  return {
    user_id: permission.user_id,
    name: user?.name ?? null,
    email: user?.email ?? null,
    permission: permission.permission_level,
  }
}

function findGrant(pb: PocketBase, projectId: string, userId: string) {
  return pb
    .collection('project_permissions')
    .getFirstListItem<ProjectPermission>(
      pb.filter('user_id = {:userId} && project_id = {:projectId}', { userId, projectId }),
      { expand: 'user_id' }
    )
    .catch(() => null)
}

export async function listMembers({ pb }: PlanvasContext, projectId: string) {
  const project = await pb.collection('projects').getOne<Project>(projectId)
  const grants = await pb.collection('project_permissions').getFullList<ProjectPermission>({
    filter: byProject(pb, 'project_id', projectId),
    expand: 'user_id',
  })
  return { project_id: projectId, owner_id: project.user_id, members: grants.map(memberView) }
}

export async function setMember({ pb }: PlanvasContext, projectId: string, input: SetMemberInput) {
  const userId = await resolveUserId(pb, input)
  const project = await pb.collection('projects').getOne<Project>(projectId)
  if (project.user_id === userId) throw new ApiError(400, 'The owner already has full access')

  const existing = await findGrant(pb, projectId, userId)
  if (existing) {
    await pb.collection('project_permissions').update(existing.id, { permission_level: input.permission })
  } else {
    await pb.collection('project_permissions').create({
      user_id: userId,
      project_id: projectId,
      permission_level: input.permission,
    })
  }
  const grant = await findGrant(pb, projectId, userId)
  return grant ? memberView(grant) : { user_id: userId, name: null, email: null, permission: input.permission }
}

export async function removeMember({ pb }: PlanvasContext, projectId: string, userId: string) {
  const grant = await findGrant(pb, projectId, userId)
  if (!grant) throw new ApiError(404, 'This user has no access to the project')
  await pb.collection('project_permissions').delete(grant.id)
  return { deleted: true }
}

/** Hands a project to another user (admins or the current owner). */
export async function setProjectOwner({ pb }: PlanvasContext, projectId: string, input: ProjectOwnerInput) {
  const userId = await resolveUserId(pb, input)
  const owner = await pb.collection('users').getOne<User>(userId).catch(() => null)
  if (!owner) throw new ApiError(404, 'No user with this id')

  const project = await pb.collection('projects').getOne<Project>(projectId)
  if (project.user_id !== userId) {
    // The new owner no longer needs a separate grant; removed first, while the
    // caller still controls the project
    const grant = await findGrant(pb, projectId, userId)
    if (grant) await pb.collection('project_permissions').delete(grant.id)
    await pb.collection('projects').update(projectId, { user_id: userId })
  }
  return { project_id: projectId, owner_id: userId, owner_name: owner.name || owner.email }
}

// ==================== Export ====================

export async function exportCsv(ctx: PlanvasContext, projectId: string, lang: Language = 'en') {
  const data = await getProjectData(ctx, projectId)
  const label = (key: string) => t('share', key, lang)
  const content = buildProjectCsv(data, {
    labels: {
      taskId: label('csvTaskId'),
      task: label('csvTask'),
      parentTaskId: label('csvParentTaskId'),
      resource: label('csvResource'),
      slot: label('csvSlot'),
      date: label('csvDate'),
      percentage: label('csvPercentage'),
      color: label('csvColor'),
      taskSuffix: label('csvTaskSuffix'),
      resourceSuffix: label('csvResourceSuffix'),
      weekPrefix: lang === 'de' ? 'KW' : 'W',
    },
    decimalSeparator: lang === 'de' ? ',' : '.',
  })
  return { file_name: csvFileName(data.project.name), content }
}
