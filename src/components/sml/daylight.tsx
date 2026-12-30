"use client"

import { useId, useRef, useState, type ReactNode } from "react"

type Props = {
  label: string
  value: number | null
  steps: readonly string[]
  disabled?: boolean
  blocked?: (index: number) => boolean
  onChange: (index: number) => void
  children?: ReactNode
}

const skies = [
  ["#2459ac", "#83bbff", "#fff1cc", "#829abe", "#506a99", "#304d78"],
  ["#2076d4", "#84ccfa", "#ebfbff", "#69acd2", "#3e84b6", "#275d90"],
  ["#555594", "#e9958d", "#ffdda8", "#ad788a", "#754c77", "#413c67"],
  ["#111d49", "#344685", "#9397c3", "#474f83", "#303869", "#1b2756"],
]
function ink(t: number, layer: number) {
  const i = Math.min(Math.floor(t), skies.length - 2)
  const p = skies[i][layer],
    q = skies[i + 1][layer]
  return "color-mix(in srgb, " + q + " " + (t - i) * 100 + "%, " + p + ")"
}
const altitude = (t: number) => 160 - 61 * Math.sin(t * Math.PI)
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const rays = range(43).map((i) => [
  Math.cos(i * 4.2) * i * 0.51,
  172 + i * 0.98,
  4 + Math.sin(i * 8) * 3 + i * 0.76,
])
const woods = range(39).map((i) => {
  const x = 3 + i * 3.14 + Math.sin(i * 0.7)
  const h = (6 + 9 * Math.abs(Math.cos(i * 8.4))) * (1.1 - x / 180)
  return [x, 187 + 0.18 * x + 0.00042 * x * x, h]
})

