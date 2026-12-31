import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import { Slot } from "radix-ui"

import styles from "./link.module.css"
import { cn } from "./utils"

type LinkProps = React.ComponentProps<"a"> & {
  asChild?: boolean
  href: string
}

function Link({
  asChild,
  className,
  children,
  target,
  rel,
  ...props
}: LinkProps) {
  const Comp = asChild ? Slot.Root : "a"
  const newTab = target === "_blank"

  return (
    <Comp
      data-slot="link"
      className={cn(styles.link, className)}
      target={target}
      rel={newTab ? "noopener noreferrer" : rel}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          {newTab && (
            <>
              <ArrowUpRight size={17} aria-hidden />
              <span className={styles.hidden}> (새 탭에서 열림)</span>
            </>
          )}
        </>
      )}
    </Comp>
  )
}

export { Link }
