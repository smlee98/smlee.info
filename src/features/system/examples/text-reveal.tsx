"use client"

import { useState } from "react"
import { Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TextLineReveal, TextStagger } from "@/components/ui/lab-text"

const lines = ["작은 변화가", "기분 좋은 하루를 만들어요."]

function RevealPreview({ unit }: { unit: "line" | "character" }) {
  const [run, replay] = useState(0)
  return (
    <div className="grid w-full max-w-64 gap-3">
      <div className="rounded-2xl border bg-background px-4 py-4 shadow-xs">
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          오늘의 문장
        </p>
        <span className="sr-only">{lines.join(" ")}</span>
        <div
          aria-hidden="true"
          key={run}
          className="min-h-14 text-lg leading-7 font-semibold tracking-tight"
        >
          {run === 0 ? (
            lines.map((line) => (
              <p key={line} className="py-[.08em]">
                {line}
              </p>
            ))
          ) : unit === "line" ? (
            <TextLineReveal lines={lines} />
          ) : (
            lines.map((line, index) => (
              <p key={line} className="py-[.08em]">
                <TextStagger text={line} delay={index * 180} />
              </p>
            ))
          )}
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="mx-auto motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
        onClick={() => replay((n) => n + 1)}
      >
        <Play aria-hidden />
        {run > 0 ? "문구 다시 재생" : "문구 재생"}
      </Button>
    </div>
  )
}

export default function Example({
  unit = "line",
}: { unit?: "line" | "character" } = {}) {
  return <RevealPreview key={unit} unit={unit} />
}
