"use client"

import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { cn } from "@/lib/utils"
import { FlowCard } from "./flow-card"
import type { Message } from "@/store/chat-store"

interface ChatMessageProps {
  message: Message
  activeFlowId: string | null
  onFlowClick: (flowId: string) => void
  isStreaming?: boolean
}

export function ChatMessage({
  message,
  activeFlowId,
  onFlowClick,
  isStreaming,
}: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={cn(
      "w-full",
      isUser ? "flex flex-col items-end" : "flex flex-col items-start",
    )}>
      <div className={cn(
        "max-w-[88%] rounded-2xl py-2 text-sm",
        isUser ? "bg-muted px-3.5" : "bg-background px-1",
      )}>
        {isUser ? (
          message.blocks[0]?.type === "text" ? message.blocks[0].text : ""
        ) : (
          <>
            {message.blocks.map((block, i) => {
              if (block.type === "text") {
                return (
                  <div key={i} className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {block.text}
                    </ReactMarkdown>
                  </div>
                )
              }
              if (block.type === "flow") {
                return (
                  <FlowCard
                    key={block.flow.id}
                    flow={block.flow}
                    isActive={activeFlowId === block.flow.id}
                    onClick={() => onFlowClick(
                      activeFlowId === block.flow.id ? "" : block.flow.id,
                    )}
                  />
                )
              }
              return null
            })}
            {isStreaming && message.blocks.length === 0 && (
              <span className="inline-block w-1.5 h-4 bg-foreground/60 animate-pulse rounded-sm" />
            )}
          </>
        )}
      </div>
    </div>
  )
}
