"use client"

import { useState } from "react"
import { Bookmark, RotateCcw } from "lucide-react"

import { Button } from "../controls/button"
import { ReactionBar, type Reaction } from "../controls/emoji-reaction-button"
import { SearchEmpty } from "../controls/empty-state"
import { FilterChip } from "../controls/filter-chip"
import { ToggleButton } from "../controls/toggle-button"
import styles from "./reaction-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"
function source(name: string, imports: string, body: string) {
  return `"use client"
import { useState } from "react"
import { PreviewSurface } from "${base}/components/specimen"
${imports}

export function ${name}() {
${body}
}`
}

const toggleImports = `import { Bookmark } from "lucide-react"
import { ToggleButton } from "${base}/controls/toggle-button"`

export function ToggleButtonPreview() {
  const [pressed, setPressed] = useState(false)
  return (
    <ToggleButton
      pressed={pressed}
      onPressedChange={setPressed}
      icon={<Bookmark />}
    >
      북마크
    </ToggleButton>
  )
}

function BookmarkExample() {
  const [pressed, setPressed] = useState(false)
  const code = source(
    "BookmarkExample",
    toggleImports,
    `  const [pressed, setPressed] = useState(${pressed})
  return (
    <PreviewSurface>
      <ToggleButton pressed={pressed} onPressedChange={setPressed} icon={<Bookmark />}>
        북마크
      </ToggleButton>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <ToggleButton
        pressed={pressed}
        onPressedChange={setPressed}
        icon={<Bookmark />}
      >
        북마크
      </ToggleButton>
    </Specimen>
  )
}

function DisabledExample() {
  const [pressed, setPressed] = useState(false)
  const code = source(
    "DisabledExample",
    toggleImports +
      `
import styles from "${base}/components/reaction-examples.module.css"`,
    `  const [pressed, setPressed] = useState(${pressed})
  return (
    <PreviewSurface>
      <div className={styles.row}>
        <ToggleButton pressed={pressed} onPressedChange={setPressed} icon={<Bookmark />}>내 글</ToggleButton>
        <ToggleButton disabled pressed icon={<Bookmark />}>공유 글</ToggleButton>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.row}>
        <ToggleButton
          pressed={pressed}
          onPressedChange={setPressed}
          icon={<Bookmark />}
        >
          내 글
        </ToggleButton>
        <ToggleButton disabled pressed icon={<Bookmark />}>
          공유 글
        </ToggleButton>
      </div>
    </Specimen>
  )
}

const filters = ["무료", "실습", "자막"]
const lessons = [
  { title: "색상 고르기", features: ["무료", "자막"] },
  { title: "화면 배치하기", features: ["무료", "실습"] },
  { title: "아이콘 그리기", features: ["실습", "자막"] },
]

const filterSource = source(
  "LessonFilters",
  `import { RotateCcw } from "lucide-react"
import { Button } from "${base}/controls/button"
import { SearchEmpty } from "${base}/controls/empty-state"
import { FilterChip } from "${base}/controls/filter-chip"
import styles from "${base}/components/reaction-examples.module.css"`,
  `  const filters = ${JSON.stringify(filters)}
  const lessons = [
${lessons.map((lesson) => "    " + JSON.stringify(lesson)).join(",\n")}
  ]
  const [selected, setSelected] = useState<string[]>([])
  const results = lessons.filter((lesson) =>
    selected.every((filter) => lesson.features.includes(filter))
  )
  return (
    <PreviewSurface>
      <div className={styles.lessons}>
        <div className={styles.filters} role="group" aria-label="강의 필터">
          <Button type="button" variant="weak" color="dark" size="icon"
            aria-label="필터 초기화" aria-disabled={!selected.length}
            onClick={() => setSelected([])}>
            <RotateCcw size={18} aria-hidden />
          </Button>
          {filters.map((filter) => (
            <FilterChip key={filter} pressed={selected.includes(filter)}
              onPressedChange={(on) => setSelected((old) =>
                on ? [...old, filter] : old.filter((item) => item !== filter)
              )}>
              {filter}
            </FilterChip>
          ))}
        </div>
        {results.length ? (
          <ul className={styles.results} aria-live="polite">
            {results.map(({ title, features }) => (
              <li key={title}>{title}<span>{features.join(" · ")}</span></li>
            ))}
          </ul>
        ) : (
          <SearchEmpty description="조건을 하나씩 해제해 보세요." />
        )}
      </div>
    </PreviewSurface>
  )`
)

