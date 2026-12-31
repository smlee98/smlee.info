"use client"

import { useState } from "react"

import { UsageLimitFlow } from "@/features/smlee/blocks/block-usage-limit"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [used, setUsed] = useState(82)
  const [prefs, setPrefs] = useState({ threshold: 80, enabled: true })
  return (
    <div className="smlee-stack">
      <UsageLimitFlow
        unit="GB"
        used={used}
        limit={100}
        {...prefs}
        onSave={async (threshold, enabled) => setPrefs({ threshold, enabled })}
      />
      <ActionButton
        variant="secondary"
        onClick={() => setUsed((v) => (v === 82 ? 107 : 82))}
      >
        {used === 82 ? "107GB 사용 상황 보기" : "82GB로 되돌리기"}
      </ActionButton>
    </div>
  )
}
