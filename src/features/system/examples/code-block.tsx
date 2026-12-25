"use client"

import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { CodeBlock } from "@/components/ui/chat-format"

export default function Example() {
  const toastOptions = useToastOptions()
  return (
    <CodeBlock
      onCopySuccess={() => toast.success("코드를 복사했어요.", toastOptions())}
      className="w-full max-w-md"
      language="typescript"
      code={
        'function greet(name: string) {\n  return `안녕하세요, ${name}님!`\n}\n\nconsole.log(greet("프론트엔드"))'
      }
    />
  )
}
