# Demo PR Report: Task Due Reminders

## Branch

`feature/task-due-reminders` on the pulse repo (4 commits, 23 files, unmerged)

## What Was Built

Introduces time awareness across 4 feature domains in the pulse codebase.

### Commit 1: `feat(tasks): add due date field and risk classification`

New files:
- `src/features/tasks/due-date.ts` -- `isOverdue()`, `isDueSoon()` helpers
- `src/features/tasks/risk.ts` -- `getTaskRiskLevel()` returns `none | due_soon | overdue`

Modified (9 files):
- DB schema: added `dueDate` column to tasks table
- Types: added `dueDate: Date | null` to `TaskInfo`
- Zod schemas: added `dueDate` to create/update validation
- Mutations: `createTask` and `updateTask` accept `dueDate`
- Queries: `getTasksByProject` and `getTaskById` return `dueDate`
- TaskFormDialog: date picker input field
- TaskCard: risk badge (red "Overdue" / yellow "Due soon")
- Task API routes: POST and PATCH accept `dueDate`

### Commit 2: `feat(notifications): add due reminder notification rules`

New files:
- `src/features/notifications/reminder-rules.ts` -- `notifyTaskDueReminder()` checks user settings, evaluates risk level, creates notification

Modified (1 file):
- `NotificationType` union: added `"task_due_reminder"`

Cross-feature imports: `tasks/due-date`, `settings/queries`

### Commit 3: `feat(dashboard): add at-risk task summary widget`

New files:
- `src/features/dashboard/components/risk-summary.tsx` -- displays overdue/due-soon counts

Modified (3 files):
- Dashboard types: added `dueDate` to `MyOpenTask`, new `AtRiskSummary` interface
- Dashboard queries: `getMyOpenTasks` returns `dueDate`, new `getAtRiskSummary` query
- Dashboard page: renders `RiskSummary` component

### Commit 4: `feat(settings): add reminder notification preference`

Modified (6 files):
- DB schema: new `notifyOnTaskDueReminder` boolean column
- Settings types, queries, validation schema, mutations: all extended
- Notifications UI: new toggle for due date reminders

## File Summary

| File | Action | Commit | Domain |
|------|--------|--------|--------|
| `features/tasks/due-date.ts` | NEW | 1 | tasks |
| `features/tasks/risk.ts` | NEW | 1 | tasks |
| `db/schema/tasks.ts` | MOD | 1 | tasks |
| `features/tasks/types.ts` | MOD | 1 | tasks |
| `features/tasks/schema.ts` | MOD | 1 | tasks |
| `features/tasks/mutations.ts` | MOD | 1 | tasks |
| `features/tasks/queries.ts` | MOD | 1 | tasks |
| `features/tasks/components/task-form-dialog.tsx` | MOD | 1 | tasks |
| `features/tasks/components/task-card.tsx` | MOD | 1 | tasks |
| `app/api/.../tasks/route.ts` | MOD | 1 | tasks |
| `app/api/.../tasks/[taskId]/route.ts` | MOD | 1 | tasks |
| `features/notifications/reminder-rules.ts` | NEW | 2 | notifications |
| `features/notifications/types.ts` | MOD | 2 | notifications |
| `features/dashboard/components/risk-summary.tsx` | NEW | 3 | dashboard |
| `features/dashboard/types.ts` | MOD | 3 | dashboard |
| `features/dashboard/queries.ts` | MOD | 3 | dashboard |
| `app/(app)/[workspace]/dashboard/page.tsx` | MOD | 3 | dashboard |
| `db/schema/user-settings.ts` | MOD | 4 | settings |
| `features/settings/types.ts` | MOD | 4 | settings |
| `features/settings/queries.ts` | MOD | 4 | settings |
| `features/settings/schema.ts` | MOD | 4 | settings |
| `features/settings/mutations.ts` | MOD | 4 | settings |
| `app/(app)/[workspace]/account/notifications-section.tsx` | MOD | 4 | settings |

## Expected Agent Impact Analysis

### Directly Changed Units (~20)

- `isOverdue`, `isDueSoon`, `getTaskRiskLevel` (new functions)
- `notifyTaskDueReminder` (new function)
- `RiskSummary` (new component), `getAtRiskSummary` (new query)
- `createTask`, `updateTask` (modified mutations)
- `TaskFormDialog`, `TaskCard` (modified components)
- `getTasksByProject`, `getTaskById` (modified queries)
- `upsertNotificationPreferences`, `getUserSettings` (modified)
- `NotificationsSection` (modified component)
- Both task API route handlers (modified)

### Ripple-Impacted Units (via graph edges)

| Unit | Edge Type | Distance |
|------|-----------|----------|
| TaskBoard | renders TaskCard | 1 |
| TaskColumn | renders TaskCard | 1 |
| ProjectDetailPage | renders TaskBoard | 2 |
| MyTasksList | uses MyOpenTask type | 1 |
| notifyTaskAssigned | same module neighbor | 1 |
| notifyTaskCommented | same module neighbor | 1 |
| notifyTaskStatusChanged | same module neighbor | 1 |
| logEvent | called alongside notifications in API routes | 1 |

### Cluster Impact

| Cluster | Score | Changed | Ripple |
|---------|-------|---------|--------|
| tasks | high (~0.7) | 8 | 3 |
| dashboard | medium (~0.5) | 3 | 1 |
| notifications | medium (~0.4) | 2 | 3 |
| settings | low (~0.3) | 3 | 0 |

Risk level: HIGH (4 clusters hit, cross-domain change)

### Suggested Labels

`high-risk`, `subsystem:tasks`, `subsystem:notifications`, `subsystem:dashboard`, `subsystem:settings`

## What the Agent Should Suggest as Improvements

1. **Activity logging gap**: `reminder-rules.ts` creates notifications but never calls `logEvent()`. Every other notification trigger in the codebase is paired with activity logging. Agent should suggest adding a `task_due_reminder_sent` event type.

2. **No trigger wiring**: `notifyTaskDueReminder` is defined but never called from any API route or scheduled job. The function exists but has no execution path. Agent should flag this as dead code or suggest wiring it into the task update flow.

3. **MyTasksList display gap**: Dashboard query now returns `dueDate` but `my-tasks-list.tsx` does not render it. The component shows priority and status but not urgency. Agent should suggest adding a due date or risk indicator.

4. **Search not updated**: `search/queries.ts` searches tasks by title/description but cannot filter by due date or risk level. Agent could suggest extending search to support time-based filtering.

5. **Task move route**: `tasks/[taskId]/move/route.ts` handles status changes but does not consider that moving a task to "done" should suppress pending due reminders.
