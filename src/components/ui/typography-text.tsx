import { cn } from "@/lib/utils"

const styles = {
  h1: "text-3xl leading-[1.3] font-semibold tracking-tight text-balance",
  h2: "text-2xl leading-[1.35] font-semibold tracking-tight text-balance",
  h3: "text-xl leading-[1.4] font-semibold tracking-tight",
  h4: "text-lg font-semibold",
  p: "text-sm/6 text-pretty",
  small: "text-xs/5 text-muted-foreground",
  code: "rounded-md bg-foreground/6 px-1 py-0.5 font-mono text-[.9em]",
}
export function Typography({
  as: Tag = "p",
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & { as?: keyof typeof styles }) {
  return (
    <Tag
      data-slot="typography"
      className={cn("wrap-anywhere break-keep", styles[Tag], className)}
      {...props}
    />
  )
}
