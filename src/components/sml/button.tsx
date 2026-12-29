"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { LoadingDots } from "@/components/ui/lab-feedback"

const buttonVariants = cva(
  "lab-button group/button relative isolate inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--ui-radius-control,10px)] text-sm/5 font-medium tracking-[-.3px] whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:not-aria-busy:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 aria-invalid:ring-2 aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "text-[color:var(--ui-action-fg,var(--primary-foreground))] [--press-tint:white] [--ui-button-face:var(--ui-solid,var(--ui-action,var(--primary)))]",
        secondary:
          "text-[color:var(--ui-secondary-fg,var(--secondary-foreground))] [--ui-button-face:var(--secondary)]",
        tertiary: "text-foreground/90 [--ui-button-face:var(--muted)]",
        outline: "border border-foreground/20 bg-transparent",
        ghost: "bg-transparent",
        destructive:
          "text-white [--press-tint:white] [--ui-button-face:var(--destructive)]",
        "destructive-soft":
          "text-red-700 [--ui-button-face:color-mix(in_srgb,var(--destructive)_12%,transparent)] dark:text-red-300",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-(--ui-size-control) px-4",
        xs: "h-6 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[13px]",
        lg: "h-(--ui-size-action) rounded-[14px] px-4 text-base/6 font-semibold",
        icon: "size-10 rounded-full",
        "icon-xs": "size-6 rounded-full [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-full",
        "icon-lg": "size-11 rounded-full",
      },
      loading: {
        true: "cursor-wait",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const blocked = disabled || !!loading
  const shared = {
    "data-slot": "button",
    "data-sml-button": "",
    "data-variant": variant,
    "data-size": size,
    ...props,
    "aria-busy": loading || props["aria-busy"],
    className: cn(buttonVariants({ variant, size, loading, className })),
  }
  function content(label: React.ReactNode) {
    if (!loading) return label
    return (
      <>
        <span className="inline-flex items-center justify-center gap-[inherit] opacity-0">
          {label}
        </span>
        <LoadingDots className="pointer-events-none absolute inset-0" />
      </>
    )
  }
  if (!asChild)
    return (
      <button {...shared} disabled={blocked}>
        <span
          data-slot="button-label"
          className="inline-flex max-w-full min-w-0 [align-items:inherit] [justify-content:inherit] gap-[inherit] leading-[inherit]"
        >
          {content(children)}
        </span>
      </button>
    )
  if (!blocked) return <Slot.Root {...shared}>{children}</Slot.Root>

  // Slot merges child handlers first. Block activation during capture, including keyboard clicks.
  const stop = (event: React.SyntheticEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const child = React.Children.only(children) as React.ReactElement<
    React.ComponentProps<"a">
  >
  return (
    <Slot.Root
      {...shared}
      onClick={undefined}
      onClickCapture={stop}
      onAuxClickCapture={stop}
    >
      {React.cloneElement(child, {
        children: content(child.props.children),
        "aria-disabled": true,
        tabIndex: -1,
        ...(child.type === "a" ? { href: undefined, role: "link" } : {}),
        onClickCapture: stop,
        onClick: undefined,
      })}
    </Slot.Root>
  )
}

export { Button, buttonVariants }
