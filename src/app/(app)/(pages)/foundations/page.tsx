import type { Metadata } from "next"

import { Foundations } from "@/features/foundations/guide"

const title = "디자인 기준"
const description =
  "컴포넌트에 쓰는 색상, 글꼴, 여백, 모션을 직접 조절하고 스타일을 복사해 보세요."
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/foundations" },
  openGraph: { title, description, url: "/foundations", type: "website" },
}

export default function FoundationsPage() {
  return (
    <div data-slot="layout-wide" className="px-4 pb-24 sm:px-7">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          디자인 기준
        </h1>
        <p className="mt-2 text-base leading-6 text-foreground/70">
          컴포넌트의 모양과 움직임을 바꿔 보고, 마음에 드는 스타일을 복사해
          보세요.
        </p>
        <Foundations />
      </div>
    </div>
  )
}
