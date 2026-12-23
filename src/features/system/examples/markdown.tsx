"use client"

import { Markdown } from "@/components/ui/chat-format"

const text = [
  "### 바로 실행할 수 있는 요약",
  "",
  "- **작게 테스트해요.**",
  "- `aria-label`로 버튼의 이름을 추가해요.",
  "",
  "[공식 문서를 참고해요](https://react.dev).",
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
  return <Markdown className="w-full max-w-md">{text}</Markdown>
}
