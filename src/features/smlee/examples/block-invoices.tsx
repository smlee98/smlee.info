"use client"

import { InvoicesFlow } from "@/features/smlee/blocks/block-invoices"

export default function Example() {
  const invoices = [
    {
      id: "1",
      date: new Date(2026, 4, 2),
      total: 12000,
      status: "완료",
      receipt: "기본 요금제 · 5월 이용료",
    },
    { id: "2", date: new Date(2026, 4, 15), total: 18000, status: "실패" },
    { id: "3", date: new Date(2026, 4, 20), total: 18000, status: "대기" },
  ]
  return (
    <InvoicesFlow
      invoices={invoices}
      onPeriod={() => {}}
      onReceipt={async () => {}}
    />
  )
}
