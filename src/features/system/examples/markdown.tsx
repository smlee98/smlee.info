"use client"

import { useId, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Markdown } from "@/components/ui/chat-format"

const text = [
  "### 출시 전, 두 가지만 확인해요",
  "",
  "- **버튼을 눌러 봐요.** 요청이 끝나면 완료 표시가 나오는지 확인해요.",
  "- 아이콘 버튼에 `aria-label`을 추가해요.",
  "",
  "[공식 문서를 참고해요](SOURCE).",
  "",
  "| 작업 | 상태 |",
  "| --- | --- |",
  "| 예제 작성 | 완료 |",
  "",
  "```tsx",
  "const title = '다음 릴리스';",
  "```",
].join("\n")
export default function Example() {
  const id = useId()
  const toastOptions = useToastOptions()
  const [shown, show] = useState(false)
  const target = "#" + id
  return (
    <div
      className="w-full max-w-md"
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
  )
}
