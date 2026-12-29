import type { ReactNode } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { exhibits, type Exhibit } from "@/features/system/data/showcase"

const publicTabs = exhibits.filter((entry) => entry.ready)

export function ExhibitTabs({
  tab,
  totals,
  switchTab,
  tools,
  children,
}: {
  tab: Exhibit
  switchTab: (next: string) => void
  totals: Record<Exhibit, number>
  tools: ReactNode
  children: ReactNode
}) {
  return (
    <Tabs
      value={tab}
      activationMode="manual"
      onValueChange={switchTab}
      className="showcase-browser min-w-0 gap-0"
    >
      <div className="showcase-toolbar contents min-w-0 items-center justify-between gap-x-6 md:flex md:border-b md:border-border/65">
        <TabsList
          data-showcase-nav=""
          variant="line"
          aria-label="전시 유형"
          className="w-full shrink-0 gap-1 border-b border-border/65 md:w-fit md:gap-5 md:border-0"
        >
          {publicTabs.map((entry) => (
            <TabsTrigger
              key={entry.id}
              value={entry.id}
              aria-description={totals[entry.id] + "개"}
              className="h-(--gallery-tab-height)! flex-1 gap-1.5 px-0! pb-2! text-base font-semibold tracking-tight data-[state=inactive]:text-muted-foreground! data-[state=inactive]:hover:text-foreground! md:flex-none md:px-1! md:text-xl"
            >
              {entry.title}
              <span
                aria-hidden="true"
                className="text-xs font-medium tracking-normal text-muted-foreground tabular-nums md:text-sm"
              >
                {totals[entry.id]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {tools}
      </div>
      {publicTabs.map(({ id }) => (
        <TabsContent key={id} value={id} tabIndex={-1}>
          {id === tab && children}
        </TabsContent>
      ))}
      {!publicTabs.some((entry) => entry.id === tab) && children}
    </Tabs>
  )
}
