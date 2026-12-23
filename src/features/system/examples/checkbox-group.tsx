"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const [options, setOptions] = useState(["email"])
  return (
    <fieldset className="grid gap-2.5">
      <legend className="mb-2 text-sm font-semibold">받을 소식</legend>
      <label className="flex items-center gap-2 text-sm font-medium">
        <Checkbox
          checked={
            options.length === 2
              ? true
              : options.length
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) =>
            setOptions(checked ? ["email", "app"] : [])
          }
        />
        전체 선택
      </label>
      {["email", "app"].map((name, index) => (
        <label key={name} className="flex items-center gap-2 text-sm">
          <Checkbox
            name="channels"
            value={name}
            checked={options.includes(name)}
            onCheckedChange={(v) =>
              setOptions((prior) =>
                v === true ? [...prior, name] : prior.filter((x) => x !== name)
              )
            }
          />
          {["이메일", "앱 알림"][index]}
        </label>
      ))}
      <span className="text-xs text-muted-foreground">
        {options.length
          ? options.length + "개 채널 선택"
          : "한 채널 이상 선택해 주세요."}
      </span>
    </fieldset>
  )
}
