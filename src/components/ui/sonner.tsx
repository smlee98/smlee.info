"use client"

import { useTheme } from "next-themes"
import type { ToasterProps } from "sonner"
import { Toaster as Sonner } from "sonner"

import { cn } from "@/lib/utils"

const Toaster = ({
  className,
  toastOptions,
  style,
  ...props
}: ToasterProps) => {
  const { resolvedTheme } = useTheme()
  const theme =
    resolvedTheme === "light" || resolvedTheme === "dark"
      ? resolvedTheme
      : "system"

  return (
    <Sonner
      theme={theme}
      className={cn("toaster ui-toaster group", className)}
      toastOptions={{
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn(
            "group-[.toaster]:border-none! group-[.toaster]:ring-1! group-[.toaster]:ring-foreground/10! dark:group-[.toaster]:ring-border!",
            toastOptions?.classNames?.toast
          ),
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--ui-radius-surface, 1rem)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
