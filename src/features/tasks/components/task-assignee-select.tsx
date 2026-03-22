"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { WorkspaceMemberInfo } from "@/features/workspace/types"

interface TaskAssigneeSelectProps {
  members: WorkspaceMemberInfo[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
}

export function TaskAssigneeSelect({
  members,
  value,
  onValueChange,
  disabled,
}: TaskAssigneeSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Unassigned" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__unassigned">Unassigned</SelectItem>
        {members.map((m) => (
          <SelectItem key={m.userId} value={m.userId}>
            <span className="inline-flex items-center gap-2">
              <Avatar className="h-4 w-4">
                <AvatarFallback className="text-[8px]">
                  {m.username[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {m.username}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
