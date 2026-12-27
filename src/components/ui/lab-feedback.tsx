"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react"
import { Bookmark, Heart, ThumbsUp } from "lucide-react"

import { cn } from "@/lib/utils"

export function LoadingDots({
  className,
  size = "inline",
}: {
  className?: string
  size?: "inline" | "display"
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-[4.4px]",
        className
      )}
      aria-hidden
      data-slot="lab-loading-dots"
      data-size={size}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-[7.33px] rounded-full bg-current"
          style={{ animationDelay: i * 150 + "ms" }}
        />
      ))}
    </span>
  )
}

export function OrbitLoader({
  variant = "radial",
  className,
}: {
  variant?: "radial" | "thinking"
  className?: string
}) {
  const radial = variant === "radial"
  return (
    <span
      role="status"
      aria-label={radial ? "불러오는 중" : "생각하는 중"}
      className={cn(
        "relative inline-grid size-20 place-items-center",
        className
      )}
    >
      <span
        aria-hidden
        data-slot="lab-orbit"
        data-variant={variant}
        className="relative grid size-14 place-items-center text-[color:var(--ui-action,var(--primary))]"
      >
        {Array.from({ length: radial ? 8 : 4 }, (_, i) => (
          <span
            key={i}
            className="absolute size-2.5 rounded-full bg-current"
            style={
              {
                "--orbit-angle": (360 / (radial ? 8 : 4)) * i + "deg",
                "--orbit-index": i,
              } as CSSProperties
            }
          />
        ))}
      </span>
    </span>
  )
}

export function SearchLoader() {
  return (
    <svg
      role="status"
      aria-label="검색하는 중"
      data-slot="lab-search-loader"
      className="size-20 text-[color:var(--ui-action,var(--primary))]"
      viewBox="0 0 80 80"
      fill="none"
    >
      <rect
        x="18"
        y="13"
        width="40"
        height="53"
        rx="8"
        stroke="currentColor"
        strokeWidth="2"
        opacity=".28"
      />
      <g
        className="text-muted-foreground"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        {[26, 37, 48].map((y, i) => (
          <path
            key={y}
            data-slot="lab-search-line"
            pathLength="1"
            d={`M26 ${y}h${i === 2 ? 10 : 22}`}
          />
        ))}
      </g>
      <g
        data-slot="lab-search-glass"
        fill="var(--card)"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <circle cx="46" cy="48" r="9" />
        <path d="m53 55 8 8" />
      </g>
    </svg>
  )
}

const marks = { bookmark: Bookmark, like: Heart, good: ThumbsUp }
const markNames = { bookmark: "북마크", like: "좋아요", good: "추천" }
const markColors = {
  bookmark: "var(--ui-action,var(--primary))",
  like: "#ff4747",
  good: "var(--ui-action,var(--primary))",
}
export function ReactionMark({
  kind,
  pressed,
  onPressedChange,
  count,
}: {
  kind: keyof typeof marks
  pressed: boolean
  onPressedChange: (next: boolean) => void
  count?: React.ReactNode
}) {
  const Icon = marks[kind]
  const paint = useId()
  const [touched, setTouched] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => {
        setTouched(true)
        onPressedChange(!pressed)
      }}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl text-xl font-semibold text-[color:var(--ui-ink,var(--foreground))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon
        key={String(pressed)}
        aria-hidden
        data-slot="lab-reaction-mark"
        data-animated={touched}
        data-on={pressed}
        className={count == null ? "size-[42px]" : "size-8"}
        strokeWidth={1.9}
        style={{
          color: pressed ? markColors[kind] : undefined,
          fill: pressed ? "url(#" + paint + ")" : "none",
        }}
      >
        <defs>
          <linearGradient id={paint} x1="0" x2="0" y1="0" y2="1">
            <stop
              stopColor={
                kind === "like"
                  ? "#ff7f7f"
                  : "color-mix(in srgb,currentColor,white 36%)"
              }
            />
            <stop
              offset="1"
              stopColor={kind === "like" ? "#ff3b3b" : "currentColor"}
            />
          </linearGradient>
        </defs>
      </Icon>
      <span className="sr-only">{markNames[kind]}</span>
      {count}
    </button>
  )
}

