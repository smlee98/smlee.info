import type { Metadata, Route } from "next"
import type { CollectionPage, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, cn } from "@/lib/utils"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { RegistryCommandAnimated } from "@/components/registry-command-animated"
import { ComponentIcon } from "@/features/doc/components/component-icon"
import { getComponentDocs } from "@/features/doc/data/documents"
import type { Doc } from "@/features/doc/types/document"

import {
  ComponentItem,
  ComponentItemDot,
  ComponentItemIcon,
  ComponentItemTitle,
} from "./component-item"

const title = "컴포넌트"
const description =
  "이 사이트에서 쓴 컴포넌트를 미리 보고, 필요한 코드를 가져갈 수 있어요."

const ogImage = `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/components",
  },
  openGraph: {
    url: "/components",
    type: "website",
    images: {
      url: ogImage,
      width: 1200,
      height: 630,
      alt: title,
    },
  },
  twitter: {
    card: "summary_large_image",
    images: [ogImage],
  },
}

function getCollectionPageJsonLd(
  docs: { name: string; slug: string }[]
): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl("/components"),
    name: title,
    description,
    url: absoluteUrl("/components"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: docs.length,
      itemListElement: docs.map((doc, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/components/${doc.slug}`),
      })),
    },
    isPartOf: { "@id": JSON_LD_ID.website },
  }
}

export default function Page() {
  const allComponents = getComponentDocs()
    .slice()
    .sort((a, b) =>
      a.metadata.title.localeCompare(b.metadata.title, "en", {
        sensitivity: "base",
      })
    )

  const newComponents = allComponents.filter((c) => c.metadata.new)

  return (
    <>
      <JsonLdScript
        data={getCollectionPageJsonLd(
          allComponents.map((doc) => ({
            name: doc.metadata.title,
            slug: doc.slug,
          }))
        )}
      />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: "홈",
            href: "/",
          },
          {
            name: title,
            href: "/components",
          },
        ])}
      />

      <div>
        <PageHeading>
          <PageHeadingTagline>{title}</PageHeadingTagline>
          <PageHeadingTitle>
            이 사이트에서 쓴 컴포넌트, 직접 써 보세요
          </PageHeadingTitle>
        </PageHeading>

        <div className="h-4" />

        <div className="screen-line-top screen-line-bottom">
          <RegistryCommandAnimated />
        </div>

        <div className="stripe-divider" />

        <div className="screen-line-bottom h-px" />

        {newComponents.length > 0 && (
          <>
            <div className="flex h-10 items-center pl-4">
              <h2 className="text-sm font-medium text-muted-foreground">
                새로 추가했어요
              </h2>
            </div>

            <div className="screen-line-bottom h-px" />

            <ComponentList items={newComponents} showNew={false} />

            <div className="screen-line-top screen-line-bottom pb-px before:-top-px">
              <div className="stripe-divider" />
            </div>
          </>
        )}

        <div className="flex items-center gap-1.5 p-1.5 pl-4">
          <h2 className="flex-1 text-sm font-medium text-muted-foreground">
            전체 {allComponents.length}개
          </h2>
        </div>

        <div className="screen-line-bottom h-px" />

        <ComponentList items={allComponents} />

        <div className="h-4" />
      </div>
    </>
  )
}

function ComponentList({
  items,
  showNew = true,
}: {
  items: Doc[]
  showNew?: boolean
}) {
  return (
    <div className="relative overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 max-sm:hidden sm:grid-cols-2 md:grid-cols-3">
        <div className="border-r border-line" />
        <div className="border-r border-line max-md:hidden" />
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {items.map((c) => (
          <li
            key={c.slug}
            className={cn(
              "max-sm:screen-line-bottom",
              "sm:max-md:nth-[2n+1]:screen-line-bottom",
              "md:nth-[3n+1]:screen-line-bottom"
            )}
          >
            <ComponentItem href={`/components/${c.slug}` as Route}>
              <ComponentItemIcon>
                <ComponentIcon slug={c.slug} />
                {showNew && (c.metadata.new || c.metadata.updated) && (
                  <ComponentItemDot
                    aria-label={c.metadata.new ? "새로 추가됨" : "수정됨"}
                  />
                )}
              </ComponentItemIcon>
              <ComponentItemTitle as="h3">
                {c.metadata.title}
              </ComponentItemTitle>
            </ComponentItem>
          </li>
        ))}
      </ul>
    </div>
  )
}
