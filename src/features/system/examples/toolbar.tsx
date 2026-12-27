"use client"

import { useState } from "react"
import {
  AlignCenter,
  AlignLeft,
  Bold,
  Italic,
  RemoveFormatting,
  Underline,
} from "lucide-react"

import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"

export default function Example() {
  const [align, setAlign] = useState("center")
  const [value, setValue] = useState(["b"])
  return (
    <div className="grid justify-items-center gap-5">
      <p
        className="w-full underline-offset-4"
        style={{
          textAlign: align === "left" ? "left" : "center",
          fontWeight: value.includes("b") ? 700 : 400,
          fontStyle: value.includes("i") ? "italic" : "normal",
          textDecoration: value.includes("u") ? "underline" : "none",
        }}
      >
        글자 모양을 바꿔 보세요
      </p>
      <Toolbar aria-label="글자 모양">
        <ToolbarToggleGroup
          aria-label="서식"
          className="flex gap-0.5"
          type="multiple"
          value={value}
          onValueChange={setValue}
        >
          <ToolbarToggleItem value="b" aria-label="굵게">
            <Bold />
          </ToolbarToggleItem>
          <ToolbarToggleItem value="i" aria-label="기울임">
            <Italic />
          </ToolbarToggleItem>
          <ToolbarToggleItem value="u" aria-label="밑줄">
            <Underline />
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarSeparator />
        <ToolbarToggleGroup
          aria-label="문단 정렬"
          className="flex gap-0.5"
          type="single"
          value={align}
          onValueChange={(value) => value && setAlign(value)}
        >
          <ToolbarToggleItem value="left" aria-label="왼쪽 정렬">
            <AlignLeft />
          </ToolbarToggleItem>
          <ToolbarToggleItem value="center" aria-label="가운데 정렬">
            <AlignCenter />
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarButton
          aria-label="서식 지우기"
          onClick={() => {
            setAlign("center")
            setValue([])
          }}
        >
          <RemoveFormatting />
        </ToolbarButton>
      </Toolbar>
    </div>
  )
}
