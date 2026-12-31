// Adapted from src/components/ui/skeleton.tsx
"use client"

import type { LoadingProps } from "./props"

import "./style.css"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={className} {...props} />
}

export { Skeleton }

export function Loading({ busy, variant, label, children }: LoadingProps) {
  return (
    <div className="smlee-skeleton" aria-busy={busy} data-mode={variant}>
      {busy ? (
        <div role="status">
          <span>{label}</span>
          <div aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <Skeleton className="smlee-skeleton-shape" key={n} />
            ))}
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  )
}
