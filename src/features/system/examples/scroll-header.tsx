"use client"

import { ScrollScene } from "@/components/ui/lab-motion"

const sections = [
  ["출발", "오전 10시에 작업실 앞에서 만나요."],
  ["이동", "강변 산책로를 따라 북쪽으로 걸어요."],
  ["점심", "공원 근처에서 잠깐 쉬어 가요."],
  ["복귀", "가까운 역에서 각자 돌아가요."],
]

export default function Example({
  progress = true,
}: { progress?: boolean } = {}) {
  return (
    <div className="w-full max-w-80 [&_[data-slot=lab-scroll-header]:not([data-condensed])]:min-h-4">
      <ScrollScene title="주말 산책 계획" progress={progress}>
        <h3 className="text-base font-semibold tracking-tight">
          주말 산책 계획
        </h3>
        {sections.map(([heading, copy], index) => (
          <section
            key={heading}
            className="grid gap-1 rounded-xl bg-muted/70 p-3"
          >
            <h4 className="flex items-center gap-2 text-sm font-semibold">
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                0{index + 1}
              </span>
              {heading}
            </h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {copy}
            </p>
          </section>
        ))}
      </ScrollScene>
    </div>
  )
}
