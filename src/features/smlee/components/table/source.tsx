// Adapted from src/components/ui/table.tsx
"use client"

import React, { useState } from "react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import { CheckboxControl } from "@/features/smlee/components/checkbox"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import type { TableProps } from "./props"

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

export function Table({
  rows,
  sort,
  selected,
  onSort,
  onSelect,
  period,
  onPeriod,
  selectable = true,
}: TableProps) {
  const [desc, set] = useState(false)
  const list = rows
    .slice()
    .sort(
      (a, b) =>
        (desc ? -1 : 1) *
        (sort === "date" ? a.date.localeCompare(b.date) : a.amount - b.amount)
    )
  return (
    <div className="smlee-table">
      <NativeSelect
        plain
        className="smlee-input"
        aria-label="기간"
        value={period}
        onChange={(e) => onPeriod(e.target.value)}
      >
        {["전체", "5월", "6월"].map((x) => (
          <NativeSelectOption key={x}>{x}</NativeSelectOption>
        ))}
      </NativeSelect>
      <Grid>
        <TableHeader>
          <TableRow>
            {selectable && <TableHead>선택</TableHead>}
            {["date", "amount"].map((key) => (
              <TableHead
                key={key}
                aria-sort={
                  sort === key ? (desc ? "descending" : "ascending") : undefined
                }
              >
                <ControlButton
                  variant="plain"
                  onClick={() => {
                    set(sort === key ? !desc : false)
                    onSort(key)
                  }}
                >
                  {key === "date" ? "날짜" : "금액"}
                  {sort === key ? (desc ? " ↓" : " ↑") : ""}
                </ControlButton>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.map((x) => (
            <TableRow key={x.id}>
              {selectable && (
                <TableCell>
                  <CheckboxControl
                    className="smlee-checkbox-box"
                    aria-label={x.date + " 선택"}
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
              )}
              <TableCell>{x.date}</TableCell>
              <TableCell>{x.amount.toLocaleString("ko-KR")}원</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Grid>
      {!list.length && "이 기간에 구매한 책이 없어요."}
    </div>
  )
}
