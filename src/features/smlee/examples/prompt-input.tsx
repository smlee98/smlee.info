"use client"

import { useState } from "react"

import { PromptInput } from "@/features/smlee/components/prompt-input"

export default function Example({ sample }: { sample: string }) {
  const [text, set] = useState(""),
    [busy, send] = useState(false),
    [model, change] = useState("빠른 답변")
  const [files, attach] = useState<File[]>(() =>
    sample === "chat-attachment"
      ? [new File([""], "전시 입구.jpg"), new File([""], "작품.jpg")]
      : []
  )
  const [failed, fail] = useState(files.slice(1))
  return (
    <div className="smlee-stack">
      {sample === "model-selector" && (
        <p>
          {model === "빠른 답변"
            ? "핵심만 간단하게 정리해요."
            : "근거와 예시를 덧붙여요."}
        </p>
      )}
      <PromptInput
        text={text}
        onChange={set}
        busy={busy}
        onSend={() => send(true)}
        onStop={() => send(false)}
        model={model}
        onModel={change}
        files={files}
        failedFiles={failed}
        onFileAction={(file, action) => {
          if (action === "add")
            attach((a) => [...a.filter((x) => x.name !== file.name), file])
          else {
            fail((a) => a.filter((x) => x !== file))
            if (action === "remove") attach((a) => a.filter((x) => x !== file))
          }
        }}
        suggestions={
          sample === "prompt-suggestion"
            ? ["전시에서 눈여겨볼 작품을 알려 주세요."]
            : undefined
        }
      />
      {busy && <output>전시 안내를 준비하고 있어요.</output>}
    </div>
  )
}
