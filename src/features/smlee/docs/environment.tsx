"use client"

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { ReduceMotion } from "@/features/smlee/primitives"

export type Options = {
  settings: "light" | "dark" | "system"
  accent: "blue" | "ocean" | "indigo"
  motion: "reduce" | "full"
}
const initial: Options = { settings: "system", accent: "blue", motion: "full" }
const key = "smlee.appearance"
const UI = createContext<{
  options: Options
  save: (next: Options) => void
  isDark: boolean
}>({ options: initial, save: () => {}, isDark: false })
export const useOptions = () => useContext(UI)
let local: string | null = null
function saved() {
  if (local !== null) return local
  try {
    return localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}
function subscribe(check: () => void) {
  const update = () => {
    local = null
    check()
  }
  window.addEventListener("storage", update)
  window.addEventListener("smlee-settings", check)
  return () => {
    window.removeEventListener("storage", update)
    window.removeEventListener("smlee-settings", check)
  }
}
function watch(check: () => void) {
  const observer = new MutationObserver(check)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}
export function preferences(
  query: Pick<URLSearchParams, "get">,
  record: string
): Options {
  let defaults: Partial<Options> = {}
  try {
    defaults = JSON.parse(record) || {}
  } catch {}
  const get = (k: keyof Options) => query.get(k) || defaults[k]
  const theme = get("settings"),
    accent = get("accent")
  return {
    settings: theme === "light" || theme === "dark" ? theme : "system",
    accent: accent === "indigo" || accent === "ocean" ? accent : "blue",
    motion: ["reduce", "off", "0"].includes(get("motion") ?? "")
      ? "reduce"
      : "full",
  }
}
export function Environment({
  params,
  children,
}: {
  params: Pick<URLSearchParams, "get">
  children: ReactNode
}) {
  const stored = useSyncExternalStore(subscribe, saved, () => "")
  const theme = useSyncExternalStore(
    watch,
    () =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => "system"
  )
  const options = preferences(params, stored)
  const isDark =
    options.settings === "dark" ||
    (options.settings === "system" && theme === "dark")
  function save(next: Options) {
    local = JSON.stringify(next)
    try {
      localStorage.setItem(key, local)
    } catch {}
    const url = new URL(location.href)
    for (const k of Object.keys(initial)) url.searchParams.delete(k)
    window.history.replaceState(null, "", url)
    window.dispatchEvent(new Event("smlee-settings"))
  }
  return (
    <UI.Provider value={{ options, save, isDark }}>
      <ReduceMotion.Provider value={options.motion === "reduce"}>
        <div
          data-smlee=""
          data-accent={options.accent}
          data-mode={isDark ? "dark" : "light"}
          data-motion={options.motion}
        >
          {children}
        </div>
      </ReduceMotion.Provider>
    </UI.Provider>
  )
}
