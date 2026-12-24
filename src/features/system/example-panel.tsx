"use client"

import { useId, useState } from "react"
import { Check, Code2, Copy, Terminal, TriangleAlert } from "lucide-react"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"

import { installCommand, managers, type Manager } from "./install-command"

export function CopyAction({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState<string>()
  const { copy, state: result } = useCopyToClipboard()
  const state = copied === text ? result : "idle"
  const Icon =
    state === "done" ? Check : state === "error" ? TriangleAlert : Copy
  return (
    <button
      type="button"
      className="showcase-doc-action"
      aria-live="polite"
      disabled={!text}
      onClick={() => {
        setCopied(text)
        void copy(text)
      }}
    >
      <Icon aria-hidden size={14} />
      {state === "done"
        ? "복사했어요"
        : state === "error"
          ? "복사 실패"
          : label}
    </button>
  )
}

export function ExamplePanel({
  code,
  retry,
}: {
  code: string | null
  retry?: () => void
}) {
  return (
    <section className="showcase-doc-panel">
      <div className="showcase-doc-panel-header">
        <h3>
          <Code2 aria-hidden size={16} />
          사용 예제
        </h3>
        <CopyAction text={code ?? ""} label="코드 복사" />
      </div>
      {code === null ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm"
        >
          예제를 불러오지 못했어요.
          {retry && (
            <button
              type="button"
              className="showcase-doc-action"
              onClick={retry}
            >
              다시 불러오기
            </button>
          )}
        </div>
      ) : (
        <pre
          tabIndex={0}
          data-example=""
          className="showcase-doc-snippet"
          aria-label="사용 예제 코드"
          aria-busy={!code}
        >
          {code ? <code>{code}</code> : "불러오는 중…"}
        </pre>
      )}
    </section>
  )
}

export function InstallPanel({ command }: { command: string }) {
  const name = useId()
  const [manager, select] = useState<Manager>("npm")
  const text = installCommand(command, manager)
  return (
    <section className="showcase-doc-panel">
      <div className="showcase-doc-panel-header flex-wrap">
        <h3>
          <Terminal aria-hidden size={16} />
          설치
        </h3>
        <fieldset className="order-last flex w-full min-w-0 rounded-xl bg-muted/80 p-1 sm:order-none sm:mr-auto sm:w-auto">
          <legend className="sr-only">패키지 매니저</legend>
          {managers.map((item) => (
            <label key={item} className="min-w-0 flex-1 cursor-pointer">
              <input
                type="radio"
                name={name}
                className="peer sr-only"
                checked={item === manager}
                onChange={() => select(item)}
              />
              <span className="flex h-9 items-center justify-center rounded-lg px-1 text-xs font-medium text-foreground/70 transition-colors peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground motion-reduce:transition-none sm:px-3 pointer-coarse:h-11">
                {item}
              </span>
            </label>
          ))}
        </fieldset>
        <CopyAction key={manager} text={text} label="설치 명령 복사" />
      </div>
      <code className="showcase-doc-snippet wrap-anywhere" aria-live="polite">
        {text}
      </code>
    </section>
  )
}
