import { useEffect, useState } from "react"
import { getRegistryItemUrl } from "@/utils/registry"

import type { PreviewProps } from "@/features/system/gallery/model"
import { exampleSource } from "@/features/system/gallery/options"
import {
  ExamplePanel,
  InstallPanel,
  type SourceFile,
} from "@/features/system/installation/example-panel"
import {
  UsageGuide,
  type PublicApi,
  type Usage,
} from "@/features/system/installation/usage"
import { BlockLinks } from "@/features/system/preview/block-preview"

export function Resources({
  item,
  values,
}: Pick<PreviewProps, "item" | "values">) {
  const [installNote, setInstallNote] = useState<string>()
  const [raw, setCode] = useState<string | null>("")
  const [files, setFiles] = useState<SourceFile[]>([])
  const [usage, setUsage] = useState<Usage[]>([])
  const [api, setApi] = useState<PublicApi[]>([])
  const [moduleName, setModuleName] = useState<string>()
  const implementation = usage.find((entry) =>
    entry.path.endsWith("/" + item.slug)
  )
  const code = raw && exampleSource(raw, item.slug, values)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch("/r/demo-" + item.slug + ".json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error("예제 없음")
        return r.json() as Promise<{
          files: SourceFile[]
          docs?: string
          meta?: { usage: Usage[]; api?: PublicApi[]; implementation?: string }
        }>
      })
      .then((data) => {
        const content = data.files[0]?.content
        if (!content) throw new Error("빈 예제")
        setModuleName(data.meta?.implementation)
        setInstallNote(data.docs)
        setCode(content)
        setFiles(data.files.slice(1))
        setUsage(data.meta?.usage ?? [])
        setApi(data.meta?.api ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) setCode(null)
      })
    return () => controller.abort()
  }, [item.slug, attempt])

  return (
    <div className="showcase-doc-resources">
      <h3 className="showcase-doc-reference">프로젝트에서 사용하기</h3>
      <InstallPanel
        note={installNote}
        command={
          "npx shadcn@latest add " + getRegistryItemUrl("demo-" + item.slug)
        }
      />
      {item.block && <BlockLinks usage={usage} />}
      <UsageGuide
        api={api}
        usage={usage}
        group={item.group}
        slug={item.slug}
        note={item.block?.note}
      />
      <ExamplePanel
        files={files}
        registry={
          moduleName ??
          (implementation?.path.startsWith("@/components/sml/")
            ? "sml-" + item.slug
            : implementation && item.slug)
        }
        code={code}
        retry={() => {
          setCode("")
          retry((n) => n + 1)
        }}
      />
    </div>
  )
}
