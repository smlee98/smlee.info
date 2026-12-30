"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ChevronRight } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { CodeBlock, Markdown } from "@/components/ui/chat-format"

const text = [
  "두 가지만 확인해요.",
  "",
  "- **버튼을 눌러 봐요.**",
  "  - 키보드로도 실행해 보세요.",
  "  - 요청이 끝나면 완료 표시가 나오는지 확인해요.",
  "- 아이콘 버튼에 `aria-label`을 추가해요.",
  "",
  "> 마우스를 쓰지 않아도 같은 결과가 나와야 해요.",
  "",
  "| 작업 | 확인 방법 | 담당자 | 상태 |",
  "| --- | --- | --- | --- |",
  "| 예제 작성 | 키보드로 저장하고 다시 열기 | 이승민 | 완료 |",
  "",
  "[공식 문서를 참고해요](SOURCE).",
  "",
  "```tsx",
  "const title = '다음 릴리스';",
  "```",
].join("\n")
export function Reading({
  initial = "text",
}: { initial?: "text" | "code" } = {}) {
  const [code, setCode] = useState(initial === "code")
  const sample = useRef<HTMLDivElement>(null)
  const [hintTop, setHintTop] = useState<number | null>(null)

  useEffect(() => {
    const container = sample.current
    const pre = container?.querySelector("pre")
    if (!container || !pre) return
    const update = () => {
      const edge = pre.getBoundingClientRect().left + pre.clientWidth
      const range = document.createRange()
      range.selectNodeContents(pre.querySelector("code") ?? pre)
      const overflow = Array.from(range.getClientRects()).find(
        (line) => line.right > edge + 1
      )
      setHintTop(
        overflow
          ? overflow.top +
              overflow.height / 2 -
              container.getBoundingClientRect().top
          : null
      )
    }
    const observer = new ResizeObserver(update)
    observer.observe(pre)
    if (pre.firstElementChild) observer.observe(pre.firstElementChild)
    pre.addEventListener("scroll", update)
    return () => {
      observer.disconnect()
      pre.removeEventListener("scroll", update)
    }
  }, [code])

  const id = useId()
  const toastOptions = useToastOptions()
  const [shown, show] = useState(false)
  const target = "#" + id
  return (
    <div
      className="grid w-full max-w-md min-w-0 grid-cols-[minmax(0,1fr)] gap-3 overflow-x-clip [&_pre]:max-w-full [&_pre]:overflow-x-auto"
      onClick={(event) => {
        if (
          !(event.target instanceof Element) ||
          event.target.closest("a")?.getAttribute("href") !== target
        )
          return
        event.preventDefault()
        show(true)
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">
          {code ? "인사말 만들기" : "출시 전 점검"}
        </strong>
        <button
          type="button"
          className="min-h-11 rounded-xl bg-muted px-3 text-sm font-medium"
          onClick={() => setCode(!code)}
        >
          {code ? "문서 읽기" : "코드 보기"}
        </button>
      </div>
      {code ? (
        <div ref={sample} className="relative w-full max-w-md min-w-0">
          <CodeBlock
            onCopySuccess={() =>
              toast.success("코드를 복사했어요.", toastOptions())
            }
            language="typescript"
            code={
              'function greet(name: string) {\n  return `안녕하세요, ${name}님!`\n}\n\nconst members = ["프론트엔드", "디자인", "고객 지원", "서비스 운영", "플랫폼 개발"]\nconsole.log(members.map(greet))'
            }
          />
          {hintTop !== null && (
            <span
              aria-hidden
              style={{ top: hintTop }}
              className="pointer-events-none absolute end-1 grid size-6 -translate-y-1/2 place-items-center rounded-full bg-card text-muted-foreground shadow-xs ring-1 ring-border"
            >
              <ChevronRight className="size-4" />
            </span>
          )}
        </div>
      ) : (
        <div>
          <Markdown
            onCopySuccess={() =>
              toast.success("코드를 복사했어요.", toastOptions())
            }
          >
            {text.replace("SOURCE", target)}
          </Markdown>
          <p
            id={id}
            hidden={!shown}
            role="status"
            className="mt-2 rounded-xl bg-muted/70 px-3 py-2 text-xs leading-5 text-muted-foreground"
          >
            문서 요약: 버튼은 키보드로도 실행할 수 있어야 해요.
          </p>
        </div>
      )}
    </div>
  )
}
