"use client"

export type ThinkingIndicatorProps = {
  color?: string
  label: string
  play: boolean
  response?: string
  /** Playback multiplier between 0.5 and 2. Defaults to 1. */
  speed?: number
}

export function ThinkingIndicator({
  color,
  label,
  play,
  response,
  speed = 1,
}: ThinkingIndicatorProps) {
  const running = play && !response
  const rate = Number.isFinite(speed) ? Math.min(2, Math.max(0.5, speed)) : 1

  return (
    <span
      role="status"
      aria-atomic="true"
      data-slot="thinking-indicator"
      data-playing={running ? "" : undefined}
      className="inline-flex w-[14.5em] max-w-full min-w-0 items-start gap-2 text-sm/5 font-medium text-muted-foreground"
    >
      <span
        aria-hidden="true"
        style={{ color }}
        className="relative grid size-5 shrink-0 place-items-center"
      >
        <span className="size-2 rounded-full bg-current" />
        {!response && (
          <span
            style={{ animationDuration: 1.45 / rate + "s" }}
            className={
              running
                ? "absolute inset-0 motion-safe:animate-spin"
                : "absolute inset-0"
            }
          >
            <span className="absolute top-0 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />
            <span className="absolute bottom-px left-1/2 size-1 -translate-x-1/2 rounded-full bg-current opacity-40" />
          </span>
        )}
      </span>
      <span
        className={
          response
            ? "min-w-0 wrap-anywhere break-keep text-foreground"
            : "min-w-0 truncate"
        }
      >
        {response || label}
      </span>
    </span>
  )
}
