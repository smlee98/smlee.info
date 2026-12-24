"use client"

import { useId, useRef, useState } from "react"
import { CreditCard, Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const sample = [
  {
    id: "main",
    name: "업무용 카드",
    last: "2048",
    tone: "bg-muted text-foreground/70",
  },
  {
    id: "backup",
    name: "보조 카드",
    last: "7316",
    tone: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
]

export default function Example() {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const [cards, setCards] = useState(sample)
  const [primary, setPrimary] = useState(sample[0].id)
  const [value, setValue] = useState(primary)
  const [status, setStatus] = useState("")
  const picked = cards.find((card) => card.id === value)
  const isPrimary = value === primary
  const deleted = useRef(false)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const focusSelected = () => {
    ;(buttons.current.get(primary) ?? heading.current)?.focus({
      preventScroll: true,
    })
  }

  return (
    <section
      data-block-preview="payment-methods"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem] text-sm"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <CreditCard className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 구독</p>
          <h3
            id={id}
            ref={heading}
            tabIndex={-1}
            className="text-base/5 font-semibold tracking-tight outline-none"
          >
            결제 수단
          </h3>
        </div>
        <Badge variant="secondary">시연</Badge>
      </header>
      <p className="mt-4 mb-3 text-[13px]/5 break-keep text-muted-foreground">
        기본 카드로 다음 구독료를 결제해요.
      </p>
      <RadioGroup
        aria-label="결제 카드 선택"
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setStatus("")
        }}
        className="gap-2"
      >
        {cards.map((card) => (
          <label
            key={card.id}
            data-picked={value === card.id}
            className="flex cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-border/70 px-3 py-2.5 transition-colors data-[picked=true]:border-[var(--ui-action,var(--primary))]/45 data-[picked=true]:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_5%,var(--card))] motion-reduce:transition-none"
          >
            <RadioGroupItem
              ref={(node) => {
                if (node) buttons.current.set(card.id, node)
                else buttons.current.delete(card.id)
              }}
              value={card.id}
              aria-label={card.name + " 끝 번호 " + card.last}
            />
            <span
              aria-hidden
              className={
                "hidden aspect-[1.5] w-8 shrink-0 place-items-center rounded-[5px] @min-[17rem]:grid " +
                card.tone
              }
            >
              <CreditCard className="size-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{card.name}</span>
              <span className="block text-xs text-muted-foreground tabular-nums">
                •••• {card.last}
              </span>
            </span>
            {card.id === primary && (
              <span className="w-full ps-[26px] @min-[17rem]:w-auto @min-[17rem]:ps-0">
                <Badge variant="secondary" className="text-[10px]">
                  기본 카드
                </Badge>
              </span>
            )}
          </label>
        ))}
      </RadioGroup>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border/65 pt-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPrimary || !picked}
            >
              <Trash2 aria-hidden />
              삭제
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent
            onCloseAutoFocus={(event) => {
              if (!deleted.current) return
              event.preventDefault()
              deleted.current = false
              focusSelected()
            }}
          >
            <AlertDialogHeader className="gap-2">
              <AlertDialogTitle>
                {picked?.name ?? "이 카드"}를 삭제할까요?
              </AlertDialogTitle>
              <AlertDialogDescription>
                기본 결제 수단은 그대로 유지해요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="grid grid-cols-2 gap-2">
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-700 text-white hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700"
                onClick={() => {
                  if (!picked || isPrimary || cards.length < 2) return
                  deleted.current = true
                  setCards(cards.filter((card) => card.id !== picked.id))
                  setValue(primary)
                  setStatus(picked.name + "를 삭제했어요.")
                }}
              >
                카드 삭제
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={isPrimary || !picked}
          onClick={() => {
            if (!picked || isPrimary) return
            setPrimary(value)
            setStatus(picked.name + "를 기본 카드로 바꿨어요.")
            buttons.current.get(value)?.focus({ preventScroll: true })
          }}
        >
          기본으로 설정
        </Button>
      </div>
      <p role="status" className="mt-2 text-xs/5 text-muted-foreground">
        {status ||
          (isPrimary
            ? "기본 카드는 삭제할 수 없어요."
            : "실제 카드는 변경하지 않아요.")}
      </p>
    </section>
  )
}
