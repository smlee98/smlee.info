import { useSyncExternalStore } from "react"

// Also notify subscribers in this document: storage events only fire in other tabs.
const listeners = new Set<() => void>()
function notify() {
  listeners.forEach((listener) => listener())
}
function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", notify)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener("storage", notify)
  }
}
const fallback = new Map<string, string>()
export function readPreference(key: string) {
  try {
    return fallback.get(key) ?? localStorage.getItem(key) ?? ""
  } catch {
    return fallback.get(key) ?? ""
  }
}
export function savePreference(key: string, value: string) {
  if (readPreference(key) === value) return
  try {
    localStorage.setItem(key, value)
    fallback.delete(key)
  } catch {
    fallback.set(key, value)
  }
  notify()
}
export function usePreference(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => readPreference(key),
    () => ""
  )
}
