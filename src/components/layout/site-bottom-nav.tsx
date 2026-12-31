import dynamic from "next/dynamic"

import { MOBILE_NAV } from "@/config/site"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/base/ui/separator"
import { CommandMenuTrigger } from "@/components/command/command-menu-trigger"
import { getDocPreviews } from "@/features/doc/data/documents"

const NavMobile = dynamic(() => import("@/components/layout/nav-mobile"))

export function SiteBottomNav() {
  return (
    <div
      data-slot="site-bottom-nav"
      className={cn(
        "fixed! inset-x-2 bottom-[calc(--spacing(2)+env(safe-area-inset-bottom,0))] z-50 flex items-center rounded-xl bg-popover py-1 pr-1 pl-2.5 shadow-md ring ring-foreground/10 @min-[40rem]/site:hidden dark:ring-foreground/20",
        "*:data-[slot=command-menu-trigger]:min-w-0 *:data-[slot=command-menu-trigger]:flex-1 *:data-[slot=command-menu-trigger]:justify-start *:data-[slot=command-menu-trigger]:gap-2 *:data-[slot=command-menu-trigger]:rounded-none *:data-[slot=command-menu-trigger]:border-none *:data-[slot=command-menu-trigger]:bg-transparent *:data-[slot=command-menu-trigger]:px-0 *:data-[slot=command-menu-trigger]:hover:bg-transparent *:data-[slot=command-menu-trigger]:active:scale-none"
      )}
    >
      <CommandMenuTrigger docs={getDocPreviews()} />
      <Separator
        orientation="vertical"
        className="mr-1 ml-2.5 data-vertical:h-6 data-vertical:self-center"
      />
      <NavMobile items={MOBILE_NAV} />
    </div>
  )
}
