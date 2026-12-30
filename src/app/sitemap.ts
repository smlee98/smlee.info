import type { MetadataRoute } from "next"

import { SITE_INFO } from "@/config/site"
import { getBlogPosts, getComponentDocs } from "@/features/doc/data/documents"
import { getComponentCollection } from "@/features/system/data/collection"
import { screens, topics } from "@/features/system/data/collections"
import { exhibitItems, exhibits } from "@/features/system/data/showcase"
import { detailPath } from "@/features/system/navigation/detail-path"

export const revalidate = false
export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getBlogPosts().map((post) => ({
    url: `${SITE_INFO.url}/blog/${post.slug}`,
    lastModified: new Date(post.metadata.updatedAt).toISOString(),
  }))

  const components = getComponentDocs().map((doc) => ({
    url: `${SITE_INFO.url}/components/${doc.slug}`,
    lastModified: new Date(doc.metadata.updatedAt).toISOString(),
  }))

  const routes = [
    "",
    "/blog",
    "/foundations",
    ...exhibits.filter((entry) => entry.ready).map((entry) => entry.path),
  ].map((route) => ({
    url: `${SITE_INFO.url}${route}`,
    lastModified: new Date().toISOString(),
  }))

  const documentUrls = new Set(components.map(({ url }) => url))
  const details = [
    ...getComponentCollection().items.filter((item) => item.kind === "system"),
    ...exhibitItems("blocks"),
    ...screens.map(({ slug }) => ({ href: detailPath("blocks", slug) })),
    ...topics.map(({ slug }) => ({ href: detailPath("components", slug) })),
  ]
    .map(({ href }) => ({ url: SITE_INFO.url + href }))
    .filter(({ url }) => !documentUrls.has(url))

  return [...routes, ...posts, ...components, ...details]
}
