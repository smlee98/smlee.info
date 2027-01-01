import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react"
import { Check, Copy } from "lucide-react"
import { useTheme } from "next-themes"

import { colorStyle, getPalette, type Theme } from "../color-tokens"
import { ToggleGroup, ToggleGroupItem } from "../controls"
import { curves } from "../state"
import styles from "./color.module.css"

const contrastQuery = "(prefers-contrast: more)"
function subscribeContrast(notify: () => void) {
  const media = matchMedia(contrastQuery)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

// Theme changes are delivered by useTheme. The server snapshot matches the initial HTML.
function subscribeTheme() {
  return () => {}
}

export function useContrastPreference() {
  return useSyncExternalStore(
    subscribeContrast,
    () => matchMedia(contrastQuery).matches,
    () => false
  )
}

export function useAppearance() {
  const { resolvedTheme } = useTheme()
  const [appearance, setAppearance] = useState<Theme>()
  const contrast = useContrastPreference()
  const siteTheme = useSyncExternalStore(
    subscribeTheme,
    () => resolvedTheme,
    () => undefined
  )
  const theme = appearance ?? (siteTheme === "dark" ? "dark" : "light")
  const palette = getPalette(theme, contrast)

  const style = {
    ...colorStyle(palette),
    "--sample-ink": palette.primary,
    "--sample-fg": palette["on-primary"],
    "--switch-curve": curves["3"],
    "--scale": 0.96,
  } as CSSProperties

  const tools = (
    <div className={styles.tools}>
      <ToggleGroup
        type="single"
        value={theme}
        data-kind="view"
        aria-label="예시 화면 밝기"
        onValueChange={(value) => {
          if (value === "dark" || value === "light") setAppearance(value)
        }}
      >
        <ToggleGroupItem value="light">밝은 화면</ToggleGroupItem>
        <ToggleGroupItem value="dark">어두운 화면</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
  return { tools, theme, contrast, palette, style }
}

type CopyKind = "name" | "base" | "value"

export function useCopy() {
  const [result, setResult] = useState<{
    role: string
    kind: CopyKind
    value: string
    copied: boolean
  }>()
  const request = useRef(0)
  useEffect(() => {
    if (!result?.copied) return
    const timer = window.setTimeout(() => setResult(undefined), 1800)
    return () => window.clearTimeout(timer)
  }, [result])

  async function copy(
    role: string,
    kind: CopyKind,
    value: string,
    button: HTMLButtonElement
  ) {
    const current = ++request.current
    try {
      await navigator.clipboard.writeText(value)
      if (current === request.current)
        setResult({ role, kind, value, copied: true })
    } catch {
      if (current !== request.current || !button.isConnected) return
      const target = button.querySelector("code")
      if (target) window.getSelection()?.selectAllChildren(target)
      setResult({ role, kind, value, copied: false })
    }
  }

  function copyButton(
    role: string,
    label: string,
    kind: CopyKind,
    value: string
  ) {
    const copied =
      result?.role === role &&
      result.kind === kind &&
      result.value === value &&
      result.copied
    return (
      <button
        type="button"
        title={label}
        aria-label={label}
        onClick={(event) => copy(role, kind, value, event.currentTarget)}
      >
        <code>{value}</code>
        {copied ? (
          <Check aria-hidden size={16} />
        ) : (
          <Copy aria-hidden size={16} />
        )}
      </button>
    )
  }

  return { copyButton, result }
}
