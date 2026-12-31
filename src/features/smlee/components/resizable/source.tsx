// Adapted from src/components/ui/resizable.tsx
"use client"

import { Children, useRef } from "react"
import * as ResizablePrimitive from "react-resizable-panels"
import { useGroupRef } from "react-resizable-panels"

import type { ResizableProps } from "./props"

import "./style.css"

function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={className}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  className,
  ...props
}: ResizablePrimitive.SeparatorProps) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={className}
      {...props}
    ></ResizablePrimitive.Separator>
  )
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }

export function Resizable({
  ratio,
  minFirst,
  minSecond,
  onResize,
  axis,
  children,
}: ResizableProps) {
  const [first, second] = Children.toArray(children),
    group = useGroupRef(),
    initial = useRef(ratio)
  const change = (v: number) =>
    group.current?.setLayout({ first: 100 * v, second: 100 * (1 - v) })
  return (
    <ResizablePanelGroup
      groupRef={group}
      className="smlee-resizable"
      data-axis={axis}
      orientation={axis === "x" ? "horizontal" : "vertical"}
      defaultLayout={{ first: ratio * 100, second: 100 - ratio * 100 }}
      onLayoutChange={(layout) => {
        if (Math.abs(layout.first / 100 - ratio) > 0.001)
          onResize(layout.first / 100)
      }}
    >
      <ResizablePanel id="first" minSize={minFirst}>
        {first}
      </ResizablePanel>
      <ResizableHandle
        aria-label="영역 크기"
        onDoubleClick={() => change(0.5)}
        onPointerDown={() => {
          initial.current = ratio
        }}
        onPointerCancel={() => change(initial.current)}
      />
      <ResizablePanel id="second" minSize={minSecond}>
        {second}
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
