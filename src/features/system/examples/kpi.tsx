"use client"

import { KPI } from "@/components/ui/display"

export default function Example({
  baseline = "지난달",
}: { baseline?: "지난달" | "0회" } = {}) {
  return (
    <div className="w-full max-w-44">
      <KPI
        label="이달의 방문"
        value={8240}
        unit="회"
        previous={baseline === "0회" ? 0 : 7331}
        comparison="지난달 대비"
      />
    </div>
  )
}
