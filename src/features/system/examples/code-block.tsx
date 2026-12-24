"use client"

import { CodeBlock } from "@/components/ui/chat-format"

export default function Example() {
  return (
    <CodeBlock
      className="w-full max-w-md"
      language="typescript"
      code={
        'function greet(name: string) {\n  return `안녕하세요, ${name}님!`\n}\n\nconsole.log(greet("프론트엔드"))'
      }
    />
  )
}