export function CheckResult({
  variant = "pop",
  className,
}: {
  variant?: "ring" | "pop"
  className?: string
}) {
  const paint = useId()
  return (
    <svg
      role="img"
      aria-label="완료"
      viewBox="0 0 60 60"
      data-slot="lab-check-result"
      data-variant={variant}
      className={cn(
        "size-15 overflow-visible text-[color:var(--ui-solid,var(--ui-action,var(--primary)))]",
        className
      )}
    >
      <defs>
        <linearGradient
          id={paint}
          gradientUnits="userSpaceOnUse"
          x1="30"
          x2="30"
          y1="9"
          y2="51"
        >
          <stop
            offset="0"
            stopColor="color-mix(in srgb, currentColor 86%, white)"
          />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      {variant === "ring" && (
        <circle
          data-slot="lab-check-outline"
          cx="30"
          cy="30"
          r="18"
          fill="none"
          opacity="0"
          stroke={`url(#${paint})`}
          pathLength="1"
          strokeWidth="6"
          strokeLinecap="round"
          transform="rotate(-90 30 30)"
        />
      )}
      <g data-slot="lab-check-body">
        <circle
          data-slot="lab-check-plate"
          cx="30"
          cy="30"
          r="21"
          fill={`url(#${paint})`}
        />
        <path
          data-slot="lab-check-line"
          d="M22 31 26.8 35.5 38.2 24.8"
          fill="none"
          stroke="var(--ui-action-fg,var(--primary-foreground))"
          pathLength="1"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}

function countEase(x: number) {
  // Invert the reference cubic Bézier's x coordinate before sampling y.
  let lo = 0,
    hi = 1
  for (let i = 0; i < 16; i++) {
    const t = (lo + hi) / 2,
      u = 1 - t
    if (3 * u * u * t * 0.25 + 3 * u * t * t * 0.5 + t * t * t < x) lo = t
    else hi = t
  }
  return 1 - (1 - (lo + hi) / 2) ** 3
}
const progressEase = (x: number) => 1 - (1 - x) ** 3

export function useAnimatedValue(
  value: number,
  duration = 900,
  ease = progressEase,
  target?: RefObject<Element | null>
) {
  const current = useRef(value)
  const [sample, setSample] = useState(value)
  useEffect(() => {
    const start = current.current
    if (start === value) return
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let id = 0
    let t0: number | undefined
    const tick = (time: number) => {
      if (t0 === undefined) t0 = time
      // Re-read only this control’s motion scope while a frame is pending.
      const reduce =
        media.matches ||
        (target?.current ?? document.body).closest('[data-ui-motion="reduce"]')
      const t =
        reduce || duration <= 0 || !Number.isFinite(duration)
          ? 1
          : Math.min(1, (time - t0) / duration)
      current.current = start + (value - start) * (t === 1 ? 1 : ease(t))
      setSample(current.current)
      if (t < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [value, duration, ease, target])
  return sample
}

export function CountUp({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const node = useRef<HTMLSpanElement>(null)
  const sample = useAnimatedValue(value, 2500, countEase, node)
  return (
    <span
      ref={node}
      data-slot="lab-count-up"
      className={cn("font-semibold tabular-nums", className)}
    >
      <span className="sr-only">{value.toLocaleString("ko-KR")}</span>
      <span
        aria-hidden
        style={{
          color: `color-mix(in srgb, var(--muted-foreground), var(--ui-action, var(--primary)) ${value !== 0 ? Math.min(100, Math.max(0, (sample / value) * 100)) : 0}%)`,
        }}
      >
        {Math.round(sample).toLocaleString("ko-KR")}
      </span>
    </span>
  )
}

export function NumberSlot({ value }: { value: number }) {
  const str = Math.round(value).toLocaleString("ko-KR")
  return (
    <span className="font-semibold tabular-nums" data-slot="lab-number-slot">
      <span className="sr-only">{str}</span>
      <span aria-hidden key={str}>
        {Array.from(str, (ch, i) => {
          const digit = Number(ch)
          if (!/^\d$/.test(ch)) return <span key={i}>{ch}</span>
          const track = Array.from({ length: 20 + digit + 1 }, (_, n) => n % 10)
          return (
            <span
              key={i}
              className="inline-block h-[1em] w-[.66em] overflow-hidden align-middle leading-none"
            >
              <span
                data-slot="lab-slot-track"
                className="block"
                style={
                  {
                    "--slot-offset": -(track.length - 1) + "em",
                    "--slot-duration":
                      1400 +
                      300 * str.slice(0, i).replace(/\D/g, "").length +
                      "ms",
                  } as CSSProperties
                }
              >
                {track.map((n, j) => (
                  <span key={j} className="block h-[1em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
