import Link from "next/link"

import { MAIN_NAV } from "@/config/site"
import { Separator } from "@/components/base/ui/separator"
import { CommandMenuTrigger } from "@/components/command/command-menu-trigger"
import { SmLeeMark } from "@/components/icons/smlee-mark"
import { NavDesktop } from "@/components/layout/nav-desktop"
import { NavItemGitHub } from "@/components/layout/nav-item-github"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { getDocPreviews } from "@/features/doc/data/documents"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 max-w-screen overflow-x-clip bg-background px-2">
      <div className="screen-line-top screen-line-bottom mx-auto flex h-(--header-height) max-w-6xl items-center gap-2 border-r border-line pr-2 after:z-1 after:bg-border sm:gap-4 dark:after:bg-line">
        <Link href="/" prefetch={false} aria-label="홈으로">
          <SmLeeMark className="h-6 max-w-[30vw] shrink-0" />
        </Link>

        <div className="flex-1" />

        <NavDesktop items={MAIN_NAV} />

        <div className="flex items-center @max-[40rem]/site:*:data-[slot=command-menu-trigger]:hidden">
          <Separator
            orientation="vertical"
            className="mr-2 @max-[40rem]/site:hidden data-vertical:h-5 data-vertical:self-center"
          />
          <CommandMenuTrigger docs={getDocPreviews()} enabledHotkeys />
          <Separator
            orientation="vertical"
            className="mx-2 @max-[40rem]/site:hidden data-vertical:h-5 data-vertical:self-center"
          />
          <NavItemGitHub />
          <Separator
            orientation="vertical"
            className="mx-2 data-vertical:h-5 data-vertical:self-center"
          />
          <ThemeToggle />
        </div>

        {/* <div className="absolute top-[-3.5px] left-[-4.5px] z-2 flex size-2 border border-line bg-background" /> */}
        {/* <div className="absolute top-[-3.5px] right-[-4.5px] z-2 flex size-2 border border-line bg-background" /> */}
      </div>
    </header>
  )
}
