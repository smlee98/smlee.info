"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { X } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  noticeIcons,
} from "../controls/alert"
import { Button } from "../controls/button"
import { ConfirmDelete } from "../controls/confirm-delete"
import notice from "../controls/notices.module.css"
import { ToastProvider, useToast } from "../controls/toast"
import styles from "./notice-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"

function source(name: string, imports: string, body: string) {
  return `"use client"

import { ${body.includes("useLayoutEffect(") ? "useLayoutEffect, " : ""}${body.includes("useRef<") ? "useRef, " : ""}useState } from "react"
import { Button } from "${path}/controls/button"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/notice-examples.module.css"
${imports}

export function ${name}() {
${body}
}`
}

const toastImport = `import { ToastProvider, useToast } from "${path}/controls/toast"`
const alertImport = `import { Alert, AlertTitle, AlertDescription } from "${path}/controls/alert"`

export function ToastPreview() {
  const Icon = noticeIcons.success
  return (
    <div className={notice.toast} data-slot="toast" data-tone="success">
      <div className={notice.message}>
        <Icon aria-hidden size={19} />
        <span>저장했어요.</span>
      </div>
      <span className={notice.close}>
        <X size={17} aria-hidden />
      </span>
    </div>
  )
}

export function AlertPreview() {
  return (
    <div className={styles.preview}>
      <Alert variant="info">
        <AlertTitle>예약 안내</AlertTitle>
        <AlertDescription>오전 11시 방문</AlertDescription>
      </Alert>
    </div>
  )
}

const results = [
  ["success", "성공", "저장했어요.", "success"],
  ["danger", "위험", "저장하지 못했어요.", "danger"],
  ["info", "안내", "임시 저장 중이에요.", "dark"],
] as const

function toastSource(name: string, body: string, imports = toastImport) {
  return source(
    name,
    imports,
    "  return <ToastProvider><Sample /></ToastProvider>\n}\n\nfunction Sample() {\n  const show = useToast()\n" +
      body
  )
}

