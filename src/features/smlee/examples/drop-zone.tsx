"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DropZone } from "@/features/smlee/components/drop-zone"

export default function Example() {
  const [files, setFiles] = useState<File[]>([])
  return (
    <div className="smlee-drop-zone-contest">
      <strong>사진 공모전 출품</strong>
      <DropZone
        files={files}
        accept={[".jpg", ".png", ".pdf"]}
        maxBytes={5242880}
        multiple
        onAdd={(more) => setFiles([...files, ...more])}
        onRemove={(file) => setFiles(files.filter((f) => f !== file))}
      />
      <ActionButton
        variant="secondary"
        onClick={() =>
          setFiles([
            new File(["예시"], "봄날.jpg"),
            new File(["예시"], "바다.jpg"),
          ])
        }
      >
        예시 사진 두 장 불러오기
      </ActionButton>
    </div>
  )
}
