import type { TaskInfo } from "./types"

export function isOverdue(task: TaskInfo): boolean {
  if (!task.dueDate) return false
  return new Date(task.dueDate) < new Date()
}

export function isDueSoon(task: TaskInfo, hoursThreshold = 24): boolean {
  if (!task.dueDate) return false
  const due = new Date(task.dueDate).getTime()
  const now = Date.now()
  return due > now && due - now < hoursThreshold * 60 * 60 * 1000
}
