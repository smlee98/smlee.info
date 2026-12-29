import { Suspense, type ReactNode } from "react"

import { Skeleton } from "@/components/sml/skeleton"
import { getRelatedBlocks } from "@/features/system/data/block-usage.server"
import { getComponentCollection } from "@/features/system/data/collection"
import { SystemGallery } from "@/features/system/gallery"

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
  const { entries } = getComponentCollection()
  return (
    <>
      <div data-slot="layout-wide" className="px-4 pb-14 sm:px-7">
        <Suspense
          fallback={
            <div
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
            >
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          }
        >
          <SystemGallery entries={entries} relatedBlocks={getRelatedBlocks()} />
        </Suspense>
        {children}
      </div>
    </>
  )
}
