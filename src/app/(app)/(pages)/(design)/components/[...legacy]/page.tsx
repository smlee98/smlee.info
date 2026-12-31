import { redirect } from "next/navigation"

import { catalog, isComponentId } from "@/config/component-menu"

import { redirectLegacy } from "../legacy"

export default async function Page({
  params,
}: {
  params: Promise<{ legacy: string[] }>
}) {
  const { legacy } = await params
  if (legacy.length === 1 && isComponentId(legacy[0])) {
    redirect(catalog[legacy[0]].href)
  }
  redirectLegacy("/components/" + legacy.join("/"))
}
