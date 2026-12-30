"use client"

import { useId, useRef, useState } from "react"
import { ChevronDown, ReceiptText } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Invoice = {
  id: string
  date: string
  item: string
  paid: boolean
} & (
  | { amount: number; charges?: never }
  | { amount?: never; charges: readonly { label: string; amount: number }[] }
)

const invoices: Invoice[] = [
  {
    id: "ST-2612-04",
    date: "2026-12-24",
    item: "베이직 · 12월",
    amount: 9000,
    paid: false,
  },
  {
    id: "ST-2611-07",
    date: "2026-11-24",
    item: "팀 요금제 · 11월",
    charges: [
      { label: "월 이용료", amount: 16000 },
      { label: "추가 저장 공간", amount: 3000 },
      { label: "이월 크레딧", amount: -1000 },
    ],
    paid: true,
  },
  {
    id: "ST-2610-09",
    date: "2026-10-24",
    item: "팀 요금제 · 10월",
    charges: [
      { label: "월 이용료", amount: 16000 },
      { label: "추가 저장 공간", amount: 3000 },
      { label: "장기 이용 할인", amount: -1000 },
    ],
    paid: true,
  },
  {
    id: "ST-2609-01",
    date: "2026-09-24",
    item: "베이직 · 9월",
    amount: 9000,
    paid: true,
  },
]

const number = new Intl.NumberFormat("ko-KR")
const won = (amount: number) => number.format(amount) + "원"

function total(row: Invoice) {
  return row.charges
    ? row.charges.reduce((sum, line) => sum + line.amount, 0)
    : row.amount
}
type Props = { records?: readonly Invoice[] }

export default function Example({ records = invoices }: Props = {}) {
  const id = useId()
  const [month, setMonth] = useState("all")
  const [status, setStatus] = useState("all")
  const [receipt, setReceipt] = useState<Invoice | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const months = [...new Set(records.map((row) => row.date.slice(0, 7)))]
    .sort()
    .reverse()
  const rows = records.filter(
    (row) =>
      (month === "all" || row.date.startsWith(month)) &&
      (status === "all" || row.paid === (status === "paid"))
  )
  const groups = [true, false].map((paid) => {
    const matching = rows.filter((row) => row.paid === paid)
    return {
      label: paid ? "결제 완료" : "결제 예정",
      count: matching.length,
      amount: matching.reduce((sum, row) => sum + total(row), 0),
    }
  })
  function receiptButton(row: Invoice) {
    return row.paid ? (
      <Button
        type="button"
        size="sm"
        variant="tertiary"
        onClick={(event) => {
          trigger.current = event.currentTarget
          setReceipt(row)
        }}
      >
        영수증 보기
      </Button>
    ) : (
      <span className="text-xs text-muted-foreground">결제 후 발급</span>
    )
  }

  return (
    <section
      data-block-preview="invoices"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[42rem] min-w-0 py-4 text-sm [&_button]:min-h-11"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <ReceiptText className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 결제</p>
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            청구 내역
          </h3>
        </div>
        <Badge variant="outline">예시</Badge>
      </header>
      <div className="mt-5 grid items-center gap-2 @min-[19rem]:grid-cols-2 @min-[28rem]:flex">
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger
            aria-label="청구 기간"
            size="sm"
            className="w-full min-w-0 @min-[28rem]:w-fit"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 기간</SelectItem>
            {months.map((key) => (
              <SelectItem key={key} value={key}>
                {key.slice(0, 4)}년 {Number(key.slice(5))}월
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger
            aria-label="결제 상태"
            size="sm"
            className="w-full min-w-0 @min-[28rem]:w-fit"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 상태</SelectItem>
            <SelectItem value="paid">결제 완료</SelectItem>
            <SelectItem value="upcoming">결제 예정</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div
        role="status"
        className="my-3 grid gap-2 text-xs text-muted-foreground @min-[27rem]:grid-cols-2 @min-[27rem]:gap-6"
      >
        {groups.map(({ label, count, amount }) => (
          <div key={label} className="flex flex-wrap items-baseline gap-x-2">
            <span>{label}</span>
            <span>{count}건</span>
            <strong className="ms-auto text-sm font-semibold text-foreground tabular-nums">
              {won(amount)}
            </strong>
          </div>
        ))}
      </div>
      {rows.length ? (
        <>
          <ul
            aria-label="청구 목록"
            className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/70"
          >
            {rows.map((row) => (
              <li key={row.id}>
                <Collapsible>
                  <CollapsibleTrigger className="group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-3 text-start outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium break-keep">
                        {row.item}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-xs text-muted-foreground">
                        <time dateTime={row.date}>{row.date}</time>
                        <span
                          className={
                            row.paid
                              ? "text-emerald-800 dark:text-emerald-300"
                              : "text-amber-800 dark:text-amber-200"
                          }
                        >
                          {row.paid ? "완료" : "예정"}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[16px] font-semibold tabular-nums">
                      {won(total(row))}
                      <ChevronDown
                        className="size-3.5 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                        aria-hidden
                      />
                    </span>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="grid gap-3 px-3 pb-4">
                    {row.paid && (
                      <dl className="grid gap-2 border-l-2 border-primary ps-3 text-sm">
                        <div className="flex justify-between gap-3">
                          <dt>결제일</dt>
                          <dd>{row.date}</dd>
                        </div>
                        {(
                          row.charges ?? [
                            { label: row.item, amount: row.amount },
                          ]
                        ).map(({ label, amount }) => (
                          <div
                            key={label}
                            className="flex justify-between gap-3"
                          >
                            <dt>{label}</dt>
                            <dd>{won(amount)}</dd>
                          </div>
                        ))}
                        <div className="flex justify-between gap-3 font-medium">
                          <dt>결제 금액</dt>
                          <dd>{won(total(row))}</dd>
                        </div>
                      </dl>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {row.id}
                    </span>
                    {receiptButton(row)}
                  </CollapsibleContent>
                </Collapsible>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-border py-7 text-center text-[13px]/5 break-keep text-muted-foreground">
          조건에 맞는 청구 내역이 없어요.
        </p>
      )}
      <Dialog
        open={!!receipt}
        onOpenChange={(open) => {
          if (!open) setReceipt(null)
        }}
      >
        <DialogContent
          className="max-w-[min(24rem,calc(100%-2rem))]"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            trigger.current?.focus()
          }}
        >
          <DialogTitle>예시 영수증</DialogTitle>
          <DialogDescription>
            실제 증빙으로 사용할 수 없는 예시예요.
          </DialogDescription>
          {receipt && (
            <dl className="grid gap-2 rounded-xl bg-muted/55 p-3 text-sm">
              {[
                ["청구 번호", receipt.id],
                ["청구일", receipt.date],
                ["항목", receipt.item],
                ...(receipt.charges ?? []).map(({ label, amount }) => [
                  label,
                  won(amount),
                ]),
                ["결제 금액", won(total(receipt))],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-x-2 gap-y-1 last:border-t last:pt-2 last:font-semibold"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 text-end [overflow-wrap:anywhere] tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <DialogClose asChild>
            <Button
              type="button"
              variant="tertiary"
              className="justify-self-end"
            >
              확인
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </section>
  )
}
