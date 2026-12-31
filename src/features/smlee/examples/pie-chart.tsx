"use client"

import { ShareChart } from "@/features/smlee/components/pie-chart"

export default function Example({ sample }: { sample: string }) {
  return (
    <ShareChart
      mode={sample === "radial-chart" ? "targets" : "share"}
      items={[
        { label: "정기 기부", value: 20, target: 40 },
        { label: "일시 기부", value: 48, target: 60 },
        { label: "물품 기부", value: 12, target: 30 },
      ]}
      onSelect={() => {}}
    />
  )
}
