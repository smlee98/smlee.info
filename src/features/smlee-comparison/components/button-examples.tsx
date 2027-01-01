"use client"

import { Fragment, useEffect, useId, useRef, useState } from "react"
import { Save, SlidersHorizontal } from "lucide-react"

import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from "../controls"
import { ButtonGroup, SplitButton } from "../controls/button-group"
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
  ["success", "Success", "결제 후 영수증을 볼 때", "예약 내역을 확인할 때"],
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

const defaults = {
  label: "저장",
  variant: "fill",
  color: "primary",
  size: "lg",
  state: "default",
} as const

type ButtonOptions = {
  label: string
  variant: (typeof stylesByWeight)[number][0]
  color: (typeof colors)[number][0]
  size: "sm" | "md" | "lg"
  state: "default" | "loading" | "disabled"
}

function basicSource({ variant, color, size, state, label }: ButtonOptions) {
  const flag = state === "default" ? "" : " " + state
  const button = `<Button type="button" variant="${variant}" color="${color}" size="${size}"${flag}>
        {${JSON.stringify(label)}}
      </Button>`
  const example =
    color === "light"
      ? `<div style={{ background: "#004a9f", padding: 16, borderRadius: 18 }}>
        ${button.replaceAll("\n", "\n  ")}
      </div>`
      : button
  return `"use client"

${imports}

export function Example() {
  return (
    <PreviewSurface>
      ${example}
    </PreviewSurface>
  )
}`
}

