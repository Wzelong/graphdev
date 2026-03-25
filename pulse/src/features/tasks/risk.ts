import type { TaskInfo } from "./types"
import { isOverdue, isDueSoon } from "./due-date"

export type TaskRiskLevel = "none" | "due_soon" | "overdue"

export function getTaskRiskLevel(task: TaskInfo): TaskRiskLevel {
  if (task.status === "done") return "none"
  if (isOverdue(task)) return "overdue"
  if (isDueSoon(task)) return "due_soon"
  return "none"
}
