import { Suspense } from "react"
import { notFound } from "next/navigation"

import { patterns } from "@/features/system/data/showcase"
import { DetachedBlock } from "@/features/system/preview/detached-block"

export const dynamicParams = false

export function generateStaticParams() {
  return patterns.blocks.map(({ slug }) => ({ slug: slug.slice(6) }))
}

async function getBlock(params: Promise<{ slug: string }>) {
  const { slug } = await params
  const block = patterns.blocks.find((item) => item.slug === "block-" + slug)
  if (!block) notFound()
  return block
}

export async function generateMetadata({
  params,
}: PageProps<"/block-preview/[slug]">) {
  return {
    title: (await getBlock(params)).title + " 미리보기",
    robots: { index: false, follow: false },
  }
}

export default async function Page({
  params,
}: PageProps<"/block-preview/[slug]">) {
  return (
    <Suspense>
      <DetachedBlock item={await getBlock(params)} />
    </Suspense>
  )
}
