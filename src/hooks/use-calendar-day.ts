"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"

// Calendar values are civil dates. Only the "today" marker follows a clock.
export function useCalendarDay(timeZone?: string) {
  const read = useMemo(() => {
    const clock = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      second: "2-digit",
    })
    return () => {
      const { year, month, day, hour, minute, second } = Object.fromEntries(
        clock.formatToParts(new Date()).map(({ type, value }) => [type, value])
      )
      return {
        day: [year, month, day].join("-"),
        seconds: Number(hour) * 3600 + Number(minute) * 60 + Number(second),
      }
    }
  }, [timeZone])
  const subscribe = useCallback(
    (notify: () => void) => {
      let timer: number
      function sync() {
        window.clearTimeout(timer)
        // Recheck offset changes during DST and after restoring a sleeping tab.
        timer = window.setTimeout(
          sync,
          Math.min(3600, 86400 - read().seconds) * 1000
        )
        notify()
      }
      sync()
      document.addEventListener("visibilitychange", sync)
      window.addEventListener("pageshow", sync)
      return () => {
        window.clearTimeout(timer)
        document.removeEventListener("visibilitychange", sync)
        window.removeEventListener("pageshow", sync)
      }
    },
    [read]
  )
  return useSyncExternalStore(
    subscribe,
    () => read().day,
    () => undefined
  )
}