function ResultExample() {
  const show = useToast()
  const code = toastSource(
    "Results",
    `  const results = ${JSON.stringify(results)} as const
  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <div className={styles.tools}>
          {results.map(([tone, label, message, color]) => (
            <Button key={label} type="button" variant="weak" color={color} size="sm"
              onClick={(event) => show({ origin: event.currentTarget, tone, message })}>
              {label}
            </Button>
          ))}
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <div className={styles.tools}>
          {results.map(([tone, label, message, color]) => (
            <Button
              key={label}
              type="button"
              variant="weak"
              color={color}
              size="sm"
              onClick={(event) =>
                show({ origin: event.currentTarget, tone, message })
              }
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </Specimen>
  )
}
function UndoExample() {
  const show = useToast()
  const [removed, setRemoved] = useState(false)
  const cancel = useRef<(() => void) | null>(null)
  const action = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  function add() {
    cancel.current?.()
    restoreFocus.current = true
    setRemoved(false)
  }

  function remove() {
    restoreFocus.current = true
    setRemoved(true)
  }

  useLayoutEffect(() => {
    if (!restoreFocus.current || !action.current) return
    restoreFocus.current = false
    action.current.focus({ preventScroll: true })
    if (!removed) return
    cancel.current = show({
      origin: action.current,
      message: "북마크를 삭제했어요.",
      duration: 6000,
      onUndo: add,
    })
  }, [removed, show])
  const code = toastSource(
    "UndoExample",
    `  const [removed, setRemoved] = useState(${removed})
  const cancel = useRef<(() => void) | null>(null)
  const action = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  function add() {
    cancel.current?.()
    restoreFocus.current = true
    setRemoved(false)
  }

  function remove() {
    restoreFocus.current = true
    setRemoved(true)
  }

  useLayoutEffect(() => {
    if (!restoreFocus.current || !action.current) return
    restoreFocus.current = false
    action.current.focus({ preventScroll: true })
    if (!removed) return
    cancel.current = show({
      origin: action.current,
      message: "북마크를 삭제했어요.",
      duration: 6000,
      onUndo: add,
    })
  }, [removed, show])
  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <div className={styles.row}>
          <span>{removed ? "북마크가 없어요." : "디자인 기준"}</span>
          {removed ? (
            <Button ref={action} type="button" variant="weak" color="dark" size="sm" onClick={add}>
              다시 추가
            </Button>
          ) : (
            <ConfirmDelete
              title="‘디자인 기준’ 북마크를 삭제할까요?"
              description="북마크 목록에서 ‘디자인 기준’이 사라져요."
              onConfirm={remove}
            >
              <Button ref={action} type="button" variant="weak" color="dark" size="sm">
                삭제
              </Button>
            </ConfirmDelete>
          )}
        </div>
      </div>
    </PreviewSurface>
  )`,
    toastImport +
      `
import { ConfirmDelete } from "${path}/controls/confirm-delete"`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <div className={styles.row}>
          <span>{removed ? "북마크가 없어요." : "디자인 기준"}</span>
          {removed ? (
            <Button
              ref={action}
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              onClick={add}
            >
              다시 추가
            </Button>
          ) : (
            <ConfirmDelete
              title="‘디자인 기준’ 북마크를 삭제할까요?"
              description="북마크 목록에서 ‘디자인 기준’이 사라져요."
              onConfirm={remove}
            >
              <Button
                ref={action}
                type="button"
                variant="weak"
                color="dark"
                size="sm"
              >
                삭제
              </Button>
            </ConfirmDelete>
          )}
        </div>
      </div>
    </Specimen>
  )
}

function TimingExample() {
  const show = useToast()
  const code = toastSource(
    "TimingExample",
    `  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <Button type="button" variant="fill" size="md"
          onClick={(event) => show({ origin: event.currentTarget, message: "복사했어요." })}>
          알림 보기
        </Button>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <Button
          type="button"
          variant="fill"
          size="md"
          onClick={(event) =>
            show({ origin: event.currentTarget, message: "복사했어요." })
          }
        >
          알림 보기
        </Button>
      </div>
    </Specimen>
  )
}
export function ToastExamples() {
  return (
    <ToastProvider>
      <section>
        <h2 id="example">작업 결과</h2>
        <p>
          버튼을 여러 번 눌러 보세요. 새 알림이 아래에 쌓이고, 알림 위에
          포인터를 올리면 펼쳐져요.
        </p>
        <ResultExample />
      </section>
      <section>
        <h2 id="usage">실행 취소</h2>
        <p>
          북마크 삭제를 확인한 뒤 6초 안에 ‘실행 취소’를 누르면 원래 항목이
          돌아와요.
        </p>
        <UndoExample />
      </section>
      <section>
        <h2 id="navigation">표시 시간과 닫기</h2>
        <p>
          알림은 4초 뒤 사라져요. 마우스를 올리거나 초점을 두면 시간이 멈추고,
          닫기 버튼이나 Esc로 바로 닫을 수 있어요.
        </p>
        <TimingExample />
      </section>
    </ToastProvider>
  )
}

const notices = [
  ["info", "안내", "예약 안내", "방문 10분 전부터 입장할 수 있어요."],
  ["success", "성공", "예약 완료", "예약 내역에서 시간을 확인해요."],
  [
    "warning",
    "주의",
    "예약 시간 변경",
    "방문 전에 변경된 시간을 확인해 주세요.",
  ],
  [
    "danger",
    "위험",
    "예약 실패",
    "남은 자리가 없어요. 다른 시간을 골라 주세요.",
  ],
] as const

