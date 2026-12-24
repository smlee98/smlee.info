import { Suspense, type ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { getRelatedBlocks } from "@/features/system/block-usage.server"
import { getComponentCollection } from "@/features/system/collection"
import { SystemGallery } from "@/features/system/gallery"

export default function ShowcaseLayout({ children }: { children: ReactNode }) {
  const { entries } = getComponentCollection()
  return (
    <>
      {children}
      <div data-slot="layout-wide" className="px-4 pb-14 sm:px-7">
        <h1 className="sr-only">컴포넌트</h1>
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
      </div>
    </>
  )
}
