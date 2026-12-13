import { cn } from "@/lib/utils"

export function AvatarLights({
  className,
  src,
  alt,
}: {
  className?: string
  src: string
  alt: string
}) {
  return (
    <div
      className={cn(
        "pointer-events-none relative size-30 rounded-full min-[24rem]:size-32 sm:size-40",
        "transition-[filter] duration-300 [[data-avatar-lights=off]_&]:brightness-60",
        className
      )}
    >
      <img
        src={src}
        alt={alt}
        width={160}
        height={160}
        fetchPriority="high"
        className="size-full rounded-full object-cover select-none"
      />
      <div
        className="pointer-events-none absolute inset-0 rounded-full inset-ring-1 inset-ring-foreground/10"
        aria-hidden
      />
    </div>
  )
}
