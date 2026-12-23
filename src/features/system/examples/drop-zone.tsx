"use client"

import { DropZone } from "@/components/ui/drop-zone"

export default function Example() {
  return (
    <DropZone
      accept={["image/*", ".pdf"]}
      description="이미지 또는 PDF를 선택해 보세요. 실제로 전송되지는 않아요."
      onFiles={() => {}}
    />
  )
}
