"use client"

import { useState } from "react"

import { ConditionsFlow } from "@/features/smlee/blocks/block-conditions"
import type { ConditionsFlowProps } from "@/features/smlee/blocks/block-conditions"

export default function Example({ sample }: { sample: string }) {
  const [saved, setSaved] = useState<ConditionsFlowProps["saved"]>(
    sample === "block-saved-filters"
      ? [
          {
            name: "긴 독서",
            match: "모두",
            rules: [
              { field: "duration", operator: "이상", value: "30", unit: "분" },
            ],
          },
        ]
      : []
  )
  const [results, setResults] = useState<string[]>([])
  const records = [
    { title: "파도", duration: 30, month: 6 },
    { title: "숲", duration: 15, month: 6 },
    { title: "산책", duration: 60, month: 5 },
  ]
  return (
    <div className="smlee-stack">
      <ConditionsFlow
        fields={[
          {
            id: "duration",
            label: "독서 시간",
            operators: ["이상", "이하"],
            units: ["분", "시간"],
          },
          { id: "month", label: "읽은 달", operators: ["같음"], units: ["월"] },
        ]}
        saved={saved}
        onApply={(rules, match) =>
          setResults(
            records
              .filter((row) => {
                const checks = rules.map((r) => {
                  const value = Number(r.value) * (r.unit === "시간" ? 60 : 1)
                  const n = r.field === "duration" ? row.duration : row.month
                  return r.operator === "이상"
                    ? n >= value
                    : r.operator === "이하"
                      ? n <= value
                      : n === value
                })
                return match === "모두"
                  ? checks.every(Boolean)
                  : checks.some(Boolean)
              })
              .map((r) => r.title)
          )
        }
        onSave={async (name, rules, match) =>
          setSaved((prev) => [
            ...prev.filter((s) => s.name !== name),
            { name, rules, match },
          ])
        }
        onDelete={async (name) =>
          setSaved((prev) => prev.filter((s) => s.name !== name))
        }
      />
      <p role="status">
        해당 기록 {results.length}건 {results.join(", ")}
      </p>
    </div>
  )
}
