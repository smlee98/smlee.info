import { catalog, componentIds, isComponentId } from "@/config/component-menu"
import { ComponentsPage } from "@/features/smlee-comparison/components/page"
import { section } from "@/features/smlee/docs/metadata"

import { redirectLegacy } from "../../legacy"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return componentIds.map((slug) => ({ slug }))
}

async function getId({ params }: Props) {
  const { slug } = await params
  if (!isComponentId(slug)) redirectLegacy("/components/view/" + slug)
  return slug
}

export async function generateMetadata(props: Props) {
  const { title, name, href, description } = catalog[await getId(props)]
  return section(title + " · " + name, href, description)
}

export default async function Page(props: Props) {
  return <ComponentsPage id={await getId(props)} />
}
