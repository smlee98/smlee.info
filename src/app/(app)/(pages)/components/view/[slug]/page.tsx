import { detailMetadata, detailParams } from "../../detail-metadata"

export const dynamicParams = false

export function generateStaticParams() {
  return detailParams("components")
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return detailMetadata("components", (await params).slug)
}

// The shared layout renders the interactive detail, including legacy query links.
export default function Page() {
  return null
}