/** A continuous pointer position, a reversible draft and a discrete committed slot. */
export function Daylight({
  label,
  value,
  steps,
  blocked,
  disabled,
  onChange,
  children,
}: Props) {
  const id = useId().replaceAll(":", "")
  const [draft, setDraft] = useState<number | null>(null)
  const pointer = useRef<number | null>(null)
  const last = steps.length - 1
  const nearest = (n: number, dir = 0) => {
    for (let d = 0; d <= last; d++) {
      for (const i of dir > 0 ? [n + d] : dir < 0 ? [n - d] : [n - d, n + d])
        if (i >= 0 && i <= last && !blocked?.(i)) return i
    }
    return null
  }
  const first = nearest(0) ?? 0
  const current = draft === null ? value : nearest(Math.round(draft * last))
  const x = draft ?? (current ?? first) / last
  const light = x * (steps.length > 12 ? 3 : 2.35)
  const cx = 39 + x * 322,
    cy = altitude(x)
  const coord = (el: HTMLElement, clientX: number) => {
    const b = el.getBoundingClientRect()
    return Math.max(
      0,
      Math.min(1, (((clientX - b.left) / b.width) * 400 - 39) / 322)
    )
  }
  function release() {
    pointer.current = null
    setDraft(null)
  }
  const sky = (name: string) => id + name
  const fill = (name: string) => "url(#" + sky(name) + ")"
  return (
    <div
      className="relative isolate w-full overflow-hidden rounded-[20px] bg-[#255d9a] text-white select-none"
      data-daylight=""
    >
      <svg
        viewBox="0 0 400 218"
        preserveAspectRatio="none"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={sky("air")} x2="0" y2="1">
            <stop stopColor={ink(light, 0)} />
            <stop offset=".45" stopColor={ink(light, 1)} />
            <stop offset=".77" stopColor={ink(light, 2)} />
            <stop offset="1" stopColor={ink(light, 3)} />
          </linearGradient>
          <linearGradient id={sky("lake")} x2="0" y2="1">
            <stop stopColor={ink(light, 2)} />
            <stop offset="1" stopColor={ink(light, 3)} />
          </linearGradient>
          <radialGradient id={sky("halo")}>
            <stop stopColor="#fffde6" />
            <stop offset=".17" stopColor="#ffebae" stopOpacity=".72" />
            <stop offset="1" stopColor="#ffecd1" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sky("veil")} x2=".7" y2=".55">
            <stop stopColor="#0e3266" stopOpacity=".61" />
            <stop offset="1" stopColor="#113979" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path fill={fill("air")} d="M0 0H400V218H0Z" />
        <path fill={fill("veil")} d="M0 0H400V218H0Z" />
        <g fill="#fff" opacity=".32" transform={"translate(" + -x * 28 + " 0)"}>
          <path d="M227 51q32 0 39-6c14-4 23-1 34-6 19-10 33 5 45 4 20-1 39 5 63 6-44 4-108-1-181 2Z" />
          <path d="M53 133q25-1 37-6 9-6 23-3t44 7Z" />
          <path d="M317 93q39-3 48-9 8-3 18 0t47 5Z" />
        </g>
        {light > 2 &&
          range(36).map((i) => (
            <circle
              key={i}
              cx={(i * 97) % 400}
              cy={8 + ((i * 37) % 110)}
              r={i % 5 === 0 ? 1 : 0.55}
              opacity={light - 2}
              fill="white"
            />
          ))}
        <path
          d="M0 145 28 142 62 154 98 149 120 143 160 152 190 138 218 144 258 126 270 128 299 110 325 127 340 123 367 134 400 128V193H0Z"
          fill={ink(light, 3)}
          opacity=".64"
        />
        <path
          fill="white"
          opacity=".45"
          d="m257 127 13 1 29-18 26 17-25-11-3 6-4-3-13 9 3-5-11 8Z"
        />
        <path
          d="M0 135 33 147 72 155 84 154 116 161 139 157 166 163 200 153 228 151 248 142 271 148 309 140 338 129 362 135 400 120V184H0Z"
          fill={ink(light, 4)}
          opacity=".62"
        />
        <path
          d="M0 145Q37 151 90 164T202 168Q271 160 289 157T400 131V180H0Z"
          fill={ink(light, 5)}
          opacity=".7"
        />
        <path d="M0 170H400V218H0Z" fill={fill("lake")} />
        <g fill="#fff8c9" opacity=".65">
          {rays.map(([offset, y, w], i) => (
            <rect
              key={i}
              x={cx + offset - w / 2}
              y={y}
              width={w}
              height=".66"
              rx=".32"
            />
          ))}
        </g>
        <path
          d="M0 182Q54 180 146 200L92 211 0 212ZM400 172Q348 174 262 188L400 197Z"
          fill={ink(light, 4)}
        />
        <g fill={ink(light, 5)}>
          {woods.map(([a, y, h], i) => (
            <path
              key={i}
              d={"M" + a + " " + (y - h) + "l-2.8 " + h + "h5.6Z"}
            />
          ))}
        </g>
        <path
          fill={ink(light, 5)}
          d="M0 185Q45 191 113 210T273 209Q339 200 400 184V218H0Z"
        />
        <path
          d="M39 160Q200 38 361 160"
          fill="none"
          stroke="white"
          strokeOpacity=".6"
          strokeDasharray="1 4"
          strokeLinecap="round"
        />
        {(steps.length > 12 ? range(8) : range(steps.length)).map((i, _, a) => (
          <circle
            key={i}
            cx={39 + (322 * i) / (a.length - 1)}
            cy={altitude(i / (a.length - 1))}
            r={blocked?.(i) ? 1.6 : 2.4}
            fill={blocked?.(i) ? "#566680" : "white"}
          />
        ))}
        <circle
          cx={cx}
          cy={cy}
          r={draft === null ? 61 : 78}
          fill={fill("halo")}
        />
      </svg>
      <div className="pointer-events-none absolute top-[clamp(12px,4cqw,24px)] left-[clamp(16px,5cqw,28px)] z-10 grid justify-items-start gap-0.5">
        {children}
        <strong
          aria-hidden
          className="text-[clamp(1.95rem,10.5cqw,3.5rem)] leading-none font-semibold tracking-[-.04em] tabular-nums [text-shadow:0_1px_8px_#0e265438]"
        >
          {current === null ? "– – : – –" : steps[current]}
        </strong>
      </div>
      <div
        tabIndex={disabled ? -1 : 0}
        role="slider"
        aria-label={label}
        aria-valuemin={first}
        aria-valuemax={nearest(last) ?? last}
        aria-valuenow={current ?? first}
        aria-valuetext={current === null ? "시작 시간 미선택" : steps[current]}
        aria-disabled={disabled}
        className="relative aspect-[1.84] max-h-[20rem] min-h-44 w-full cursor-ew-resize touch-pan-y rounded-[inherit] outline-offset-[-4px] focus-visible:outline-2 focus-visible:outline-white"
        onPointerDown={(e) => {
          if (disabled || !e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer.current = e.pointerId
          setDraft(coord(e.currentTarget, e.clientX))
        }}
        onPointerMove={(e) => {
          if (e.pointerId === pointer.current)
            setDraft(coord(e.currentTarget, e.clientX))
        }}
        onPointerUp={(e) => {
          if (e.pointerId !== pointer.current) return
          const n = nearest(
            Math.round(coord(e.currentTarget, e.clientX) * last)
          )
          release()
          if (n !== null && !disabled) onChange(n)
        }}
        onLostPointerCapture={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === "Escape") {
            release()
            return
          }
          const increment =
            e.key === "ArrowRight" || e.key === "ArrowUp"
              ? 1
              : e.key === "ArrowLeft" || e.key === "ArrowDown"
                ? -1
                : 0
          let n: number | null
          if (increment)
            n =
              current === null ? first : nearest(current + increment, increment)
          else if (e.key === "Home") n = first
          else if (e.key === "End") n = nearest(last)
          else if (e.key === "Enter" || e.key === " ") n = current ?? first
          else return
          e.preventDefault()
          if (n !== null) onChange(n)
        }}
      >
        <span
          data-sun=""
          className="absolute grid size-11 -translate-1/2 place-items-center rounded-full"
          style={{ left: cx / 4 + "%", top: cy / 2.18 + "%" }}
        >
          <span
            className="size-7 rounded-full bg-[#fffef1] shadow-[0_0_8px_#fff,0_0_20px_9px_#ffe8989c,inset_0_-3px_7px_#ffeca9] transition-transform duration-200 motion-reduce:transition-none"
            style={{ transform: draft === null ? "none" : "scale(1.2)" }}
          />
        </span>
      </div>
    </div>
  )
}
