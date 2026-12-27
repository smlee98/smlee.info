"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { MessageSquareHeart } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { CheckResult } from "@/components/ui/lab-feedback"
import { Rating } from "@/components/ui/rating"
import { Textarea } from "@/components/ui/textarea"

const labels = [
  "별점을 선택해 주세요",
  "매우 불편했어요",
  "불편했어요",
  "보통이에요",
  "편했어요",
  "아주 편했어요",
]

export default function Example({
  onSubmit,
}: {
  onSubmit?: (response: {
    score: number
    comment: string
  }) => void | Promise<void>
} = {}) {
  const id = useId()
  const [score, setScore] = useState(0)
  const [comment, setComment] = useState("")
  const [state, setState] = useState<"idle" | "error" | "sent">("idle")
  const { pending, run } = useSingleRequest()
  const focusResult = useRef(false)
  const result = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const restart = useRef(false)
  useEffect(() => {
    if (state === "sent" && focusResult.current)
      result.current?.focus({ preventScroll: true })
    if (restart.current) {
      restart.current = false
      form.current
        ?.querySelector<HTMLButtonElement>('[role="radio"]')
        ?.focus({ preventScroll: true })
    }
  }, [state])
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!score || state === "sent") return
    setState("idle")
    const response = await run(() =>
      onSubmit
        ? onSubmit({ score, comment: comment.trim() })
        : new Promise<void>((resolve) => window.setTimeout(resolve, 400))
    )
    if (!response) return
    focusResult.current =
      document.activeElement === document.body ||
      !!form.current?.contains(document.activeElement)
    setState(response.ok ? "sent" : "error")
  }
  function reset() {
    restart.current = true
    setScore(0)
    setComment("")
    setState("idle")
  }
  return (
    <section
      data-block-preview="feedback"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem] text-sm"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <MessageSquareHeart aria-hidden size={17} />
        </span>
        <div>
          <p className="text-xs text-muted-foreground">Studio · 사용 경험</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            의견 보내기
          </h3>
        </div>
      </header>
      {state === "sent" ? (
        <div className="grid min-h-80 content-center justify-items-center gap-2 text-center break-keep motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
          <CheckResult variant="pop" />
          <h4
            tabIndex={-1}
            ref={result}
            className="text-lg font-semibold tracking-tight outline-none"
          >
            의견 고마워요
          </h4>
          <p className="text-[13px] text-muted-foreground">
            {onSubmit
              ? "의견을 보냈어요."
              : "시연이라 실제로 전송되지 않았어요."}
          </p>
          <Button
            type="button"
            size="sm"
            variant="tertiary"
            className="mt-4"
            onClick={reset}
          >
            다시 작성
          </Button>
        </div>
      ) : (
        <form ref={form} onSubmit={send} aria-busy={pending} className="mt-5">
          <div className="grid justify-items-center gap-1 rounded-2xl bg-muted/50 px-1 py-4 text-center break-keep">
            <h4 id={id + "-score"} className="mb-1 font-semibold">
              자료 찾기는 편했나요?
            </h4>
            <Rating
              aria-labelledby={id + "-score"}
              aria-describedby={id + "-meaning"}
              required
              value={score}
              disabled={pending}
              onValueChange={setScore}
              className="[&_button]:size-8 @min-[16rem]:[&_button]:size-10 [&_svg]:size-6 @min-[16rem]:[&_svg]:size-7"
            />
            <output
              id={id + "-meaning"}
              className="text-xs text-muted-foreground"
            >
              {labels[score]}
            </output>
          </div>
          <label
            htmlFor={id + "-comment"}
            className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-1 text-[13px] font-medium"
          >
            추가 의견{" "}
            <span className="text-xs font-normal text-muted-foreground">
              선택
            </span>
          </label>
          <Textarea
            id={id + "-comment"}
            maxLength={300}
            rows={3}
            placeholder="좋았거나 아쉬웠던 점을 들려주세요."
            className="max-h-40 min-h-20 resize-y rounded-xl"
            value={comment}
            readOnly={pending}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="mt-1 text-end text-xs text-muted-foreground tabular-nums">
            {comment.length} / 300
          </div>
          {state === "error" && (
            <p
              role="alert"
              className="mt-2 text-xs/5 break-keep text-(--ui-error-text,var(--destructive))"
            >
              보내지 못했어요. 작성한 내용은 그대로예요.
            </p>
          )}
          <Button
            type="submit"
            disabled={!score || pending}
            aria-busy={pending}
            className="mt-2 w-full"
          >
            {pending
              ? "보내는 중"
              : state === "error"
                ? "다시 보내기"
                : "의견 보내기"}
          </Button>
        </form>
      )}
    </section>
  )
}
