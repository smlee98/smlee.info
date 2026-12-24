import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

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
        <Link
          href="/components"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-medium text-foreground/75 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          컴포넌트로 돌아가기
        </Link>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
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
