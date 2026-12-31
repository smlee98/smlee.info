import * as React from "react"

import styles from "./fieldset.module.css"
import { cn } from "./utils"

type FieldsetProps = React.ComponentProps<"fieldset"> & {
  legend: React.ReactNode
  help?: string
  error?: string
}

function Fieldset({
  className,
  legend,
  help,
  error,
  children,
  ...props
}: FieldsetProps) {
  const id = React.useId()
  const description = [help && id + "-help", error && id + "-error"]
    .filter(Boolean)
    .join(" ")
  return (
    <fieldset
      data-slot="field-set"
      className={cn(styles.fieldset, className)}
      aria-describedby={description || undefined}
      {...props}
    >
      <legend data-slot="field-legend">{legend}</legend>
      {help && <p id={id + "-help"}>{help}</p>}
      {children}
      {error && (
        <p id={id + "-error"} role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export { Fieldset }
