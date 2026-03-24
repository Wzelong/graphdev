"use client"

import { useEffect, useRef, useState, useMemo } from "react"
import { useChatStore, type Message } from "@/store/chat-store"
import { parseContentBlocks } from "@/lib/parse-flow-blocks"
import { cn } from "@/lib/utils"
import { ChatInput } from "./chat-input"
import { ChatMessage } from "./chat-message"

const REVEAL_STAGGER_MS = 80

interface ChatPanelProps {
  repoId: string
}

function createId() {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function ChatPanel({ repoId }: ChatPanelProps) {
  const chat = useChatStore((s) => s.chats[repoId])
  const addMessage = useChatStore((s) => s.addMessage)
  const setActiveFlow = useChatStore((s) => s.setActiveFlow)
  const scrollRef = useRef<HTMLDivElement>(null)
  const isNearBottomRef = useRef(true)
  const [welcomeLoaded, setWelcomeLoaded] = useState(false)
  const [animate, setAnimate] = useState(true)

  useEffect(() => {
    if (chat || welcomeLoaded) return
    setWelcomeLoaded(true)
    fetch(`/api/repos`)
      .then((r) => (r.ok ? r.json() : []))
      .then((repos: { id: string; welcome_message?: string | null }[]) => {
        const repo = repos.find((r) => r.id === repoId)
        if (repo?.welcome_message) {
          const blocks = parseContentBlocks(repo.welcome_message)
          const welcomeMsg: Message = {
            id: createId(),
            role: "assistant",
            blocks,
            rawContent: repo.welcome_message,
            reasoningSteps: [],
            timestamp: Date.now(),
          }
          addMessage(repoId, welcomeMsg)
          setAnimate(true)
          setTimeout(() => setAnimate(false), 1000)
        }
      })
      .catch(() => {})
  }, [repoId, chat, welcomeLoaded, addMessage])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => {
      isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  const lastMsg = chat?.messages[chat.messages.length - 1]
  const lastMsgContent = lastMsg?.rawContent
  useEffect(() => {
    if (!isNearBottomRef.current) return
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [chat?.messages.length, lastMsgContent, chat?.isStreaming])

  const lastAssistantActions = useMemo(() => {
    if (!chat?.messages.length) return []
    const lastAssistant = [...chat.messages].reverse().find((m) => m.role === "assistant")
    if (!lastAssistant) return []
    const actionBlock = lastAssistant.blocks.find((b) => b.type === "actions")
    return actionBlock?.type === "actions" ? actionBlock.actions : []
  }, [chat?.messages])

  const handleSend = (text: string) => {
    setAnimate(false)
    const userMsg: Message = {
      id: createId(),
      role: "user",
      blocks: [{ type: "text", text }],
      rawContent: text,
      reasoningSteps: [],
      timestamp: Date.now(),
    }
    addMessage(repoId, userMsg)

    const assistantMsg: Message = {
      id: createId(),
      role: "assistant",
      blocks: [{ type: "text", text: "Chat backend not connected yet." }],
      rawContent: "Chat backend not connected yet.",
      reasoningSteps: [],
      timestamp: Date.now(),
    }
    setTimeout(() => addMessage(repoId, assistantMsg), 500)
  }

  const handleFlowClick = (flowId: string) => {
    setActiveFlow(repoId, flowId || null)
  }

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2.5">
        <div className="space-y-2">
          {!chat || chat.messages.length === 0 ? (
            <div />
          ) : (
            chat.messages.map((msg, i) => (
              <div
                key={msg.id}
                className={cn(i === 0 && animate && "animate-fade-in")}
                style={i === 0 && animate ? { animationDelay: "0ms" } : undefined}
              >
                <ChatMessage
                  message={msg}
                  activeFlowId={chat.activeFlowId}
                  onFlowClick={handleFlowClick}
                  isStreaming={chat.isStreaming && msg.id === chat.messages[chat.messages.length - 1]?.id}
                />
              </div>
            ))
          )}
        </div>

        {!chat?.isStreaming && lastAssistantActions.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {lastAssistantActions.map((action, i) => (
              <div
                key={action}
                className={cn(animate && "animate-fade-in")}
                style={animate ? { animationDelay: `${(i + 1) * REVEAL_STAGGER_MS}ms` } : undefined}
              >
                <button
                  type="button"
                  onClick={() => handleSend(action)}
                  className="cursor-pointer rounded-full border px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {action}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-2 pt-0">
        <ChatInput onSend={handleSend} isLoading={chat?.isStreaming} />
      </div>
    </div>
  )
}
