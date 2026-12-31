"use client"

import { useState } from "react"

import { Table } from "@/features/smlee/components/table"

export default function Example() {
  const [sort, set] = useState<"date" | "amount">("date"),
    [period, choose] = useState("전체"),
    [selected, select] = useState<string[]>([])
  const rows = [12000, 9000, 14000, 6000].map((amount, i) => ({
    id: String(i),
    amount,
    date: (i < 2 ? "5월 " : "6월 ") + (i + 4) + "일",
  }))
  return (
    <Table
      rows={rows.filter((x) => period === "전체" || x.date.startsWith(period))}
      selected={selected}
      onSelect={select}
      sort={sort}
      onSort={(x) => set(x === "amount" ? "amount" : "date")}
      period={period}
      onPeriod={choose}
    />
  )
}
