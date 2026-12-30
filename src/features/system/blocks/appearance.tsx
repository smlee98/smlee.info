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
  const [saved, setSaved] = useState(initialValue)
  const [settings, setSettings] = useState(initialValue)
  const { theme, color, reducedMotion } = settings
  const [checked, setChecked] = useState(true)
  const count = checked ? 4 : 3
  function change(patch: Partial<Appearance>) {
    const next = { ...settings, ...patch }
    setSettings(next)
  }
  return (
    <section
      data-block-preview="appearance"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[30rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-colors [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-1">
        <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
          작업실 조명
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            change(defaults)
            setChecked(true)
          }}
          className="text-muted-foreground"
        >
          <RotateCcw aria-hidden className="size-3.5" />
          기본값
        </Button>
      </header>
      <ToggleGroup
        type="single"
        aria-label="화면 모드"
        value={theme}
        onValueChange={(value) => {
          const choice = themes.find((t) => t.value === value)
          if (choice) change({ theme: choice.value })
        }}
        spacing={1}
        className="grid w-full grid-cols-3 gap-1 rounded-xl bg-muted/60 p-1"
      >
        {themes.map(({ value, label, Icon }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="h-11 min-w-0 gap-1.5 rounded-[10px] bg-transparent px-1 text-sm text-muted-foreground hover:bg-transparent data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm"
          >
            <Icon aria-hidden className="size-3.5 @max-[16rem]:hidden" />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div
        data-theme-preview={theme}
        data-ui-motion={reducedMotion ? "reduce" : undefined}
        className={
          "mt-3 rounded-[20px] bg-[#f4f6fa] p-5 text-zinc-950 data-[theme-preview=dark]:border-white/10 data-[theme-preview=dark]:bg-[#22242c] data-[theme-preview=dark]:text-white [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:border-white/10 [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:bg-[#22242c] [@media(prefers-color-scheme:dark)]:data-[theme-preview=system]:text-white " +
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
          className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg text-start outline-offset-4 focus-visible:outline-2"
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
            <span className="block text-base font-semibold">자료 정리</span>
          </span>
          <span
            id={id + "-total"}
            className="text-2xl font-semibold tracking-tight tabular-nums"
          >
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
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 py-4">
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
      <div className="mt-5 flex justify-end gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            setSettings(saved)
            setChecked(true)
          }}
        >
          취소
        </Button>
        <Button
          onClick={() => {
            setSaved(settings)
            onChange?.(settings)
          }}
          disabled={settings === saved}
        >
          적용하기
        </Button>
      </div>
    </section>
  )
}