function BasicButton() {
  const [options, setOptions] = useState<ButtonOptions>(defaults)
  const [expanded, setExpanded] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const panel = useId()
  const labelInput = useRef<HTMLInputElement>(null)
  const keyboardOpen = useRef(false)
  const { variant, color, size, state } = options
  const label = options.label.trim() || defaults.label

  useEffect(() => {
    if (!confirmed) return
    const timer = window.setTimeout(() => setConfirmed(false), 1400)
    return () => window.clearTimeout(timer)
  }, [confirmed])

  useEffect(() => {
    if (expanded && keyboardOpen.current) labelInput.current?.focus()
  }, [expanded])

  function change(next: Partial<ButtonOptions>) {
    setConfirmed(false)
    setOptions((current) => ({ ...current, ...next }))
  }

  return (
    <Specimen
      source={basicSource({ ...options, label })}
      tools={
        <button
          className={styles.optionsButton}
          type="button"
          aria-expanded={expanded}
          aria-controls={panel}
          onClick={(event) => {
            keyboardOpen.current = event.detail === 0
            setExpanded(!expanded)
          }}
        >
          <SlidersHorizontal size={16} aria-hidden />
          옵션 조절
        </button>
      }
    >
      <div className={styles.basic}>
        <div className={styles.preview} data-light={color === "light"}>
          <Button
            type="button"
            variant={variant}
            color={color}
            size={size}
            loading={state === "loading"}
            disabled={state === "disabled"}
            status={confirmed ? "success" : "idle"}
            onClick={() => setConfirmed(true)}
          >
            {label}
          </Button>
        </div>
        <div id={panel} hidden={!expanded} className={styles.options}>
          <label className={styles.label}>
            문구
            <Input
              ref={labelInput}
              aria-label="버튼 문구"
              value={options.label}
              placeholder={defaults.label}
              maxLength={40}
              onChange={(event) => change({ label: event.target.value })}
            />
          </label>
          <div>
            <span>스타일</span>
            <ToggleGroup
              type="single"
              aria-label="버튼 스타일"
              value={variant}
              onValueChange={(value) => {
                if (value === "fill" || value === "weak")
                  change({ variant: value })
              }}
            >
              {stylesByWeight.map(([value, name]) => (
                <ToggleGroupItem key={value} value={value}>
                  {name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div>
            <span>색상</span>
            <Select
              value={color}
              onValueChange={(value) => {
                const match = colors.find(([key]) => key === value)
                if (match) change({ color: match[0] })
              }}
            >
              <SelectTrigger aria-label="버튼 색상">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {colors.map(([value, name]) => (
                  <SelectItem key={value} value={value}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <span>크기</span>
            <Select
              value={size}
              onValueChange={(value) => {
                if (value === "sm" || value === "md" || value === "lg")
                  change({ size: value })
              }}
            >
              <SelectTrigger aria-label="버튼 크기">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sizes.slice(0, 3).map(([value, name]) => (
                  <SelectItem key={value} value={value}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <span>상태</span>
            <ToggleGroup
              type="single"
              aria-label="버튼 상태"
              value={state}
              onValueChange={(value) => {
                if (
                  value === "default" ||
                  value === "loading" ||
                  value === "disabled"
                )
                  change({ state: value })
              }}
            >
              <ToggleGroupItem value="default">기본</ToggleGroupItem>
              <ToggleGroupItem value="loading">로딩</ToggleGroupItem>
              <ToggleGroupItem value="disabled">비활성</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </div>
    </Specimen>
  )
}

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
  const [hint, setHint] = useState<string>()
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
      <p role="status" className={styles.hint}>
        {loading
          ? "로딩 중에는 버튼을 다시 누를 수 없어요."
          : disabled
            ? "필수 항목을 채울 때까지 버튼을 비활성화해요."
            : (hint ?? "버튼을 눌러 어울리는 동작을 확인해 보세요.")}
      </p>
      <Specimen
        source={source}
        tools={
          <ToggleGroup
            type="single"
            aria-label="버튼 상태"
            value={state}
            onValueChange={(value) => {
              if (value) {
                setState(value)
                setHint(undefined)
              }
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

const groupSource = `"use client"

import { useState } from "react"
${imports}
import { ButtonGroup } from "@/features/smlee-comparison/controls/button-group"
import styles from "@/features/smlee-comparison/components/button-examples.module.css"

export function DayNavigation() {
  const [day, setDay] = useState(() => new Date())

  function move(delta: number) {
    setDay((current) => {
      const next = new Date(current)
      next.setDate(next.getDate() + delta)
      return next
    })
  }

  return (
    <PreviewSurface>
      <div className={styles.actions}>
        <p role="status" suppressHydrationWarning>
          {day.toLocaleDateString("ko-KR", { dateStyle: "full" })}
        </p>
        <ButtonGroup aria-label="날짜 이동">
          <Button type="button" variant="weak" color="dark" size="md" onClick={() => move(-1)}>
            이전
          </Button>
          <Button type="button" variant="weak" color="dark" size="md" onClick={() => setDay(new Date())}>
            오늘
          </Button>
          <Button type="button" variant="weak" color="dark" size="md" onClick={() => move(1)}>
            다음
          </Button>
        </ButtonGroup>
      </div>
    </PreviewSurface>
  )
}`

function DayNavigation() {
  const [day, setDay] = useState(() => new Date())

  function move(delta: number) {
    setDay((current) => {
      const next = new Date(current)
      next.setDate(next.getDate() + delta)
      return next
    })
  }

  return (
    <Specimen source={groupSource}>
      <div className={styles.actions}>
        <p role="status" suppressHydrationWarning>
          {day.toLocaleDateString("ko-KR", { dateStyle: "full" })}
        </p>
        <ButtonGroup aria-label="날짜 이동">
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="md"
            onClick={() => move(-1)}
          >
            이전
          </Button>
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="md"
            onClick={() => setDay(new Date())}
          >
            오늘
          </Button>
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="md"
            onClick={() => move(1)}
          >
            다음
          </Button>
        </ButtonGroup>
      </div>
    </Specimen>
  )
}

const splitSource = `"use client"

import { useState } from "react"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"
import { SplitButton } from "@/features/smlee-comparison/controls/button-group"
import styles from "@/features/smlee-comparison/components/button-examples.module.css"

export function SaveDraft() {
  const [message, setMessage] = useState("")
  return (
    <PreviewSurface>
      <div className={styles.actions}>
        <p role="status">{message || "봄의 기록"}</p>
        <SplitButton
          menuLabel="다른 저장 방식"
          onClick={() => setMessage("초안을 저장했어요.")}
          actions={[
            { label: "사본으로 저장", onSelect: () => setMessage("사본을 만들었어요.") },
            { label: "보관함에 저장", onSelect: () => setMessage("보관함에 저장했어요.") },
          ]}
        >
          저장
        </SplitButton>
      </div>
    </PreviewSurface>
  )
}`

function SaveDraft() {
  const [message, setMessage] = useState("")
  return (
    <Specimen source={splitSource}>
      <div className={styles.actions}>
        <p role="status">{message || "봄의 기록"}</p>
        <SplitButton
          menuLabel="다른 저장 방식"
          onClick={() => setMessage("초안을 저장했어요.")}
          actions={[
            {
              label: "사본으로 저장",
              onSelect: () => setMessage("사본을 만들었어요."),
            },
            {
              label: "보관함에 저장",
              onSelect: () => setMessage("보관함에 저장했어요."),
            },
          ]}
        >
          저장
        </SplitButton>
      </div>
    </Specimen>
  )
}

export function ButtonExamples() {
  return (
    <>
      <section>
        <h2 id="basic">기본 사용법</h2>
        <BasicButton />
      </section>
      <section>
        <h2 id="example">스타일과 색상</h2>
        <Variants />
      </section>
      <LinkExamples />
      <section>
        <h2 id="size">크기</h2>
        <p>
          작은 버튼도 터치 영역을 44px 이상 확보해요. 아이콘만 쓸 때는 동작을
          설명하는 이름을 붙여요.
        </p>
        <Sizes />
      </section>
      <section>
        <h2 id="usage">버튼 조합</h2>
        <NotificationChoice />
        <p>
          버튼 이름은 ‘확인’보다 ‘알림 받기’처럼 누른 결과를 알 수 있게 써요.
        </p>
      </section>
      <section>
        <h2 id="group">작업 버튼 묶음</h2>
        <p>하루씩 이동하거나 ‘오늘’을 눌러 바로 돌아와요.</p>
        <DayNavigation />
      </section>
      <section>
        <h2 id="split">분할 버튼</h2>
        <p>
          ‘저장’은 초안을 저장해요. 화살표를 누르면 다른 방식을 고를 수 있어요.
        </p>
        <SaveDraft />
      </section>
    </>
  )
}
