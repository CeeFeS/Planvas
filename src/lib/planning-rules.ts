import type { Resource, Task } from './types'
import { generateNextDisplayId, generateNextSubtaskDisplayId } from './utils'

/**
 * Planning rules shared by the client store and the server API, so a task or
 * resource created through either path ends up with the same ids, order and color.
 */

/**
 * Next free sort order within a sibling group. Using max+1 (instead of count+1)
 * keeps ordering stable in projects where earlier siblings were deleted.
 */
export function nextSortOrder(siblings: Task[]): number {
  if (siblings.length === 0) return 1
  return Math.max(...siblings.map(s => s.sort_order ?? 0)) + 1
}

/**
 * Resources with the same name are the same person/thing across tasks, so they
 * share one color. Returns the color of that group (ignoring `excludeId`).
 */
export function colorForResourceName(resources: Resource[], name: string, excludeId?: string): string | undefined {
  return resources.find(r => r.id !== excludeId && r.name === name && r.color_hex)?.color_hex
}

/** Display id for a new task: next root number, or "<parent>.<n>" for a subtask. */
export function nextTaskDisplayId(tasks: Task[], parent?: Task | null): string {
  if (parent) {
    return generateNextSubtaskDisplayId(
      parent.display_id,
      tasks.filter(t => t.parent_id === parent.id).map(t => t.display_id)
    )
  }
  return generateNextDisplayId(tasks.filter(t => !t.parent_id).map(t => t.display_id))
}

/** Display ids the subtasks of `parent` should have ("5.1", "5.2", …) by sort order. */
export function subtaskRenumbering(tasks: Task[], parent: Task): Array<{ id: string; display_id: string }> {
  return tasks
    .filter(t => t.parent_id === parent.id)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((child, index) => ({ id: child.id, display_id: `${parent.display_id}.${index + 1}` }))
    .filter(({ id, display_id }) => tasks.find(t => t.id === id)?.display_id !== display_id)
}

export interface TaskMove {
  parent_id: string
  sort_order: number
  display_id: string
}

/**
 * Where a task lands when it becomes a subtask of `newParentId` (or a root task
 * for `null`). Returns null when the move is not allowed: only one nesting level
 * exists, so a task with subtasks cannot be indented and a parent must be a root.
 */
export function planTaskMove(tasks: Task[], id: string, newParentId: string | null): TaskMove | null {
  const task = tasks.find(t => t.id === id)
  if (!task) return null

  const currentParentId = task.parent_id || null
  if (currentParentId === newParentId) return null

  if (newParentId && tasks.some(t => t.parent_id === id)) return null

  const newParent = newParentId ? tasks.find(t => t.id === newParentId) : null
  if (newParentId && (!newParent || newParent.parent_id)) return null

  const siblings = tasks.filter(
    t => t.id !== id && (newParentId ? t.parent_id === newParentId : !t.parent_id)
  )

  if (newParent) {
    return {
      parent_id: newParent.id,
      sort_order: nextSortOrder(siblings),
      display_id: generateNextSubtaskDisplayId(newParent.display_id, siblings.map(s => s.display_id)),
    }
  }

  // Outdent: land between the former parent and the next root task.
  // Halving the gap keeps repeated outdents from colliding on one value.
  let sortOrder: number
  const oldParent = currentParentId ? tasks.find(t => t.id === currentParentId) : null
  if (oldParent) {
    const parentOrder = oldParent.sort_order ?? 0
    const nextRootOrder = siblings
      .map(s => s.sort_order ?? 0)
      .filter(order => order > parentOrder)
      .sort((a, b) => a - b)[0]
    sortOrder = nextRootOrder !== undefined
      ? (parentOrder + nextRootOrder) / 2
      : parentOrder + 1
  } else {
    sortOrder = nextSortOrder(siblings)
  }

  return {
    parent_id: '',
    sort_order: sortOrder,
    display_id: generateNextDisplayId(siblings.map(s => s.display_id)),
  }
}
