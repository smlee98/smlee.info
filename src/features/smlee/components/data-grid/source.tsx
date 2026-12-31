// Adapted from src/components/ui/table.tsx
"use client"

import React, { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import { CheckboxControl } from "@/features/smlee/components/checkbox"
import { TextInput } from "@/features/smlee/components/input"

import type { DataGridProps } from "./props"

import "./style.css"

function Grid({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container" style={{ overflowX: "auto" }}>
      <div>
        <table data-slot="table" className={className} {...props} />
      </div>
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={className} {...props} />
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th data-slot="table-head" className={className} {...props} />
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={className} {...props} />
}

export { Grid, TableHeader, TableBody, TableCell, TableHead, TableRow }

export function DataGrid({
  rows,
  selected,
  onSelect,
  onCommit,
  onSort,
  nameLabel = "장비명",
  label = "장비 관리",
  editable = ["name"],
}: DataGridProps) {
  const [edit, set] = useState<{
    id: string
    field: string
    value: string
  } | null>(null)
  return (
    <div className="smlee-data-grid">
      <Grid aria-label={label}>
        <TableHeader>
          <TableRow>
            <TableHead>선택</TableHead>
            {["name", "status"].map((x) => (
              <TableHead key={x}>
                <ControlButton variant="plain" onClick={() => onSort(x)}>
                  {x === "name" ? nameLabel : "상태"} ↕
                </ControlButton>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((x) => (
            <TableRow key={x.id}>
              <TableCell>
                <CheckboxControl
                  className="smlee-checkbox-box"
                  aria-label={x.name + " 선택"}
                  checked={selected.includes(x.id)}
                  onCheckedChange={(checked) =>
                    onSelect(
                      checked === true
                        ? [...selected, x.id]
                        : selected.filter((y) => y !== x.id)
                    )
                  }
                />
              </TableCell>
              {(["name", "status"] as const).map((field) => (
                <TableCell key={field}>
                  {edit?.id === x.id && edit.field === field ? (
                    <TextInput
                      variant="plain"
                      autoFocus
                      className="smlee-input"
                      aria-label={
                        field === "name" ? nameLabel + " 수정" : "상태 수정"
                      }
                      value={edit.value}
                      aria-invalid={!edit.value.trim()}
                      onChange={(e) => set({ ...edit, value: e.target.value })}
                      onBlur={() => set(null)}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing) return
                        if (
                          e.key === "Escape" ||
                          (e.key === "Enter" && edit.value.trim())
                        ) {
                          if (e.key === "Enter")
                            onCommit(x.id, field, edit.value)
                          set(null)
                        }
                      }}
                    />
                  ) : (
                    <ControlButton
                      variant="plain"
                      disabled={!editable.includes(field)}
                      onClick={() => set({ id: x.id, field, value: x[field] })}
                    >
                      {x[field]}
                    </ControlButton>
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Grid>
    </div>
  )
}
