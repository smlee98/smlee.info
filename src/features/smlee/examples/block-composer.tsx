"use client"

import { useState } from "react"

import { ComposerFlow } from "@/features/smlee/blocks/block-composer"

export default function Example({ sample }: { sample: string }) {
  const [sent, setSent] = useState("")
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        {sample === "block-voice-query"
          ? "음성 입력에서 예시 문장을 넣고 내용을 고쳐 보세요."
          : "질문과 첨부 파일은 이 화면에서만 사용해요."}
      </p>
      <ComposerFlow
        models={[
          { id: "brief", name: "짧은 답변", formats: [".txt"] },
          {
            id: "visual",
            name: "이미지 분석",
            formats: ["image/jpeg", "image/png"],
          },
        ]}
        onTranscribe={async (audio) => {
          await new Promise((resolve) => setTimeout(resolve, 800))
          return audio.type === "text/plain"
            ? audio.text()
            : "예시 음성으로 다시 시도해 주세요."
        }}
        onSend={async (model, prompt, files) =>
          setSent(
            (model === "brief" ? "짧은 답변" : "이미지 분석") +
              " · " +
              prompt +
              " · 첨부 " +
              files.length +
              "개"
          )
        }
      />
      {sent && <p role="status">{sent}</p>}
    </div>
  )
}
