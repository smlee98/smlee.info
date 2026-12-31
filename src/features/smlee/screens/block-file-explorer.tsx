"use client"

import { useState } from "react"
import { FileText, Folder } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/features/smlee/components/breadcrumbs"
import { ActionButton } from "@/features/smlee/components/button"
import { FileTree } from "@/features/smlee/components/file-tree"

import "./screens.css"

const nodes = [
  { id: "root", parent: null, name: "내 자료" },
  { id: "ed", parent: "root", name: "출판" },
  { id: "map", parent: "ed", name: "산책 지도.pdf" },
  { id: "cover", parent: "ed", name: "표지 원고.md" },
  { id: "log", parent: "root", name: "녹음 일지.txt" },
]
export default function Explorer({ sample }: { sample: string }) {
  const [folders, expand] = useState(["root", "ed"])
  const [picked, choose] = useState(
    sample === "block-breadcrumbs" ? "cover" : "map"
  )
  const [last, remember] = useState("map")
  const selected = nodes.find((n) => n.id === picked)!
  const path =
    selected.parent === "ed"
      ? nodes.slice(0, 2)
      : selected.parent
        ? [nodes[0]]
        : []
  function open(id: string) {
    choose(id)
    if (!nodes.some((n) => n.parent === id)) remember(id)
  }
  return (
    <div className="smlee-stack">
      <Breadcrumb aria-label="현재 경로">
        <BreadcrumbList className="smlee-row">
          {path.map((n) => (
            <BreadcrumbItem key={n.id}>
              <BreadcrumbLink asChild>
                <ActionButton
                  variant="plain"
                  type="button"
                  className="smlee-crumb"
                  onClick={() => open(n.id)}
                >
                  {n.name}
                </ActionButton>
              </BreadcrumbLink>
              <BreadcrumbSeparator>　/</BreadcrumbSeparator>
            </BreadcrumbItem>
          ))}
          <BreadcrumbItem>
            <BreadcrumbPage>
              <b>{selected.name}</b>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="smlee-work">
        <FileTree
          nodes={nodes}
          expanded={folders}
          selected={picked}
          onExpand={expand}
          onSelect={open}
        />
        <div className="smlee-stack">
          {nodes.some((n) => n.parent === picked) ? (
            <>
              <Folder />
              <ActionButton
                type="button"
                variant="secondary"
                onClick={() => {
                  expand(["root", "ed"])
                  open(last)
                }}
              >
                마지막 파일로 돌아가기
              </ActionButton>
            </>
          ) : (
            <>
              <FileText />
              <h3 className="smlee-title">{selected.name}</h3>
              <p>
                {picked === "map"
                  ? "부두에서 등대까지 걷는 경로예요."
                  : picked === "cover"
                    ? "섬을 걷는 세 가지 방법"
                    : "파도가 자갈 사이로 흐르는 소리를 담았어요."}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
