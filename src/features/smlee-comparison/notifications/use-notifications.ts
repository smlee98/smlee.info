"use client"

import { useEffect, useReducer } from "react"

import { saveDelay } from "../state"

export const channels = ["메일", "앱"] as const
export const topics = ["마감 알림", "댓글"] as const

type Channel = (typeof channels)[number]
type Topic = (typeof topics)[number]
type Settings = Record<Channel, Record<Topic, boolean>>
type Request = { settings: Settings; fail: boolean }
type State = {
  channel: Channel
  draft: Settings
  saved: Settings
  retryExample: boolean
  retryReady: boolean
  pending: Request | null
  status: "idle" | "saving" | "error" | "success"
}

const settings: Settings = {
  메일: { "마감 알림": false, 댓글: true },
  앱: { "마감 알림": true, 댓글: true },
}

export const initialNotifications: State = {
  channel: "메일",
  draft: settings,
  saved: settings,
  retryExample: false,
  retryReady: false,
  pending: null,
  status: "idle",
}

export function countChanges({ saved, draft }: State) {
  return channels.reduce(
    (count, channel) =>
      count +
      topics.filter((topic) => draft[channel][topic] !== saved[channel][topic])
        .length,
    0
  )
}

type Action =
  | { type: "channel"; value: string }
  | { type: "toggle"; topic: string; enabled: boolean }
  | { type: "retryExample"; value: boolean }
  | { type: "undo" | "save" }
  | { type: "finish"; request: Request }

export function reduceNotifications(state: State, action: Action): State {
  if (action.type === "finish") {
    if (action.request !== state.pending) return state
    const { fail, settings } = action.request
    return {
      ...state,
      pending: null,
      retryReady: fail,
      status: fail ? "error" : "success",
      saved: fail ? state.saved : settings,
    }
  }
  if (state.pending) return state
  switch (action.type) {
    case "channel": {
      const channel = channels.find((item) => item === action.value)
      return channel ? { ...state, channel } : state
    }
    case "toggle": {
      const topic = topics.find((item) => item === action.topic)
      const { channel, draft } = state
      if (!topic || draft[channel][topic] === action.enabled) return state
      return {
        ...state,
        status: "idle",
        draft: {
          ...draft,
          [channel]: { ...draft[channel], [topic]: action.enabled },
        },
      }
    }
    case "retryExample":
      if (state.retryExample === action.value) return state
      return { ...state, retryExample: action.value, retryReady: false }
    case "undo":
      return { ...state, draft: state.saved, status: "idle", retryReady: false }
    case "save":
      if (!countChanges(state)) return state
      return {
        ...state,
        status: "saving",
        pending: {
          settings: state.draft,
          fail: state.retryExample && !state.retryReady,
        },
      }
  }
}

export function useNotifications() {
  const [state, dispatch] = useReducer(
    reduceNotifications,
    initialNotifications
  )
  const { pending, channel, draft, saved, retryExample, status } = state
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(
      () => dispatch({ type: "finish", request: pending }),
      saveDelay
    )
    return () => window.clearTimeout(timer)
  }, [pending])

  return {
    channel,
    draft,
    saved,
    retryExample,
    status,
    changed: countChanges(state),
    busy: Boolean(pending),
    setChannel: (value: string) => dispatch({ type: "channel", value }),
    setRetryExample: (value: boolean) =>
      dispatch({ type: "retryExample", value }),
    toggle: (topic: string, enabled: boolean) =>
      dispatch({ type: "toggle", topic, enabled }),
    undo: () => dispatch({ type: "undo" }),
    save: () => dispatch({ type: "save" }),
  }
}
