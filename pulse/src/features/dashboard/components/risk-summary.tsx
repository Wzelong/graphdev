"use client"

import { AlertTriangle, Clock } from "lucide-react"
import type { AtRiskSummary } from "../types"

interface RiskSummaryProps {
  summary: AtRiskSummary
}

export function RiskSummary({ summary }: RiskSummaryProps) {
  if (summary.overdueCount === 0 && summary.dueSoonCount === 0) return null

  return (
    <div className="flex gap-4">
      {summary.overdueCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <div>
            <p className="text-sm font-medium">{summary.overdueCount} overdue</p>
            <p className="text-xs text-muted-foreground">Tasks past due date</p>
          </div>
        </div>
      )}
      {summary.dueSoonCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 px-3 py-2">
          <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
          <div>
            <p className="text-sm font-medium">{summary.dueSoonCount} due soon</p>
            <p className="text-xs text-muted-foreground">Due within 24 hours</p>
          </div>
        </div>
      )}
    </div>
  )
}
