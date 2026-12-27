import React from "react"

import { cn } from "@/lib/utils"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="w-full min-w-0 overflow-x-auto rounded-xl bg-card text-card-foreground in-[.prose]:my-5"
    >
      <div className="min-w-full">
        <table
          data-slot="table"
          className={cn("w-full text-sm [&_th]:text-start", className)}
          {...props}
        />
      </div>
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-foreground/5 [&_tr]:border-0", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border/60 transition-colors hover:bg-muted/60 data-[state=selected]:bg-blue-500/10",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "px-3 py-2 text-xs font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-3 py-2.5", className)}
      {...props}
    />
  )
}

/** A compact table of independently editable properties with row and column headers. */
function PropertyTable({
  subject,
  property,
  rows,
}: {
  subject: string
  property: string
  rows: readonly { label: string; control: React.ReactNode }[]
}) {
  return (
    <div className="w-full max-w-72 rounded-2xl border border-border/70 bg-card p-0.5">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-[38%]">
              {subject}
            </TableHead>
            <TableHead scope="col" className="px-2">
              {property}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ label, control }) => (
            <TableRow key={label} className="focus-within:bg-muted/50">
              <th
                scope="row"
                className="px-3 py-2 text-[13px] font-medium break-keep"
              >
                {label}
              </th>
              <TableCell className="h-14 px-2 py-1.5">{control}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export {
  PropertyTable,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
}
