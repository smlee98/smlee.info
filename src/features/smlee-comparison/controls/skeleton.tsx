import styles from "./loading.module.css"
import { cn } from "./utils"

function Skeleton({
  className,
  asSpan,
  ...props
}: React.ComponentProps<"div"> & { asSpan?: boolean }) {
  const Tag = asSpan ? "span" : "div"
  return (
    <Tag
      data-slot="skeleton"
      aria-hidden
      className={cn(styles.skeleton, className)}
      {...props}
    />
  )
}

export { Skeleton }
