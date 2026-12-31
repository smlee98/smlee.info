import { Suspense } from "react"

import { Detached } from "@/features/smlee/docs/detached"
import { atPath, paramsFor } from "@/features/smlee/docs/metadata"

import "@/features/smlee/foundations/base.css"

const prefix = "/components/blocks/"
type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export function generateStaticParams() {
  return paramsFor(prefix)
}
export async function generateMetadata({ params }: Props) {
  const item = atPath(prefix, (await params).slug)
  return {
    title: item.title + " 미리보기",
    robots: { index: false, follow: false },
  }
}
export default async function Page({ params }: Props) {
  const item = atPath(prefix, (await params).slug)
  return (
    <Suspense>
      <Detached slug={item.slug} />
    </Suspense>
  )
}
