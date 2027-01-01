"use client"

import { useState } from "react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../controls/empty-state"
import { NumberValue } from "../controls/number-value"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../controls/select"
import { DataTable } from "../controls/table"
import { Specimen } from "./specimen"
import styles from "./table-examples.module.css"

const purchases = [
  { id: "1", date: "2026-12-18", book: "산책", amount: 12000 },
  { id: "2", date: "2026-12-13", book: "별빛", amount: 9000 },
  { id: "3", date: "2026-12-05", book: "여행", amount: 14000 },
  { id: "4", date: "2026-11-28", book: "노을", amount: 6000 },
]

type Purchase = (typeof purchases)[number]

const columns = [
  {
    label: "날짜",
    sortBy: (row: Purchase) => row.date,
    render: (row: Purchase) => row.date.slice(5).replace("-", "."),
  },
  { label: "도서", render: (row: Purchase) => row.book },
  {
    label: "금액",
    align: "right" as const,
    sortBy: (row: Purchase) => row.amount,
    render: (row: Purchase) => (
      <NumberValue value={row.amount} unit="원" size="inline" />
    ),
  },
]

export function TablePreview() {
  return (
    <DataTable
      label="도서 구매 내역"
      rows={purchases.slice(0, 2)}
      columns={columns}
    />
  )
}

function PurchaseTable({
  rows,
  selectable = false,
  initialSelection = [],
}: {
  rows: Purchase[]
  selectable?: boolean
  initialSelection?: string[]
}) {
  const [selected, setSelected] = useState(initialSelection)
  const total = rows.reduce(
    (sum, row) => (selected.includes(row.id) ? sum + row.amount : sum),
    0
  )
  return (
    <DataTable
      label="도서 구매 내역"
      rows={rows}
      columns={columns}
      selected={selected}
      onSelect={selectable ? setSelected : undefined}
      rowLabel={(row) => row.book}
      footer={
        selectable && (
          <div role="status" className={styles.total}>
            <span>{selected.length}건 선택</span>
            <span>
              합계 <NumberValue value={total} unit="원" size="inline" />
            </span>
          </div>
        )
      }
    />
  )
}

function PeriodTable({
  rows,
  initialMonth,
}: {
  rows: Purchase[]
  initialMonth: string
}) {
  const [month, setMonth] = useState(initialMonth)
  const visible = rows.filter((row) => row.date.startsWith(month))
  return (
    <div className={styles.period}>
      <Select value={month} onValueChange={setMonth}>
        <SelectTrigger className={styles.select} aria-label="조회 기간">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {["2026-12", "2026-11", "2026-10"].map((value) => (
            <SelectItem key={value} value={value}>
              2026년 {Number(value.slice(-2))}월
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {visible.length ? (
        <PurchaseTable rows={visible} />
      ) : (
        <Empty role="status" className={styles.empty}>
          <EmptyHeader>
            <EmptyTitle>구매 내역이 없어요</EmptyTitle>
            <EmptyDescription>다른 달을 선택해 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}

function exampleCode(mode: "sort" | "select" | "period") {
  const base = "@/features/smlee-comparison"
  const inputs = purchases
    .map((row) => "    " + JSON.stringify(row))
    .join(",\n")
  const state =
    mode === "select"
      ? `  const [selected, setSelected] = useState(["1", "2"])
  const total = rows.reduce((sum, row) =>
    selected.includes(row.id) ? sum + row.amount : sum, 0)`
      : mode === "period"
        ? `  const [month, setMonth] = useState("2026-12")
  const visible = rows.filter(row => row.date.startsWith(month))`
        : ""
  const selection =
    mode === "select"
      ? `
        selected={selected}
        onSelect={setSelected}
        rowLabel={row => row.book}
        footer={<div className={styles.total} role="status">
          <span>{selected.length}건 선택</span>
          <span>합계 <NumberValue value={total} unit="원" size="inline" /></span>
        </div>}`
      : ""
  const table = `<DataTable
        label="도서 구매 내역"
        rows={${mode === "period" ? "visible" : "rows"}}
        columns={columns}${selection}
      />`
  const content =
    mode === "period"
      ? `<div className={styles.period}>
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className={styles.select} aria-label="조회 기간">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["2026-12", "2026-11", "2026-10"].map(value => (
              <SelectItem key={value} value={value}>
                2026년 {Number(value.slice(-2))}월
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {visible.length ? ${table} : (
          <Empty className={styles.empty} role="status">
            <EmptyHeader>
              <EmptyTitle>구매 내역이 없어요</EmptyTitle>
              <EmptyDescription>다른 달을 선택해 보세요.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>`
      : table
  return `"use client"

${mode === "sort" ? "" : 'import { useState } from "react"\n'}import { DataTable } from "${base}/controls/table"
import { NumberValue } from "${base}/controls/number-value"
${
  mode === "period"
    ? `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "${base}/controls/select"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "${base}/controls/empty-state"
`
    : ""
}${
    mode === "sort"
      ? ""
      : `import styles from "${base}/components/table-examples.module.css"
`
  }import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  const rows = [
${inputs}
  ]
  type Purchase = (typeof rows)[number]
  const columns = [
    { label: "날짜", sortBy: (row: Purchase) => row.date,
      render: (row: Purchase) => row.date.slice(5).replace("-", ".") },
    { label: "도서", render: (row: Purchase) => row.book },
    { label: "금액", align: "right" as const, sortBy: (row: Purchase) => row.amount,
      render: (row: Purchase) => <NumberValue value={row.amount} unit="원" size="inline" /> },
  ]
${state}
  return (
    <PreviewSurface>
      ${content}
    </PreviewSurface>
  )
}`
}

export function TableExamples() {
  return (
    <>
      <section>
        <h2 id="example">열 정렬</h2>
        <p>
          금액을 누르면 낮은 가격부터 보여요. 다시 누르면 높은 가격부터
          정렬해요.
        </p>
        <Specimen source={exampleCode("sort")}>
          <PurchaseTable rows={purchases} />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">행 선택과 합계</h2>
        <p>
          책 두 권을 고르고 날짜나 금액 순서를 바꿔 보세요. 선택한 책과 합계는
          그대로예요.
        </p>
        <Specimen source={exampleCode("select")}>
          <PurchaseTable
            rows={purchases}
            selectable
            initialSelection={["1", "2"]}
          />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">기간별 내역</h2>
        <p>
          조회 기간을 11월로 바꾸면 한 권만 보여요. 10월에는 구매 내역이 없어요.
        </p>
        <Specimen source={exampleCode("period")}>
          <PeriodTable rows={purchases} initialMonth="2026-12" />
        </Specimen>
      </section>
    </>
  )
}
