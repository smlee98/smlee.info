"use client"

import { useId, useState } from "react"
import { Check, Laptop, Moon, RotateCcw, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { palette } from "@/components/ui/studio-palette"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Switch } from "@/components/sml/switch"

const themes = [
  { value: "light", label: "라이트", Icon: Sun },
  { value: "dark", label: "다크", Icon: Moon },
  { value: "system", label: "시스템", Icon: Laptop },
] as const
export type Appearance = {
  theme: (typeof themes)[number]["value"]
  color: string
  reducedMotion: boolean
}
const defaults: Appearance = {
  theme: "system",
  color: "#0084ff",
  reducedMotion: false,
}

export default function Example({
  initialValue = defaults,
  onChange,
}: {
  initialValue?: Appearance
  onChange?: (next: Appearance) => void
} = {}) {
  const id = useId()
  const [settings, setSettings] = useState(initialValue)
  const { theme, color, reducedMotion } = settings
  const [checked, setChecked] = useState(true)
  const count = checked ? 4 : 3
  function change(patch: Partial<Appearance>) {
    const next = { ...settings, ...patch }
    setSettings(next)
    onChange?.(next)
  }
  return (
    <section
      data-block-preview="appearance"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem] text-sm"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-1">
        <h3 id={id} className="text-base/6 font-semibold tracking-tight">
          화면 설정
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            change(defaults)
            setChecked(true)
          }}
          className="-me-2 text-muted-foreground"
        >
          <RotateCcw aria-hidden className="size-3.5" />
          기본값
        </Button>
      </header>
      <div
        data-theme-preview={theme}
        data-ui-motion={reducedMotion ? "reduce" : undefined}
        className={
          "mb-4 rounded-2xl border border-black/5 bg-[#f4f6fa] p-4 text-zinc-950 data-[theme-preview=dark]:border-white/10 data-[theme-preview=dark]:bg-[#22242c] data-[theme-preview=dark]:text-white [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:border-white/10 [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:bg-[#22242c] [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:text-white " +
          (reducedMotion
            ? ""
            : "motion-safe:transition-colors motion-safe:duration-200")
        }
      >
        <button
          type="button"
          aria-pressed={checked}
          aria-label="자료 정리 완료"
          aria-describedby={id + "-total"}
          onClick={() => setChecked((v) => !v)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg text-start outline-offset-4 focus-visible:outline-2"
        >
          <span
            style={
              checked
                ? { backgroundColor: color === "#0084ff" ? "#0666cf" : color }
                : { boxShadow: "inset 0 0 0 2px " + color }
            }
            className={
              "grid size-8 shrink-0 place-items-center rounded-full text-white " +
              (reducedMotion ? "" : "motion-safe:transition-colors")
            }
          >
            {checked && <Check aria-hidden size={17} strokeWidth={3} />}
          </span>
          <span className="flex-1">
            <span className="block text-xs opacity-75">오늘 할 일</span>
            <span className="block font-semibold">자료 정리</span>
          </span>
          <span id={id + "-total"} className="text-sm font-medium tabular-nums">
            {count} / 6<span className="sr-only"> 완료</span>
          </span>
        </button>
        <div className="mt-4 flex gap-1" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <span
              className={
                "h-1.5 flex-1 rounded-full bg-current/10 " +
                (reducedMotion
                  ? ""
                  : "motion-safe:transition-colors motion-safe:duration-200")
              }
              key={n}
              style={n < count ? { backgroundColor: color } : undefined}
            />
          ))}
        </div>
      </div>
      <ToggleGroup
        type="single"
        aria-label="화면 모드"
        value={theme}
        onValueChange={(value) => {
          const choice = themes.find((t) => t.value === value)
          if (choice) change({ theme: choice.value })
        }}
        spacing={1}
        className="grid w-full grid-cols-3 rounded-[14px] bg-muted p-1"
      >
        {themes.map(({ value, label, Icon }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-9 min-w-0 gap-1.5 rounded-[10px] bg-transparent px-1 text-xs text-muted-foreground hover:bg-transparent data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
          >
            <Icon aria-hidden className="size-3.5 @max-[16rem]:hidden" />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 border-b border-border/60 py-3">
        <span className="font-medium">강조 색상</span>
        <ColorSwatchPicker
          size="sm"
          label="미리보기 색상"
          value={color}
          colors={Object.keys(palette)}
          labels={palette}
          onValueChange={(color) => change({ color })}
        />
      </div>
      <div className="flex items-center justify-between gap-3 pt-4">
        <label htmlFor={id + "-reduce"} className="cursor-pointer font-medium">
          동작 줄이기
          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
            색과 진행률이 움직임 없이 바뀌어요.
          </span>
        </label>
        <Switch
          id={id + "-reduce"}
          checked={reducedMotion}
          onCheckedChange={(reducedMotion) => change({ reducedMotion })}
        />
      </div>
    </section>
  )
}
