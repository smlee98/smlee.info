"use client"

import { useEffect, useId, useState } from "react"
import {
  Check,
  Code2,
  Copy,
  Maximize2,
  Minimize2,
  Terminal,
  TriangleAlert,
  WrapText,
} from "lucide-react"
import { toast } from "sonner"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useToastOptions } from "@/hooks/use-toast-options"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { CodeView } from "./code-view"
import { installCommand, managers } from "./install-command"
import { savePreference, usePreference } from "./preference"

export function CopyAction({
  text,
  label,
  message = "복사했어요.",
}: {
  text: string
  label: string
  message?: string
}) {
  const toastOptions = useToastOptions()
  return (
    <CopyTrigger
      key={text}
      text={text}
      label={label}
      onSuccess={() => toast.success(message, toastOptions())}
    />
  )
}

// Changing the copied value cancels the previous request, not the action's toast identity.
function CopyTrigger({
  text,
  label,
  onSuccess,
}: {
  text: string
  label: string
  onSuccess: () => void
}) {
  const { copy, state } = useCopyToClipboard({ onCopySuccess: onSuccess })
  const Icon =
    state === "done" ? Check : state === "error" ? TriangleAlert : Copy
  return (
    <button
      type="button"
      className="showcase-doc-action"
      aria-live="polite"
      disabled={!text}
      onClick={() => void copy(text)}
    >
      <Icon aria-hidden size={14} />
      {state === "error" ? "복사 실패" : label}
    </button>
  )
}

export type SourceFile = { target: string; content: string }

export function ExamplePanel({
  registry,
  files = [],
  code: example,
  retry,
}: {
  files?: SourceFile[]
  registry?: string
  code: string | null
  retry?: () => void
}) {
  const [source, setSource] = useState<SourceFile[]>([])
  const [file, selectFile] = useState("example")
  const [expanded, expand] = useState(false)
  const small = useMediaQuery("(max-width:639px)")
  const [wrapped, setWrap] = useState<boolean>()
  const wrap = wrapped ?? small
  useEffect(() => {
    if (!registry) return
    const controller = new AbortController()
    fetch("/r/" + registry + ".json", { signal: controller.signal })
      .then((r) =>
        r.ok ? (r.json() as Promise<{ files: SourceFile[] }>) : null
      )
      .then((data) => {
        if (!controller.signal.aborted && data?.files) setSource(data.files)
      })
      .catch(() => {
        /* The working example is independent of optional implementation files. */
      })
    return () => controller.abort()
  }, [registry])
  const all = [...files, ...source]
  const code = all.find((f) => f.target === file)?.content ?? example
  const ExpandIcon = expanded ? Minimize2 : Maximize2
  const body =
    code === null ? (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm"
      >
        예제를 불러오지 못했어요.
        {retry && (
          <button type="button" className="showcase-doc-action" onClick={retry}>
            다시 불러오기
          </button>
        )}
      </div>
    ) : (
      <CodeView key={file} code={code} wrap={wrap} expanded={expanded} />
    )
  return (
    <section className="showcase-doc-panel code-panel">
      <div className="showcase-doc-panel-header">
        <h3>
          <Code2 aria-hidden size={16} />
          사용 예제
        </h3>

        <div className="source-tools">
          <button
            type="button"
            aria-pressed={wrap}
            title="자동 줄바꿈"
            aria-label="자동 줄바꿈"
            onClick={() => setWrap(!wrap)}
          >
            <WrapText size={16} aria-hidden />
          </button>
          <button
            type="button"
            aria-expanded={expanded}
            title={expanded ? "코드 접기" : "코드 펼치기"}
            aria-label={expanded ? "코드 접기" : "코드 펼치기"}
            onClick={() => expand(!expanded)}
          >
            <ExpandIcon size={15} aria-hidden />
          </button>
          <CopyAction
            text={code ?? ""}
            label="코드 복사"
            message="코드를 복사했어요."
          />
        </div>
      </div>
      {registry || all.length ? (
        <Tabs className="min-w-0 gap-0" value={file} onValueChange={selectFile}>
          <div className="overflow-x-auto px-3">
            <TabsList
              variant="line"
              aria-label="코드 파일"
              className="w-max gap-3"
            >
              <TabsTrigger value="example">예제.tsx</TabsTrigger>
              {all.map((f) => (
                <TabsTrigger key={f.target} value={f.target} title={f.target}>
                  {f.target.split("/").pop()}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {["example", ...all.map((f) => f.target)].map((id) => (
            <TabsContent key={id} value={id} tabIndex={-1} className="min-w-0">
              {file === id && body}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        body
      )}
    </section>
  )
}

export function InstallPanel({
  command,
  note,
}: {
  command: string
  note?: string
}) {
  const name = useId()
  const saved = usePreference("showcase:manager")
  const manager = managers.find((item) => item === saved) ?? "npm"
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
                onChange={() => savePreference("showcase:manager", item)}
              />
              <span className="flex h-9 items-center justify-center rounded-lg px-1 text-xs font-medium text-foreground/70 transition-colors peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground motion-reduce:transition-none sm:px-3 pointer-coarse:h-11">
                {item}
              </span>
            </label>
          ))}
        </fieldset>
        <CopyAction
          text={text}
          label="설치 명령 복사"
          message="설치 명령을 복사했어요."
        />
      </div>
      <code className="showcase-doc-snippet wrap-anywhere" aria-live="polite">
        {text}
      </code>
      {note && (
        <p className="border-t px-4 py-3 text-xs leading-5 break-keep text-muted-foreground">
          {note}
        </p>
      )}
    </section>
  )
}
