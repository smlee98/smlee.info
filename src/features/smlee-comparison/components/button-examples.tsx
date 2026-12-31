"use client"

import { Fragment, useEffect, useRef, useState } from "react"
import { Save } from "lucide-react"

import { Button, ToggleGroup, ToggleGroupItem } from "../controls"
import styles from "./button-examples.module.css"
import { LinkExamples } from "./link-examples"
import { Specimen } from "./specimen"

const stylesByWeight = [
  ["fill", "Fill"],
  ["weak", "Weak"],
] as const

const colors = [
  ["primary", "Primary", "글을 발행할 때", "초안을 저장할 때"],
  ["dark", "Dark", "변경한 설정을 적용할 때", "설정을 초기화할 때"],
  [
    "success",
    "Success",
    "결제 완료를 알리고 영수증 보기를 안내할 때",
    "예약 완료 화면에서 내역 확인을 안내할 때",
  ],
  ["danger", "Danger", "파일을 영구 삭제할 때", "목록에서 항목을 제거할 때"],
  [
    "light",
    "Light",
    "파란 배경에서 가입을 권할 때",
    "파란 배경에서 도움말을 열 때",
  ],
] as const

const sizes = [
  ["sm", "Small", 36],
  ["md", "Medium", 44],
  ["lg", "Large", 56],
  ["icon-sm", "Icon Small", "36×36"],
  ["icon", "Icon Medium", "44×44"],
  ["icon-lg", "Icon Large", "56×56"],
] as const

const imports = `import { Button } from "@/features/smlee-comparison/controls"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"`

function buttonSource(
  name: string,
  examples: string[],
  layout: "matrix" | "sizes"
) {
  return `"use client"

${layout === "sizes" ? 'import { Save } from "lucide-react"\n' : ""}${imports}
import styles from "@/features/smlee-comparison/components/button-examples.module.css"

export function ${name}() {
  return (
    <PreviewSurface>
      <div className={styles.${layout}}>
${examples.join("\n")}
      </div>
    </PreviewSurface>
  )
}`
}

function Variants() {
  const [state, setState] = useState("default")
  const [hint, setHint] = useState(
    "각 버튼을 눌러 어떤 동작에 어울리는지 확인해 보세요."
  )
  const loading = state === "loading"
  const disabled = state === "disabled"
  const flag = loading ? " loading" : disabled ? " disabled" : ""
  const source = buttonSource(
    "ButtonColors",
    stylesByWeight.flatMap(([variant, name]) => [
      `        <span>${name}</span>`,
      ...colors.map(
        ([color, label]) =>
          `        <Button type="button" direction="1" variant="${variant}" color="${color}" aria-label="${name} ${label}"${flag}>
          ${label}
        </Button>`
      ),
    ]),
    "matrix"
  )

  return (
    <>
      <Specimen
        source={source}
        tools={
          <ToggleGroup
            type="single"
            aria-label="버튼 상태"
            value={state}
            onValueChange={(value) => {
              if (value) setState(value)
            }}
          >
            <ToggleGroupItem value="default">기본</ToggleGroupItem>
            <ToggleGroupItem value="loading">로딩</ToggleGroupItem>
            <ToggleGroupItem value="disabled">비활성</ToggleGroupItem>
          </ToggleGroup>
        }
      >
        <div className={styles.matrix}>
          {stylesByWeight.map(([variant, name]) => (
            <Fragment key={variant}>
              <span>{name}</span>
              {colors.map(([color, label, strong, subtle]) => (
                <Button
                  key={color}
                  type="button"
                  direction="1"
                  variant={variant}
                  color={color}
                  aria-label={name + " " + label}
                  loading={loading}
                  disabled={disabled}
                  onClick={() =>
                    setHint(
                      `${name} ${label} · ${variant === "fill" ? strong : subtle} 써요.`
                    )
                  }
                >
                  {label}
                </Button>
              ))}
            </Fragment>
          ))}
        </div>
      </Specimen>
      <p role="status" className={styles.hint}>
        {loading
          ? "로딩은 요청을 처리하는 동안 보여줘요. 처리가 끝날 때까지 다시 누를 수 없어요."
          : disabled
            ? "비활성은 필수 항목을 채우기 전처럼 아직 실행할 수 없는 동작에 써요."
            : hint}
      </p>
    </>
  )
}

