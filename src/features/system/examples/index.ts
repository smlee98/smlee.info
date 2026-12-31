import { lazy, type ComponentType } from "react"

export const examples: Record<string, ComponentType> = {
  tabs: lazy(() => import("./tabs")),
  switch: lazy(() => import("./switch")),
  "color-picker": lazy(() => import("./color-picker")),
}
