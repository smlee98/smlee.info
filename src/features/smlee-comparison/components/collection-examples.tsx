"use client"

import { useState } from "react"

import { Button } from "../controls"
import { FileTree } from "../controls/file-tree"
import { ListView } from "../controls/list-view"
import { Timeline } from "../controls/timeline"
import styles from "./collection-examples.module.css"
import { Specimen } from "./specimen"

function copySource(name: string, module: string, body: string) {
  return `"use client"

${body.includes("useState(") || body.includes("useState<") ? 'import { useState } from "react"' : ""}
import { ${name} } from "@/features/smlee-comparison/controls/${module}"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
${body.includes("<Button") ? 'import { Button } from "@/features/smlee-comparison/controls"' : ""}
${body.includes("styles.") ? 'import styles from "@/features/smlee-comparison/components/collection-examples.module.css"' : ""}

export function ${name}Example() {
${body}
}`
}

const tracks = [
  { id: "1", name: "여름밤", description: "한여울" },
  { id: "2", name: "파도", description: "윤하늘" },
  { id: "3", name: "여름밤", description: "윤하늘" },
  { id: "4", name: "산책", description: "이바다" },
]

function Tracks({
  compact = false,
  multiple = false,
  search = false,
}: {
  compact?: boolean
  multiple?: boolean
  search?: boolean
}) {
  const [selected, setSelected] = useState<string[]>(multiple ? [] : ["1"])
  const [query, setQuery] = useState("")
  const items = compact ? tracks.slice(0, 2) : tracks
  const label = multiple ? "재생목록에 담을 곡" : "대표곡"
  const preview = (
    <ListView
      items={items}
      selected={selected}
      onSelect={setSelected}
      compact={compact}
      multiple={multiple}
      label={label}
      query={query}
      onQuery={search ? setQuery : undefined}
    />
  )
  if (compact) return preview
  const source = copySource(
    "ListView",
    "list-view",
    `  const items = ${JSON.stringify(tracks, null, 2)}
  const [selected, setSelected] = useState<string[]>(${JSON.stringify(selected)})
  ${search ? `const [query, setQuery] = useState(${JSON.stringify(query)})` : ""}
  return <PreviewSurface>
    <ListView items={items} selected={selected} onSelect={setSelected}
      label="${label}"${multiple ? " multiple" : ""}${search ? " query={query} onQuery={setQuery}" : ""} />
  </PreviewSurface>`
  )
  return <Specimen source={source}>{preview}</Specimen>
}

export function ListViewPreview() {
  return <Tracks compact />
}
export function ListViewExamples() {
  return (
    <>
      <section>
        <h2 id="example">한 항목 선택</h2>
        <p>
          대표곡을 골라 보세요. 제목이 같아도 가수 이름으로 구분할 수 있어요.
        </p>
        <Tracks />
      </section>
      <section>
        <h2 id="usage">여러 항목 선택</h2>
        <p>
          재생목록에 담을 곡을 골라요. 제목이나 체크 표시를 다시 누르면 선택이
          풀려요.
        </p>
        <Tracks multiple />
      </section>
      <section>
        <h2 id="navigation">검색과 선택 유지</h2>
        <p>
          ‘윤하늘’을 검색해 두 곡을 고른 뒤 검색어를 지우고 다른 곡을 추가해
          보세요.
        </p>
        <Tracks multiple search />
      </section>
    </>
  )
}

const records = [
  {
    id: "request",
    date: "2026-05-03",
    title: "수리 접수",
    detail: "뒷바퀴가 흔들려요.",
  },
  {
    id: "review",
    date: "2026-05-04",
    title: "상태 점검",
    detail: "바퀴 축이 흔들려 베어링 교체가 필요해요.",
  },
  {
    id: "repair",
    date: "2026-05-05",
    title: "부품 교체",
    detail: "새 베어링 두 개를 장착하고 바퀴를 정렬했어요.",
  },
  {
    id: "pickup",
    date: "2026-05-06",
    title: "인도",
    detail: "오후 4시부터 찾아갈 수 있어요.",
  },
]
const progress = [
  { id: "request", date: "2026-05-03", title: "수리 접수", status: "done" },
  { id: "review", date: "2026-05-04", title: "상태 점검", status: "done" },
  { id: "repair", date: "2026-05-05", title: "부품 교체", status: "current" },
  { id: "pickup", date: "2026-05-06", title: "인도", status: "pending" },
] as const

