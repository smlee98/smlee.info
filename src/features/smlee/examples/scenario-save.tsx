"use client"

import { useState } from "react"

import { Button } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

export default function Save() {
  const [draft, set] = useState("바다 산책")
  const [saved, save] = useState("")
  const [offline, toggle] = useState(true)
  const [error, tell] = useState("")
  return (
    <div className="smlee-stack">
      <Label>
        여행 제목
        <TextInput value={draft} onChange={(e) => set(e.target.value)} />
      </Label>
      <Checkbox label="연결 끊김 재현" checked={offline} onChange={toggle} />
      <Button
        label={error ? "다시 저장" : "저장"}
        disabled={!draft.trim() || draft === saved}
        error={error}
        onPress={async () => {
          tell("")
          await new Promise((resolve) => setTimeout(resolve, 720))
          if (offline)
            tell("연결이 끊겼어요. 연결 끊김을 해제하고 다시 저장해 주세요.")
          else save(draft)
        }}
      />
      {saved && <p>저장된 제목　{saved}</p>}
    </div>
  )
}
