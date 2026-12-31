// Adapted from src/components/ui/field.tsx
"use client"

import { useId, useMemo } from "react"

import type { FieldProps } from "./props"

import "./style.css"

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return <fieldset data-slot="field-set" className={className} {...props} />
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={className}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-description" className={className} {...props} />
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul>
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div role="alert" data-slot="field-error" className={className} {...props}>
      {content}
    </div>
  )
}

export { FieldSet, FieldLegend, FieldDescription, FieldError }

export function Field({
  legend,
  children,
  help,
  error,
  disabled,
  required,
  ...attributes
}: FieldProps) {
  const id = useId()
  return (
    <FieldSet
      {...attributes}
      className="smlee-fieldset"
      disabled={disabled}
      aria-describedby={help || error ? id : undefined}
    >
      <FieldLegend>
        {legend}
        {required && <small>필수</small>}
      </FieldLegend>
      {children}
      {(help || error) && (
        <div id={id}>
          {help && <FieldDescription>{help}</FieldDescription>}
          {error && <FieldError>{error}</FieldError>}
        </div>
      )}
    </FieldSet>
  )
}