function Sizes() {
  const source = buttonSource(
    "ButtonSizes",
    sizes.map(
      ([size, name, height]) =>
        `        <div className={styles.example}>
          <Button type="button" direction="1" variant="fill" color="primary" size="${size}"${size.startsWith("icon") ? ' aria-label="저장"' : ""}>
            ${size.startsWith("icon") ? "<Save size={20} aria-hidden />" : "저장"}
          </Button>
          <span>${name} · ${height}px</span>
        </div>`
    ),
    "sizes"
  )
  return (
    <Specimen source={source}>
      <div className={styles.sizes}>
        {sizes.map(([size, name, height]) => (
          <div key={size} className={styles.example}>
            <Button
              type="button"
              direction="1"
              variant="fill"
              color="primary"
              size={size}
              aria-label={size.startsWith("icon") ? "저장" : undefined}
            >
              {size.startsWith("icon") ? (
                <Save size={20} aria-hidden />
              ) : (
                "저장"
              )}
            </Button>
            <span>
              {name} · {height}px
            </span>
          </div>
        ))}
      </div>
    </Specimen>
  )
}

const choices = [
  ["weak", "dark", "나중에", "다음에 다시 물어볼게요."],
  ["fill", "primary", "알림 받기", "새 글 알림을 켰어요."],
] as const

const choicesSource = `"use client"

import { useEffect, useRef, useState } from "react"
${imports}

export function NotificationChoice() {
  const [message, setMessage] = useState("")
  const focus = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState("")

  useEffect(() => {
    if (selected) focus.current?.focus()
  }, [message, selected])

  return (
    <PreviewSurface>
      <div style={{ textAlign: "center" }}>
        <p role="status">{message || "새 글 알림을 받을까요?"}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 20 }}>
          {message ? (
            <Button ref={focus} type="button" direction="1" variant="weak" color="dark" onClick={() => setMessage("")}>
              다시 선택
            </Button>
          ) : (
            <>
${choices
  .map(
    ([variant, color, label, message]) => `              <Button
                ref={selected === "${variant}" ? focus : undefined}
                type="button"
                direction="1"
                variant="${variant}"
                color="${color}"
                onClick={() => {
                  setSelected("${variant}")
                  setMessage("${message}")
                }}
              >
                ${label}
              </Button>`
  )
  .join("\n")}
            </>
          )}
        </div>
      </div>
    </PreviewSurface>
  )
}`

function NotificationChoice() {
  const [message, setMessage] = useState("")
  const focus = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState("")

  useEffect(() => {
    if (selected) focus.current?.focus()
  }, [message, selected])

  return (
    <Specimen source={choicesSource}>
      <div className={styles.choice}>
        <p role="status">{message || "새 글 알림을 받을까요?"}</p>
        <div>
          {message ? (
            <Button
              ref={focus}
              type="button"
              direction="1"
              variant="weak"
              color="dark"
              onClick={() => setMessage("")}
            >
              다시 선택
            </Button>
          ) : (
            choices.map(([variant, color, label, result]) => (
              <Button
                key={variant}
                ref={selected === variant ? focus : undefined}
                type="button"
                direction="1"
                variant={variant}
                color={color}
                onClick={() => {
                  setSelected(variant)
                  setMessage(result)
                }}
              >
                {label}
              </Button>
            ))
          )}
        </div>
      </div>
    </Specimen>
  )
}

export function ButtonExamples() {
  return (
    <>
      <section>
        <h2 id="example">스타일과 색상</h2>
        <p>
          Fill은 진한 색으로 주요 동작을 강조해요. Weak는 옅은 색으로 보조
          동작을 보여줘요.
        </p>
        <Variants />
      </section>
      <LinkExamples />
      <section>
        <h2 id="size">크기</h2>
        <p>
          아이콘만 보여줄 때는 버튼에 ‘저장’처럼 동작을 설명하는 이름을 붙여요.
        </p>
        <Sizes />
        <p>
          목록 안에서는 작은 버튼을, 화면 하단의 주요 동작에는 큰 버튼을 써요.
          작은 버튼도 손가락으로 누를 수 있도록 높이 44px의 터치 영역을
          확보해요.
        </p>
      </section>
      <section>
        <h2 id="usage">버튼 조합</h2>
        <NotificationChoice />
        <p>
          선택지가 두 개라면 ‘알림 받기’처럼 결과를 알려주는 문구를 써요.
          ‘나중에’는 옆에 두고 배경색을 옅게 해요.
        </p>
      </section>
    </>
  )
}
