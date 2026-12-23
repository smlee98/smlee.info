"use client"

import { useId, useState } from "react"

import { Markdown } from "@/components/ui/chat-format"

const text = [
  "### 바로 실행할 수 있는 요약",
  "",
  "- **작게 테스트해요.**",
  "- `aria-label`로 버튼의 이름을 추가해요.",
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
      <Markdown>{text.replace("SOURCE", target)}</Markdown>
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
