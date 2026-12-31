import type { MetadataRoute } from "next"

import { catalog, componentIds } from "@/config/component-menu"
import { SITE_INFO } from "@/config/site"
import { getBlogPosts } from "@/features/doc/data/documents"
import {
  base,
  documents,
  topics,
} from "@/features/smlee-comparison/guide/topics"

export const revalidate = false
export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getBlogPosts().map((post) => ({
    url: `${SITE_INFO.url}/blog/${post.slug}`,
    lastModified: new Date(post.metadata.updatedAt).toISOString(),
  }))

  const routes = [
    "",
    "/blog",
    base,
    ...topics.map((topic) => documents[topic].href),
    "/components",
    ...componentIds.map((id) => catalog[id].href),
  ].map((route) => ({
    url: `${SITE_INFO.url}${route}`,
    lastModified: new Date().toISOString(),
  }))

  return [...routes, ...posts]
}
