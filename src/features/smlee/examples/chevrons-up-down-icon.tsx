"use client"

import { useState } from "react"
import { ChevronsDownUp, ChevronsUpDown, Moon, Sun } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"

export default function SymbolChange({ sample }: { sample: string }) {
  const [on, toggle] = useState(false)
  const night = sample === "icon-swap"
  const Icon = night ? (on ? Moon : Sun) : on ? ChevronsDownUp : ChevronsUpDown
  return (
    <div className="smlee-stack">
      <ActionButton
        type="button"
        variant="secondary"
        aria-pressed={night ? on : undefined}
        aria-expanded={night ? undefined : on}
        onClick={() => toggle(!on)}
      >
        <Icon size={21} />
        {night ? "야간 운항" : "탑승 안내"}
      </ActionButton>
      {night ? (
        <strong className="smlee-title">
          {on ? "20:30　밤바다 산책" : "10:30　아침 해안 산책"}
        </strong>
      ) : (
        on && <p>탑승구는 출항 10분 전에 닫혀요. 늦지 않게 도착해 주세요.</p>
      )}
    </div>
  )
}