function LessonFilters() {
  const [selected, setSelected] = useState<string[]>([])
  const results = lessons.filter((lesson) =>
    selected.every((filter) => lesson.features.includes(filter))
  )
  return (
    <Specimen source={filterSource}>
      <div className={styles.lessons}>
        <div className={styles.filters} role="group" aria-label="강의 필터">
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="icon"
            aria-label="필터 초기화"
            aria-disabled={!selected.length}
            onClick={() => setSelected([])}
          >
            <RotateCcw size={18} aria-hidden />
          </Button>
          {filters.map((filter) => (
            <FilterChip
              key={filter}
              pressed={selected.includes(filter)}
              onPressedChange={(on) =>
                setSelected((old) =>
                  on ? [...old, filter] : old.filter((item) => item !== filter)
                )
              }
            >
              {filter}
            </FilterChip>
          ))}
        </div>
        {results.length ? (
          <ul className={styles.results} aria-live="polite">
            {results.map(({ title, features }) => (
              <li key={title}>
                {title}
                <span>{features.join(" · ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <SearchEmpty description="조건을 하나씩 해제해 보세요." />
        )}
      </div>
    </Specimen>
  )
}

export function ToggleButtonExamples() {
  return (
    <>
      <section>
        <h2 id="example">선택과 해제</h2>
        <BookmarkExample />
      </section>
      <section>
        <h2 id="filter">필터 선택과 해제</h2>
        <p>‘무료’와 ‘실습’을 함께 고르면 무료 실습 강의만 보여요.</p>
        <LessonFilters />
      </section>
      <section>
        <h2 id="navigation">비활성 상태</h2>
        <p>공유 글의 북마크는 바꿀 수 없어요.</p>
        <DisabledExample />
      </section>
    </>
  )
}

const initial: Reaction[] = [
  { emoji: "👏", name: "박수", count: 3, mine: false },
  { emoji: "❤️", name: "하트", count: 2, mine: false },
  { emoji: "👍", name: "좋아요", count: 1, mine: false },
]

export function EmojiReactionButtonPreview() {
  const [reactions, setReactions] = useState(initial)
  return <ReactionBar reactions={reactions} onChange={setReactions} />
}

function Reactions({ mode }: { mode: "basic" | "add" | "cancel" }) {
  const [reactions, setReactions] = useState<Reaction[]>(
    mode === "basic"
      ? initial
      : mode === "add"
        ? initial.slice(0, 1)
        : [{ emoji: "🎉", name: "축하", count: 1, mine: true }]
  )
  const add = mode !== "basic"
  const code = source(
    "Reactions",
    `import { ReactionBar, type Reaction } from "${base}/controls/emoji-reaction-button"`,
    `  const [reactions, setReactions] = useState<Reaction[]>(${JSON.stringify(reactions)})
  return (
    <PreviewSurface>
      <ReactionBar reactions={reactions} onChange={setReactions} add={${add}} />
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <ReactionBar reactions={reactions} onChange={setReactions} add={add} />
    </Specimen>
  )
}

export function EmojiReactionButtonExamples() {
  return (
    <>
      <section>
        <h2 id="example">반응 남기기</h2>
        <p>파란 테두리는 내가 남긴 반응이에요.</p>
        <Reactions mode="basic" />
      </section>
      <section>
        <h2 id="usage">반응 추가</h2>
        <p>반응 추가를 누르고 ‘축하’처럼 이름으로 찾아보세요.</p>
        <Reactions mode="add" />
      </section>
      <section>
        <h2 id="navigation">반응 취소</h2>
        <p>
          내가 남긴 축하를 다시 누르면 반응이 사라져요. 반응 추가에서 다시 고를
          수 있어요.
        </p>
        <Reactions mode="cancel" />
      </section>
    </>
  )
}