function History({
  compact = false,
  mode = "order",
}: {
  compact?: boolean
  mode?: "order" | "detail" | "progress"
}) {
  const [reversed, setReversed] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const events =
    mode === "progress"
      ? [...progress]
      : mode === "order"
        ? records.map(({ id, date, title }) => ({ id, date, title }))
        : records
  if (compact)
    return (
      <Timeline
        compact
        events={records.slice(0, 2).map(({ id, date, title }) => ({
          id,
          date,
          title: title.split(" ")[1],
          detail: id === "request" ? "수리 신청" : "부품 확인",
        }))}
        expanded={expanded}
        onExpandedChange={(ids) => setExpanded(ids.slice(-1))}
      />
    )
  const order = mode === "order"
  const detail = mode === "detail"
  const source = copySource(
    "Timeline",
    "timeline",
    `  const events = ${JSON.stringify(events, null, 2)}${mode === "progress" ? " as const" : ""}
  ${order ? `const [reversed, setReversed] = useState(${reversed})` : detail ? `const [expanded, setExpanded] = useState<string[]>(${JSON.stringify(expanded)})` : ""}
  return <PreviewSurface>
    <div className={styles.history}>
      ${
        order
          ? `<Button type="button" variant="weak" color="dark" size="sm" onClick={() => setReversed(!reversed)}>
        {reversed ? "오래된 순" : "최신순"}으로 보기
      </Button>`
          : ""
      }
      <Timeline events={${mode === "progress" ? "[...events]" : "events"}}${order ? " reversed={reversed}" : detail ? " expanded={expanded} onExpandedChange={setExpanded}" : ""} />
    </div>
  </PreviewSurface>`
  )
  return (
    <Specimen source={source}>
      <div className={styles.history}>
        {order && (
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="sm"
            onClick={() => setReversed(!reversed)}
          >
            {reversed ? "오래된 순" : "최신순"}으로 보기
          </Button>
        )}
        <Timeline
          events={events}
          reversed={reversed}
          expanded={expanded}
          onExpandedChange={setExpanded}
        />
      </div>
    </Specimen>
  )
}

export function TimelinePreview() {
  return <History compact />
}
export function TimelineExamples() {
  return (
    <>
      <section>
        <h2 id="example">시간 순서</h2>
        <p>
          자전거 수리 기록을 접수일부터 읽거나 가장 최근 기록부터 살펴보세요.
        </p>
        <History />
      </section>
      <section>
        <h2 id="usage">세부 기록</h2>
        <p>
          상태 점검을 열면 부품을 교체한 이유가 보여요. 여러 기록을 함께 펼칠 수
          있어요.
        </p>
        <History mode="detail" />
      </section>
      <section>
        <h2 id="navigation">진행 상태</h2>
        <p>
          완료한 단계와 진행 중인 작업, 앞으로의 일정을 날짜와 함께 확인해요.
        </p>
        <History mode="progress" />
      </section>
    </>
  )
}

const files = [
  { id: "root", parent: null, name: "공연 자료", folder: true },
  { id: "sound", parent: "root", name: "음향", folder: true },
  {
    id: "music",
    parent: "sound",
    name: "최종 악보.pdf",
    content: "첫 곡은 피아노 독주로 시작해요.",
  },
  {
    id: "plan",
    parent: "root",
    name: "진행표.xlsx",
    content: "오후 2시 리허설 · 오후 5시 공연",
  },
]
const access = [
  { id: "root", parent: null, name: "공유 자료", folder: true },
  { id: "empty", parent: "root", name: "사진", folder: true },
  {
    id: "restricted",
    parent: "root",
    name: "계약서",
    folder: true,
    restricted: true,
  },
  {
    id: "intro",
    parent: "root",
    name: "안내.txt",
    content: "공연 시작 30분 전부터 입장할 수 있어요.",
  },
]
function Files({
  compact = false,
  mode = "open",
}: {
  compact?: boolean
  mode?: "open" | "choose" | "access"
}) {
  const [expanded, setExpanded] = useState(
    mode === "choose" ? ["root", "sound"] : ["root"]
  )
  const [selected, setSelected] = useState("")
  const nodes = compact
    ? [files[0], files[3]]
    : mode === "access"
      ? access
      : files
  const view = mode === "choose" ? "choose" : "open"
  const preview = (
    <FileTree
      nodes={nodes}
      expanded={expanded}
      selected={selected}
      onExpand={setExpanded}
      onSelect={setSelected}
      mode={view}
      compact={compact}
    />
  )
  if (compact) return preview
  const source = copySource(
    "FileTree",
    "file-tree",
    `  const nodes = ${JSON.stringify(nodes, null, 2)}
  const [expanded, setExpanded] = useState<string[]>(${JSON.stringify(expanded)})
  const [selected, setSelected] = useState(${JSON.stringify(selected)})
  return <PreviewSurface>
    <FileTree nodes={nodes} expanded={expanded} selected={selected}
      onExpand={setExpanded} onSelect={setSelected} mode="${view}" />
  </PreviewSurface>`
  )
  return <Specimen source={source}>{preview}</Specimen>
}

export function FileTreePreview() {
  return <Files compact />
}
export function FileTreeExamples() {
  return (
    <>
      <section>
        <h2 id="example">폴더 탐색</h2>
        <p>
          음향 폴더에서 최종 악보를 열어 보세요. 파일 경로와 내용을 함께 볼 수
          있어요.
        </p>
        <Files />
      </section>
      <section>
        <h2 id="usage">파일 선택</h2>
        <p>
          파일을 고른 뒤 상위 폴더를 접어도 경로가 남아요. 다시 열면 같은 파일이
          선택돼 있어요.
        </p>
        <Files mode="choose" />
      </section>
      <section>
        <h2 id="navigation">빈 폴더와 접근 제한</h2>
        <p>
          사진 폴더는 비어 있고 계약서는 접근 권한이 필요해요. 안내 파일은 바로
          열 수 있어요.
        </p>
        <Files mode="access" />
      </section>
    </>
  )
}
