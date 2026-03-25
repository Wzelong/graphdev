import { createNotification } from "./mutations"
import { getUserSettings } from "@/features/settings/queries"
import type { TaskInfo } from "@/features/tasks/types"
import { isOverdue, isDueSoon } from "@/features/tasks/due-date"

export async function notifyTaskDueReminder(params: {
  workspaceId: string
  projectId: string
  task: TaskInfo
  actorUserId: string
}) {
  const { task } = params
  if (!task.assigneeUserId || !task.dueDate) return
  if (task.status === "done") return

  const settings = await getUserSettings(task.assigneeUserId)
  if (!settings.notifyOnTaskDueReminder) return

  let reminderType: string | null = null
  if (isOverdue(task)) reminderType = "overdue"
  else if (isDueSoon(task)) reminderType = "due_soon"
  if (!reminderType) return

  try {
    await createNotification({
      workspaceId: params.workspaceId,
      recipientUserId: task.assigneeUserId,
      actorUserId: params.actorUserId,
      type: "task_due_reminder",
      projectId: params.projectId,
      taskId: task.id,
      payload: {
        taskTitle: task.title,
        reminderType,
        dueDate: task.dueDate.toISOString(),
      },
    })
  } catch (error) {
    console.error("Failed to create due reminder:", error)
  }
}
