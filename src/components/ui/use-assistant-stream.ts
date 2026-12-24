"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { WorkStatus } from "@/components/ui/agent-progress"

type AssistantAttachment = Pick<File, "name" | "size" | "type">
type AssistantRequest = {
  prompt: string
  model?: string
  attachments: readonly AssistantAttachment[]
  previousMessages?: readonly { speaker: "user" | "assistant"; text: string }[]
}
type AssistantToolEvent = {
  kind: "tool"
  id: string
  name: string
  status: WorkStatus
  summary?: string
}
type AssistantApprovalEvent = {
  kind: "approval"
  id: string
  title: string
  options: { id: string; label: string; description?: string }[]
}
type AssistantEvent =
  | { kind: "delta"; text: string }
  | { kind: "public-status"; text: string }
  | AssistantToolEvent
  | AssistantApprovalEvent
type AssistantAdapter = {
  /** Transport validates untrusted events before exposing them. Yield only authorized, user-visible data. */
  stream: (
    request: AssistantRequest,
    signal: AbortSignal
  ) => AsyncIterable<AssistantEvent>
  /** Optional explicit decision for this application-owned request. The service must authorize ID/choice. */
  decide?: (
    requestId: string,
    option: string | null,
    signal: AbortSignal
  ) => Promise<void>
}
type AssistantReply = {
  phase: "idle" | "streaming" | "complete" | "stopped" | "error"
  text: string
  status: string
  tools: AssistantToolEvent[]
  approval?: AssistantApprovalEvent
}

const initial: AssistantReply = {
  phase: "idle",
  text: "",
  status: "",
  tools: [],
}
function useAssistantStream(adapter: AssistantAdapter) {
  const [reply, setReply] = useState(initial)
  const active = useRef<AbortController | null>(null)
  const decisions = useRef(new Set<AbortController>())
  const last = useRef<AssistantRequest | null>(null)
  const approval = useRef<AssistantApprovalEvent | undefined>(undefined)

  useEffect(() => {
    const pending = decisions.current
    return () => {
      active.current?.abort()
      active.current = null
      approval.current = undefined
      for (const controller of pending) controller.abort()
      pending.clear()
    }
  }, [])

  const run = useCallback(
    async (request: AssistantRequest) => {
      if (active.current || !request.prompt.trim()) return
      const controller = new AbortController()
      active.current = controller
      last.current = request
      approval.current = undefined
      for (const pending of decisions.current) pending.abort()
      decisions.current.clear()
      setReply({ ...initial, phase: "streaming" })
      try {
        for await (const event of adapter.stream(request, controller.signal)) {
          if (active.current !== controller || controller.signal.aborted) break
          if (event.kind === "approval") approval.current = event
          setReply((previous) => {
            switch (event.kind) {
              case "delta":
                return { ...previous, text: previous.text + event.text }
              case "public-status":
                return { ...previous, status: event.text }
              case "approval":
                return { ...previous, approval: event }
              case "tool":
                return {
                  ...previous,
                  tools: [
                    ...previous.tools.filter((item) => item.id !== event.id),
                    event,
                  ],
                }
            }
          })
        }
        if (active.current === controller)
          setReply((previous) => ({
            ...previous,
            phase: "complete",
            status: "",
          }))
      } catch {
        if (active.current === controller) {
          approval.current = undefined
          setReply((previous) => ({
            ...previous,
            phase: "error",
            status: "",
            approval: undefined,
            tools: previous.tools.map((tool) =>
              tool.status === "running" ? { ...tool, status: "error" } : tool
            ),
          }))
        }
      } finally {
        if (active.current === controller) active.current = null
      }
    },
    [adapter]
  )

  const stop = useCallback(() => {
    const controller = active.current
    if (!controller) return
    active.current = null
    approval.current = undefined
    controller.abort()
    setReply((previous) => ({
      ...previous,
      phase: "stopped",
      status: "",
      approval: undefined,
      tools: previous.tools.map((tool) =>
        tool.status === "running" ? { ...tool, status: "stopped" } : tool
      ),
    }))
  }, [])

  const retry = useCallback(async () => {
    if (last.current) await run(last.current)
  }, [run])

  const decide = useCallback(
    async (id: string, option: string | null) => {
      const item = approval.current
      if (
        !adapter.decide ||
        active.current ||
        !item ||
        item.id !== id ||
        decisions.current.size ||
        (option !== null &&
          !item.options.some((candidate) => candidate.id === option))
      )
        throw new Error("Unavailable approval")
      const controller = new AbortController()
      decisions.current.add(controller)
      try {
        await adapter.decide(id, option, controller.signal)
        controller.signal.throwIfAborted()
        if (approval.current?.id === id) approval.current = undefined
      } finally {
        decisions.current.delete(controller)
      }
    },
    [adapter]
  )

  return { reply, run, stop, retry, decide }
}
export { useAssistantStream }
export type {
  AssistantAdapter,
  AssistantAttachment,
  AssistantEvent,
  AssistantRequest,
}
