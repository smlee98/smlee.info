"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const [options, setOptions] = useState(["email"])
  return (
    <fieldset className="grid w-full max-w-48 gap-1">
      <legend className="mb-2 text-sm font-semibold">받을 소식</legend>
      <label className="flex min-h-9 cursor-pointer items-center gap-2.5 border-b border-border/70 pb-1 text-sm font-medium pointer-coarse:min-h-11">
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
        <label
          key={name}
          className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm pointer-coarse:min-h-11"
        >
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
      <output className="mt-1 text-xs text-muted-foreground">
        {options.length
          ? options.length + "개 채널 선택"
          : "한 채널 이상 선택해 주세요."}
      </output>
    </fieldset>
  )
}
