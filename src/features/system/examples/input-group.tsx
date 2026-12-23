"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

export default function Example() {
  const [path, edit] = useState("projects")
  const [state, setState] = useState("")
  return (
    <div className="relative w-full max-w-64">
      <InputGroup className="h-10">
        <InputGroupInput
          aria-label="주소 경로"
          value={path}
          onChange={(event) => {
            edit(event.target.value)
            setState("")
          }}
        />
        <InputGroupAddon>smlee.info/</InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-sm"
            aria-label="주소 복사"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  "https://smlee.info/" + path
                )
                setState("복사했어요")
              } catch {
                setState("주소를 직접 복사해 주세요.")
              }
            }}
          >
            {state === "복사했어요" ? <Check /> : <Copy />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span
        className="absolute top-full mt-2 text-xs text-muted-foreground"
        role="status"
      >
        {state}
      </span>
    </div>
  )
}
