"use client"

import { useEffect, useRef, useState } from "react"

import { AppearanceFlow } from "@/features/smlee/blocks/block-appearance"

export default function Example() {
  const [palette, setPalette] = useState<string[]>([])
  const preview = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!preview.current) return
    const style = getComputedStyle(preview.current)
    setPalette(
      ["action-primary", "status-success", "status-error", "border-input"].map(
        (name) => style.getPropertyValue("--smlee-" + name).trim()
      )
    )
  }, [])
  const [applied, setApplied] = useState("")
  return (
    <div className="smlee-stack" ref={preview}>
      {palette.length > 0 && (
        <AppearanceFlow
          theme="light"
          accent={palette[0]}
          palette={palette}
          onApply={(mode, color) =>
            setApplied(
              (mode === "dark"
                ? "어두운"
                : mode === "light"
                  ? "밝은"
                  : "기기 설정을 따르는") +
                " 화면에 " +
                color +
                " 색을 적용했어요."
            )
          }
          onReset={() => setApplied("")}
        />
      )}
      {applied && <p role="status">{applied}</p>}
    </div>
  )
}
