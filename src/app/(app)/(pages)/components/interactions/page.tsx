import { redirect } from "next/navigation"

import { samples } from "@/features/system/samples"

// Keep shared links pointing at the exact example in its comparison collection.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ sample?: string }>
}) {
  const { sample } = await searchParams
  const item = samples.find(({ id }) => id === sample)
  if (!item) redirect("/components")
  redirect(`/components?component=${item.scenario}#sample-${item.id}`)
}
