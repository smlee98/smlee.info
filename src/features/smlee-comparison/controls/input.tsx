import * as React from "react"

import styles from "./fields.module.css"
import { cn } from "./utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(styles.field, className)}
      {...props}
    />
  )
}

export { Input }
