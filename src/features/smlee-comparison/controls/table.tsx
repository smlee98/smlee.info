"use client"

import * as React from "react"
import { ArrowUp, ArrowUpDown } from "lucide-react"

import { Checkbox } from "./checkbox"
import styles from "./table.module.css"
import { cn } from "./utils"

function Table({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<"table"> & { containerClassName?: string }) {
  return (
    <div
      data-slot="table-container"
      className={cn(styles.container, containerClassName)}
    >
      <table
        data-slot="table"
        className={cn(styles.table, className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} />
}

function TableBody({ ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} />
}

function TableFooter({ ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot data-slot="table-footer" {...props} />
}

function TableRow({ ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" {...props} />
}

function TableHead({
  className,
  scope = "col",
  children,
  onSort,
  sortTabIndex,
  "aria-sort": order,
  ...props
}: React.ComponentProps<"th"> & {
  onSort?: () => void
  sortTabIndex?: number
}) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      aria-sort={order}
      className={cn(styles.column, styles.head, className)}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          tabIndex={sortTabIndex}
          className={styles.sort}
          onClick={onSort}
        >
          {children}
          {order === "ascending" || order === "descending" ? (
            <ArrowUp aria-hidden />
          ) : (
            <ArrowUpDown aria-hidden />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(styles.column, styles.cell, className)}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(styles.caption, className)}
      {...props}
    />
  )
}

type Column<Row> = {
  label: string
  align?: "right"
  render: (row: Row) => React.ReactNode
  sortBy?: (row: Row) => number | string
}

type DataTableProps<Row> = {
  label: string
  rows: Row[]
  columns: Column<Row>[]
  selected?: string[]
  onSelect?: (ids: string[]) => void
  rowLabel?: (row: Row) => string
  footer?: React.ReactNode
}

export function DataTable<Row extends { id: string }>({
  label,
  rows,
  columns,
  selected = [],
  onSelect,
  rowLabel,
  footer,
}: DataTableProps<Row>) {
  const [order, setOrder] = React.useState<{
    label: string
    direction: "ascending" | "descending"
  }>()
  const sortBy = columns.find((column) => column.label === order?.label)?.sortBy
  const ordered = sortBy
    ? [...rows].sort((a, b) => {
        const left = sortBy(a)
        const right = sortBy(b)
        const comparison = left < right ? -1 : left > right ? 1 : 0
        return order?.direction === "ascending" ? comparison : -comparison
      })
    : rows
  const count = rows.filter((row) => selected.includes(row.id)).length
  const all = rows.length > 0 && count === rows.length

  function toggle(id: string) {
    onSelect?.(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id]
    )
  }

  return (
    <Table aria-label={label} className={styles.data}>
      <TableHeader>
        <TableRow>
          {onSelect && (
            <TableHead className={styles.check}>
              <Checkbox
                aria-label="전체 선택"
                checked={all ? true : count > 0 ? "indeterminate" : false}
                disabled={!rows.length}
                onCheckedChange={() =>
                  onSelect(all ? [] : rows.map((row) => row.id))
                }
              />
            </TableHead>
          )}
          {columns.map(({ label, align, sortBy }) => (
            <TableHead
              key={label}
              align={align}
              aria-sort={order?.label === label ? order.direction : undefined}
              onSort={
                sortBy
                  ? () =>
                      setOrder({
                        label,
                        direction:
                          order?.label === label &&
                          order.direction === "ascending"
                            ? "descending"
                            : "ascending",
                      })
                  : undefined
              }
            >
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {ordered.map((row) => (
          <TableRow
            key={row.id}
            data-state={selected.includes(row.id) ? "selected" : undefined}
            onClick={
              onSelect
                ? (event) => {
                    if (
                      !(event.target as Element).closest(
                        "button, a, input, select, textarea"
                      )
                    )
                      toggle(row.id)
                  }
                : undefined
            }
          >
            {onSelect && (
              <TableCell className={styles.check}>
                <Checkbox
                  checked={selected.includes(row.id)}
                  aria-label={(rowLabel?.(row) ?? row.id) + " 선택"}
                  onCheckedChange={() => toggle(row.id)}
                />
              </TableCell>
            )}
            {columns.map(({ label, align, render }) => (
              <TableCell key={label} align={align}>
                {render(row)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      {footer && (
        <TableFooter>
          <TableRow>
            <TableCell colSpan={columns.length + Number(Boolean(onSelect))}>
              {footer}
            </TableCell>
          </TableRow>
        </TableFooter>
      )}
    </Table>
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
