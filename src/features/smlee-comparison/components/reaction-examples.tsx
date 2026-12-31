"use client"

import { useState } from "react"
import { Bookmark } from "lucide-react"

import { ReactionBar, type Reaction } from "../controls/emoji-reaction-button"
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

export function ToggleButtonExamples() {
  return (
    <>
      <section>
        <h2 id="example">선택과 해제</h2>
        <p>북마크를 누르면 기호가 채워져요. 다시 누르면 해제돼요.</p>
        <BookmarkExample />
      </section>
      <section>
        <h2 id="navigation">비활성 상태</h2>
        <p>공유 글은 현재 선택을 보여주고 변경은 막아요.</p>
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
        <p>
          박수를 누르면 3명에서 4명으로 늘어요. 내 반응에는 파란 테두리가
          생겨요.
        </p>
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
