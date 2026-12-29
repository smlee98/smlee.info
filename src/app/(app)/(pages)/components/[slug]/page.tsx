import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ChevronDown } from "lucide-react"
import type { SoftwareSourceCode, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { LICENSE, SOURCE_CODE_GITHUB_URL } from "@/config/site"
import { documentName } from "@/lib/component-name"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Prose } from "@/components/base/ui/typography"
import { MDX } from "@/components/mdx"
import { ComponentPreview } from "@/components/mdx/component-preview"
import { TOCInline } from "@/components/mdx/toc-inline"
import { LLMCopyButtonWithViewOptions } from "@/features/doc/components/doc-page-actions"
import { DocShareMenu } from "@/features/doc/components/doc-share-menu"
import { getComponentDocs, getDocBySlug } from "@/features/doc/data/documents"
import type { Doc } from "@/features/doc/types/document"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const docs = getComponentDocs()
  return docs.map((doc) => ({ slug: doc.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[slug]">): Promise<Metadata> {
  const slug = (await params).slug
  const doc = getDocBySlug(slug)

  if (!doc || doc.metadata.category !== "components") {
    return notFound()
  }

  const { description, image, createdAt, updatedAt } = doc.metadata
  const title = documentName(doc.metadata.title)

  const postUrl = `/components/${doc.slug}`
  const ogImage =
    image ||
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

  return {
    title,
    description,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      url: postUrl,
      type: "article",
      title,
      description,
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
      images: {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  }
}

function getSoftwareSourceCodeJsonLd(
  doc: Doc
): WithContext<SoftwareSourceCode> {
  const title = documentName(doc.metadata.title)
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": absoluteUrl(`/components/${doc.slug}`),
    name: title,
    description: doc.metadata.description,
    image:
      doc.metadata.image ||
      absoluteUrl(
        `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(doc.metadata.description)}`
      ),
    url: absoluteUrl(`/components/${doc.slug}`),
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    codeRepository: SOURCE_CODE_GITHUB_URL,
    programmingLanguage: [{ "@type": "ComputerLanguage", name: "TypeScript" }],
    runtimePlatform: "React 19",
    codeSampleType: "full (compile ready) solution",
    keywords: ["react", "shadcn", "component"],
    license: LICENSE.url,
    author: { "@id": JSON_LD_ID.person },
    isPartOf: {
      "@type": "CollectionPage",
      "@id": absoluteUrl("/components"),
      name: "컴포넌트",
      url: absoluteUrl("/components"),
    },
  }
}

export default async function Page({
  params,
}: PageProps<"/components/[slug]">) {
  const slug = (await params).slug
  const doc = getDocBySlug(slug)

  if (!doc) {
    notFound()
  }

  if (doc.metadata.category !== "components") {
    notFound()
  }

  const title = documentName(doc.metadata.title)
  const toc = getTableOfContents(doc.content)

  return (
    <section
      aria-label="상세 문서"
      className="mx-auto mt-10 max-w-3xl min-w-0 border-t pt-8"
    >
      <JsonLdScript data={getSoftwareSourceCodeJsonLd(doc)} />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: "홈",
            href: "/",
          },
          {
            name: "컴포넌트",
            href: "/components",
          },
          {
            name: title,
            href: `/components/${slug}`,
          },
        ])}
      />

      <header className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">
          {title} 사용 가이드
        </h2>
        <div className="flex gap-2">
          <LLMCopyButtonWithViewOptions
            markdownUrl={`/components/${doc.slug}.mdx`}
            isComponent
          />
          <DocShareMenu title={title} url={`/components/${doc.slug}`} />
        </div>
      </header>
      <Prose className="min-w-0 [--page-padding:0px]">
        <p className="text-muted-foreground">{doc.metadata.description}</p>
        <TOCInline items={toc} />
        {/* The shared gallery renders the interactive example above this static guide. */}
        <MDX
          code={doc.content}
          overrides={{
            ComponentPreview: (
              props: React.ComponentProps<typeof ComponentPreview>
            ) => (
              <Collapsible className="not-prose my-6">
                <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between rounded-xl bg-muted/65 px-4 text-sm font-medium hover:bg-muted">
                  기본 예제와 코드 보기
                  <ChevronDown
                    size={16}
                    aria-hidden
                    className="transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ComponentPreview {...props} />
                </CollapsibleContent>
              </Collapsible>
            ),
          }}
        />
      </Prose>
    </section>
  )
}
