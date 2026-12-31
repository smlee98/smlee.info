"use client"

import { useRef } from "react"

import { FileSubmitFlow } from "@/features/smlee/blocks/block-file-submit"

export default function Example() {
  const failed = useRef(false)
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        사진을 고르면 예시 전송이 시작돼요. 첫 파일은 전송 중 오류가 나요.
      </p>
      <FileSubmitFlow
        accept={["image/jpeg", "image/png"]}
        maxBytes={8 * 1024 * 1024}
        onUpload={async (file, signal, progress) => {
          const fail = !failed.current
          failed.current = true
          for (let i = 1; i <= 10; i++) {
            await new Promise((resolve) => setTimeout(resolve, 220))
            if (signal.aborted || (fail && i === 6)) throw Error()
            progress(i * 10)
          }
          return file.name
        }}
        onSubmit={async () => {}}
      />
    </div>
  )
}
