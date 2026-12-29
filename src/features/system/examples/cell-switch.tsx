"use client"

import { PropertyTable } from "@/components/ui/table"
import { Switch } from "@/components/sml/switch"

export default function Example() {
  return (
    <PropertyTable
      subject="문서"
      property="공개 상태"
      rows={["프로젝트 소개", "디자인 원칙"].map((label, i) => ({
        label,
        control: (
          <label className="flex min-h-11 w-fit cursor-pointer items-center pe-3">
            <Switch
              aria-label={label + " 공개 상태"}
              defaultChecked={i === 0}
            />
          </label>
        ),
      }))}
    />
  )
}
