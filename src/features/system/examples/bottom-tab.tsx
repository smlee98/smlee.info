"use client"

import { useState, type ReactNode } from "react"

import { BottomTab } from "@/components/sml/bottom-tab"

const destinations = [
  {
    value: "home",
    label: "홈",
    icon: (
      <Glyph>
        <path
          data-face=""
          d="M3.5 10.8a2 2 0 0 1 .7-1.53l6.5-5.5a2.03 2.03 0 0 1 2.6 0l6.5 5.5a2 2 0 0 1 .7 1.53v7.55a2.15 2.15 0 0 1-2.15 2.15h-12.7a2.15 2.15 0 0 1-2.15-2.15Z"
        />
        <path data-inlay="" d="M12 16.7v-3.1" />
      </Glyph>
    ),
  },
  {
    value: "explore",
    label: "검색",
    icon: (
      <Glyph>
        <circle data-face="" cx="12" cy="12" r="9.2" />
        <path
          data-inlay=""
          strokeWidth="1.3"
          fill="currentColor"
          d="m16.2 7.8-2.6 5.8-5.8 2.6 2.6-5.8Z"
        />
      </Glyph>
    ),
  },
  {
    value: "saved",
    label: "저장",
    icon: (
      <Glyph>
        <path
          data-face=""
          d="M4.9 6.4A3.1 3.1 0 0 1 8 3.3h8a3.1 3.1 0 0 1 3.1 3.1v13a1.11 1.11 0 0 1-1.68.97L12 17.18l-5.42 3.19a1.11 1.11 0 0 1-1.68-.97Z"
        />
      </Glyph>
    ),
  },
  {
    value: "profile",
    label: "설정",
    icon: (
      <Glyph>
        <circle data-face="" cx="12" cy="7.85" r="4.12" />
        <path
          data-face=""
          d="M4.25 19.7c.12-3.11 3.53-5.26 7.75-5.26s7.63 2.15 7.75 5.26a.95.95 0 0 1-.98 1.01H5.23a.95.95 0 0 1-.98-1.01Z"
        />
      </Glyph>
    ),
  },
]

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.84}
    >
      {children}
    </svg>
  )
}

export default function Example() {
  const [value, setValue] = useState("home")
  const current = destinations.find((item) => item.value === value)!
  return (
    <div className="grid w-full max-w-[274px] min-w-0 gap-4">
      <div className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-3 px-2">
        <div
          key={value}
          aria-live="polite"
          className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
        >
          <p className="text-[13px] font-medium text-muted-foreground">
            {current.label}
          </p>
          <p className="text-lg font-semibold tracking-tight">
            {
              {
                home: "최근 읽은 글",
                explore: "이번 주 인기 글",
                saved: "나중에 읽을 글",
                profile: "읽기 환경",
              }[value]
            }
          </p>
        </div>
        <span className="flex items-center -space-x-2" aria-hidden>
          {value === "profile" ? (
            <span className="font-serif text-3xl">Aa</span>
          ) : (
            (value === "saved"
              ? ["#8474dc"]
              : value === "explore"
                ? ["#16866a", "#0089b9"]
                : ["#247dcc", "#ed9864", "#027b69"]
            ).map((color, i) => (
              <span
                key={color}
                style={{
                  background:
                    "linear-gradient(105deg, #0003, transparent 13%, #fff3 14%, transparent 24%), linear-gradient(160deg," +
                    color +
                    ", color-mix(in srgb, " +
                    color +
                    " 70%, black))",
                  rotate: i * 5 - 5 + "deg",
                }}
                className="relative h-10 w-7 rounded-[4px] shadow-sm ring-1 ring-background before:absolute before:top-2 before:left-2 before:h-0.5 before:w-3 before:bg-white/60 after:absolute after:bottom-0.5 after:left-1 after:h-0.5 after:w-5 after:bg-white/75"
              />
            ))
          )}
        </span>
      </div>
      <BottomTab
        items={destinations}
        value={value}
        onValueChange={setValue}
        label="작업실 내비게이션"
      />
    </div>
  )
}
