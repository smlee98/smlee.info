"use client"

import type { Route } from "next"
import { usePathname } from "next/navigation"

import type { NavItem } from "@/types/nav"
import { Nav } from "@/components/layout/nav"

export function NavDesktop({ items }: { items: NavItem<Route>[] }) {
  const pathname = usePathname()

  return (
    <Nav
      className="@max-[40rem]/site:hidden"
      items={items}
      activeId={pathname}
    />
  )
}