function ToneExample() {
  const [selected, setSelected] = useState(0)
  const [tone, , title, message] = notices[selected]
  const code = source(
    "ToneExample",
    alertImport,
    `  const notices = ${JSON.stringify(notices)} as const
  const [selected, setSelected] = useState(${selected})
  const [tone, , title, message] = notices[selected]
  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <div className={styles.tools}>
          {notices.map(([,label], index) => (
            <Button type="button" variant={index === selected ? "fill" : "weak"} color="dark" size="sm" key={label} aria-pressed={index === selected}
              onClick={() => setSelected(index)}>{label}</Button>
          ))}
        </div>
        <Alert variant={tone}>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <div className={styles.tools}>
          {notices.map(([, label], index) => (
            <Button
              type="button"
              key={label}
              variant={index === selected ? "fill" : "weak"}
              color="dark"
              size="sm"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              {label}
            </Button>
          ))}
        </div>
        <Alert variant={tone}>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      </div>
    </Specimen>
  )
}

function RecoveryExample() {
  const [changed, setChanged] = useState(false)
  const code = source(
    "RecoveryExample",
    `import { Alert, AlertTitle, AlertDescription, AlertAction } from "${path}/controls/alert"`,
    `  const [changed, setChanged] = useState(${changed})
  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <Alert variant={changed ? "success" : "danger"}>
          <AlertTitle>{changed ? "예약 완료" : "오전 10시 예약 마감"}</AlertTitle>
          <AlertDescription>
            {changed ? "오전 11시에 방문해 주세요." : "오전 11시는 예약할 수 있어요."}
          </AlertDescription>
          <AlertAction>
            <Button type="button" variant="weak" color="dark" size="sm" onClick={() => setChanged(!changed)}>
              {changed ? "예약 취소" : "11시 예약"}
            </Button>
          </AlertAction>
        </Alert>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <Alert variant={changed ? "success" : "danger"}>
          <AlertTitle>
            {changed ? "예약 완료" : "오전 10시 예약 마감"}
          </AlertTitle>
          <AlertDescription>
            {changed
              ? "오전 11시에 방문해 주세요."
              : "오전 11시는 예약할 수 있어요."}
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              onClick={() => setChanged(!changed)}
            >
              {changed ? "예약 취소" : "11시 예약"}
            </Button>
          </AlertAction>
        </Alert>
      </div>
    </Specimen>
  )
}

function LongExample() {
  const [expanded, setExpanded] = useState(true)
  const code = source(
    "LongExample",
    alertImport,
    `  const [expanded, setExpanded] = useState(${expanded})
  return (
    <PreviewSurface>
      <div className={styles.stage}>
        <Alert variant="warning">
          <AlertTitle>도서관 휴관 안내</AlertTitle>
          {expanded && (
            <AlertDescription>
              5월 3일부터 5일까지 시설 점검으로 도서관을 쉬어요.
              반납일이 휴관 기간과 겹치면 5월 6일까지 연장돼요.
            </AlertDescription>
          )}
        </Alert>
        <Button type="button" variant="weak" color="dark" size="sm"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "접기" : "자세히 보기"}
        </Button>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.stage}>
        <Alert variant="warning">
          <AlertTitle>도서관 휴관 안내</AlertTitle>
          {expanded && (
            <AlertDescription>
              5월 3일부터 5일까지 시설 점검으로 도서관을 쉬어요. 반납일이 휴관
              기간과 겹치면 5월 6일까지 연장돼요.
            </AlertDescription>
          )}
        </Alert>
        <Button
          type="button"
          variant="weak"
          color="dark"
          size="sm"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "접기" : "자세히 보기"}
        </Button>
      </div>
    </Specimen>
  )
}

export function AlertExamples() {
  return (
    <>
      <section>
        <h2 id="example">안내와 상태</h2>
        <p>예약 상황에 따라 제목과 설명이 어떻게 달라지는지 비교해 보세요.</p>
        <ToneExample />
      </section>
      <section>
        <h2 id="usage">Action</h2>
        <p>
          바로 할 수 있는 일이 있을 때만 AlertAction에 버튼을 넣어요. 예약이
          마감되면 다음 시간을 제안해요.
        </p>
        <RecoveryExample />
      </section>
      <section>
        <h2 id="navigation">긴 안내문</h2>
        <p>제목에 핵심을 담고 자세한 내용은 필요할 때 펼쳐 볼 수 있게 해요.</p>
        <LongExample />
      </section>
    </>
  )
}
