"use client"

import { useId, useState } from "react"
import { Check, Columns2 } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageActions } from "@/components/ui/chat-content"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const answers = [
  {
    id: "A",
    title: "짧고 명확하게",
    text: "금요일 새벽 2시부터 3시까지는 점검으로 송금할 수 없어요. 급한 송금은 미리 해주세요.",
  },
  {
    id: "B",
    title: "이유를 먼저",
    text: "더 안전한 송금을 위해 금요일 새벽에 시스템을 점검해요. 새벽 2시부터 한 시간 동안 송금이 잠시 멈춰요.",
  },
]

export default function Example({
  onSelect,
}: {
  onSelect?: (id: string, text: string) => void
} = {}) {
  const id = useId()
  const toastOptions = useToastOptions()
  const [choice, setChoice] = useState("")
  const [sentences, setSentences] = useState<string[]>([])
  const [shown, show] = useState("A")
  const [ratings, rate] = useState<Record<string, "up" | "down" | null>>({})
  function choose(value: string) {
    const answer = answers.find((a) => a.id === value)
    if (!answer || value === choice) return
    setChoice(value)
    show(value)
    onSelect?.(value, answer.text)
  }
  function response(answer: (typeof answers)[number], compact: boolean) {
    const selected = choice === answer.id
    return (
      <div
        role="group"
        aria-label={"답변 " + answer.id + " 평가"}
        data-selected={selected}
        className="flex h-full min-w-0 flex-col gap-3 border-t border-border pt-3 transition-colors duration-200 data-[selected=true]:border-primary data-[selected=true]:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_5%,var(--card))] motion-reduce:transition-none"
      >
        <h4 className="text-sm font-semibold tracking-tight">{answer.title}</h4>
        <ChatMessage
          speaker="assistant"
          roleName={"답변 " + answer.id}
          className="flex-1"
        >
          {answer.text}
        </ChatMessage>
        <ChatMessageActions
          text={answer.text}
          feedback={ratings[answer.id] ?? null}
          onFeedback={
            choice
              ? (value) =>
                  rate((previous) => ({ ...previous, [answer.id]: value }))
              : undefined
          }
          onCopySuccess={() =>
            toast.success("응답을 복사했어요.", toastOptions(answer.id))
          }
        />
        {compact ? (
          <Button
            type="button"
            size="sm"
            variant={selected ? "secondary" : "tertiary"}
            aria-pressed={selected}
            onClick={() => choose(answer.id)}
          >
            {selected && <Check aria-hidden />}
            {answer.id} {selected ? "선택됨" : "선택"}
          </Button>
        ) : (
          <label
            htmlFor={id + answer.id}
            className="flex cursor-pointer items-center gap-2 border-t border-border/60 pt-3 text-[13px] font-medium"
          >
            <RadioGroupItem
              id={id + answer.id}
              value={answer.id}
              aria-label={answer.id + " 선택"}
            />
            {answer.id} {selected ? "선택됨" : "선택"}
          </label>
        )}
      </div>
    )
  }
  return (
    <section
      data-block-preview="answer-comparison"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[46rem] min-w-0 py-4 text-sm [&_button]:min-h-11"
    >
      <header className="mb-4 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Columns2 className="size-4" aria-hidden />
        </span>
        <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
          어떤 답변이 더 나은가요?
        </h3>
      </header>
      <p className="mb-2 text-sm/6 break-keep">
        금요일 새벽 2시부터 3시까지 송금이 중단돼. 고객에게 보낼 점검 안내를
        써줘.
      </p>
      <p className="mb-4 text-[13px]/5 break-keep text-muted-foreground">
        점검 시간과 송금 제한을 더 정확하게 전한 답변을 골라 보세요.
      </p>
      <div className="mb-5 grid gap-4">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="grid grid-cols-2 gap-3 border-b border-border pb-3"
          >
            {answers.map((answer) => {
              const line = answer.text.split(". ")[index]
              const selected = sentences.includes(line)
              return (
                <button
                  key={answer.id}
                  aria-pressed={selected}
                  className="rounded-xl p-3 text-start text-[15px]/6 ring-ring focus-visible:ring-2 aria-pressed:bg-primary/10 aria-pressed:text-primary"
                  onClick={() =>
                    setSentences((old) =>
                      selected
                        ? old.filter((item) => item !== line)
                        : [
                            ...old.filter(
                              (item) =>
                                !answers.some(
                                  (a) => a.text.split(". ")[index] === item
                                )
                            ),
                            line,
                          ]
                    )
                  }
                >
                  {line.replace(/\.$/, "")}.
                </button>
              )
            })}
          </div>
        ))}
      </div>
      {sentences.length > 0 && (
        <p
          role="status"
          className="mb-5 border-l-2 border-primary ps-3 text-[16px]/7"
        >
          {[0, 1]
            .flatMap((index) =>
              sentences.filter((line) =>
                answers.some((a) => a.text.split(". ")[index] === line)
              )
            )
            .map((line) => line.replace(/\.$/, "") + ".")
            .join(" ")}
        </p>
      )}
      <RadioGroup
        aria-label="더 나은 답변"
        value={choice}
        onValueChange={choose}
        className="hidden grid-cols-2 gap-3 @min-[36rem]:grid"
      >
        {answers.map((answer) => (
          <div key={answer.id}>{response(answer, false)}</div>
        ))}
      </RadioGroup>
      <Tabs value={shown} onValueChange={show} className="@min-[36rem]:hidden">
        <TabsList className="w-full" aria-label="답변 미리보기">
          {answers.map((answer) => (
            <TabsTrigger key={answer.id} value={answer.id} className="flex-1">
              답변 {answer.id}
              {choice === answer.id && (
                <Check aria-label="선택됨" className="size-3.5" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {answers.map((answer) => (
          <TabsContent key={answer.id} value={answer.id}>
            {response(answer, true)}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
