import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { entries } from "@/features/smlee/catalog"

export const section = (
  name: string,
  path: string,
  description = "SMLEE 디자인 시스템의 컴포넌트와 블록을 직접 조작하고 설치해 보세요."
): Metadata => ({
  title: name + " · SMLEE",
  description,
  alternates: { canonical: path },
  openGraph: {
    title: name + " · SMLEE",
    url: path,
    description,
    images: [
      {
        url: "/og/simple?" + new URLSearchParams({ title: name, description }),
      },
    ],
  },
  twitter: { card: "summary_large_image", title: name, description },
})
export function atPath(prefix: string, part: string) {
  const row = entries.find((item) => item.path === prefix + part)
  if (!row) notFound()
  return row
}
export function paramsFor(prefix: string) {
  return entries
    .filter(
      (item) =>
        item.path.startsWith(prefix) &&
        !item.path.slice(prefix.length).includes("/")
    )
    .map((item) => ({ slug: item.path.slice(prefix.length) }))
}
