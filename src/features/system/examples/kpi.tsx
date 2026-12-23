"use client"

import { KPI } from "@/components/ui/display"

export default function Example() {
  return (
    <div className="w-full max-w-44">
      <KPI label="이달의 방문" value={8240} unit="회" trend={12.4} />
    </div>
  )
}
