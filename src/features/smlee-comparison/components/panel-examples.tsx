"use client"

import { useId, useState } from "react"
import { PanelBottom, PanelRight } from "lucide-react"

import { Button, Input } from "../controls"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../controls/alert-dialog"
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalTitle,
  ModalTrigger,
} from "../controls/modal"
import surface from "../controls/panels.module.css"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "../controls/sheet"
import styles from "./panel-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function source(name: string, imports: string, content: string) {
  const styleImport = content.includes("styles.")
    ? `import styles from "${base}/components/panel-examples.module.css"\n`
    : ""
  return `"use client"

import { Button } from "${base}/controls"
import { PreviewSurface } from "${base}/components/specimen"
${styleImport}${imports}

export function ${name}() {
${content}
}`
}

function ConfirmModal() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant="weak" size="md" type="button">
          저장 결과 보기
        </Button>
      </ModalTrigger>
      <ModalContent>
        <ModalTitle>기록을 저장했어요</ModalTitle>
        <ModalDescription>
          ‘봄의 기록’은 내 서재에서 다시 볼 수 있어요.
        </ModalDescription>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="fill" size="md" type="button">
              확인
            </Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

const modalImport = `import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalTitle, ModalTrigger } from "${base}/controls/modal"`

const confirmCode = source(
  "Confirmation",
  modalImport,
  `  return (
    <PreviewSurface>
      <Modal>
        <ModalTrigger asChild>
          <Button variant="weak" size="md" type="button">
            저장 결과 보기
          </Button>
        </ModalTrigger>
        <ModalContent>
          <ModalTitle>기록을 저장했어요</ModalTitle>
          <ModalDescription>‘봄의 기록’은 내 서재에서 다시 볼 수 있어요.</ModalDescription>
          <ModalFooter>
            <ModalClose asChild>
              <Button variant="fill" size="md" type="button">확인</Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </PreviewSurface>
  )`
)

function EditTitle() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("봄의 기록")
  const [draft, setDraft] = useState(title)
  const [invalid, setInvalid] = useState(false)

  function changeOpen(next: boolean) {
    if (next) {
      setDraft(title)
      setInvalid(false)
    }
    setOpen(next)
  }

  const code = source(
    "EditTitle",
    `import { useId, useState } from "react"
import { Input } from "${base}/controls"
${modalImport}`,
    `  const id = useId()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(${JSON.stringify(title)})
  const [draft, setDraft] = useState(title)
  const [invalid, setInvalid] = useState(false)

  function changeOpen(next: boolean) {
    if (next) {
      setDraft(title)
      setInvalid(false)
    }
    setOpen(next)
  }

  return (
    <PreviewSurface>
      <div className={styles.example}>
        <span role="status">{title}</span>
        <Modal open={open} onOpenChange={changeOpen}>
          <ModalTrigger asChild>
            <Button variant="weak" size="md" type="button">제목 편집</Button>
          </ModalTrigger>
          <ModalContent>
            <ModalTitle>제목 편집</ModalTitle>
            <ModalDescription>내 서재에 표시할 제목을 입력해 주세요.</ModalDescription>
            <form onSubmit={(event) => {
              event.preventDefault()
              if (!draft.trim()) {
                setInvalid(true)
                event.currentTarget.querySelector("input")?.focus()
                return
              }
              setTitle(draft.trim())
              setOpen(false)
            }}>
              <div className={styles.field}>
                <label htmlFor={id}>제목</label>
                <Input id={id} value={draft} maxLength={40} aria-invalid={invalid}
                  aria-describedby={invalid ? id + "-error" : undefined}
                  onChange={(event) => {
                    setDraft(event.target.value)
                    setInvalid(false)
                  }} />
                {invalid && <span id={id + "-error"} role="alert">제목을 입력해 주세요.</span>}
              </div>
              <ModalFooter>
                <ModalClose asChild>
                  <Button variant="weak" color="dark" size="md" type="button">취소</Button>
                </ModalClose>
                <Button variant="fill" size="md" type="submit">저장</Button>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
      </div>
    </PreviewSurface>
  )`
  )

  return (
    <Specimen source={code}>
      <div className={styles.example}>
        <span role="status">{title}</span>
        <Modal open={open} onOpenChange={changeOpen}>
          <ModalTrigger asChild>
            <Button variant="weak" size="md" type="button">
              제목 편집
            </Button>
          </ModalTrigger>
          <ModalContent>
            <ModalTitle>제목 편집</ModalTitle>
            <ModalDescription>
              내 서재에 표시할 제목을 입력해 주세요.
            </ModalDescription>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                if (!draft.trim()) {
                  setInvalid(true)
                  event.currentTarget.querySelector("input")?.focus()
                  return
                }
                setTitle(draft.trim())
                setOpen(false)
              }}
            >
              <div className={styles.field}>
                <label htmlFor={id}>제목</label>
                <Input
                  id={id}
                  value={draft}
                  maxLength={40}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? id + "-error" : undefined}
                  onChange={(event) => {
                    setDraft(event.target.value)
                    setInvalid(false)
                  }}
                />
                {invalid && (
                  <span id={id + "-error"} role="alert">
                    제목을 입력해 주세요.
                  </span>
                )}
              </div>
              <ModalFooter>
                <ModalClose asChild>
                  <Button variant="weak" color="dark" size="md" type="button">
                    취소
                  </Button>
                </ModalClose>
                <Button variant="fill" size="md" type="submit">
                  저장
                </Button>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
      </div>
    </Specimen>
  )
}

function DeleteDraft() {
  const [removed, setRemoved] = useState(false)
  const code = source(
    "DeleteDraft",
    `import { useState } from "react"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "${base}/controls/alert-dialog"`,
    `  const [removed, setRemoved] = useState(${removed})
  return (
    <PreviewSurface>
      <div className={styles.example}>
        <span role="status">{removed ? "초안을 삭제했어요." : "봄의 기록"}</span>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="weak" size="md" color={removed ? "primary" : "danger"}>
              {removed ? "초안 복원" : "초안 삭제"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>{removed ? "초안을 복원할까요?" : "‘봄의 기록’을 삭제할까요?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {removed ? "‘봄의 기록’을 초안 목록에 다시 넣어요." : "삭제한 초안은 다시 복원할 수 있어요."}
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Button type="button" variant="weak" color="dark" size="md">취소</Button>
              </AlertDialogCancel>
              <AlertDialogAction>
                <Button type="button" variant="fill" color={removed ? "primary" : "danger"} size="md"
                  onClick={() => setRemoved(!removed)}>{removed ? "복원" : "삭제"}</Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.example}>
        <span role="status">
          {removed ? "초안을 삭제했어요." : "봄의 기록"}
        </span>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="weak"
              size="md"
              color={removed ? "primary" : "danger"}
            >
              {removed ? "초안 복원" : "초안 삭제"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>
              {removed ? "초안을 복원할까요?" : "‘봄의 기록’을 삭제할까요?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {removed
                ? "‘봄의 기록’을 초안 목록에 다시 넣어요."
                : "삭제한 초안은 다시 복원할 수 있어요."}
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Button type="button" variant="weak" color="dark" size="md">
                  취소
                </Button>
              </AlertDialogCancel>
              <AlertDialogAction>
                <Button
                  type="button"
                  variant="fill"
                  color={removed ? "primary" : "danger"}
                  size="md"
                  onClick={() => setRemoved(!removed)}
                >
                  {removed ? "복원" : "삭제"}
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Specimen>
  )
}

export function ModalExamples() {
  return (
    <>
      <section>
        <h2 id="example">기본 확인</h2>
        <p>닫으면 모달을 연 버튼으로 초점이 돌아가요.</p>
        <Specimen source={confirmCode}>
          <ConfirmModal />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">내용 편집</h2>
        <p>
          제목을 바꾸고 취소해 보세요. 저장을 눌러야 바뀐 제목이 목록에
          반영돼요.
        </p>
        <EditTitle />
      </section>
      <section>
        <h2 id="navigation">삭제 확인</h2>
        <p>
          삭제할 항목의 이름을 보여주고 취소에 먼저 초점을 둬요. 삭제한 초안은
          다시 복원할 수 있어요.
        </p>
        <DeleteDraft />
      </section>
    </>
  )
}

const sheets = {
  visit: {
    title: "방문 안내",
    trigger: "이용 시간 보기",
    description: undefined,
    rows: [
      ["평일", "오전 9시 – 오후 8시"],
      ["주말", "오전 10시 – 오후 6시"],
      ["휴관", "매주 월요일"],
    ],
  },
  rooms: {
    title: "자료실 안내",
    trigger: "자료실 보기",
    description: undefined,
    rows: [
      "문학",
      "예술",
      "여행",
      "건축",
      "생태",
      "음악",
      "역사",
      "과학",
      "요리",
      "운동",
      "사진",
      "영화",
    ].map((name, index) => [name, Math.floor(index / 3) + 1 + "층"]),
  },
  receipt: {
    title: "대여 영수증",
    trigger: "영수증 보기",
    description: "도서 3권을 빌렸어요.",
    rows: [
      ["도시의 새", "1권"],
      ["산책의 기록", "1권"],
      ["나무와 숲", "1권"],
      ["대여일", "5월 8일"],
      ["반납일", "5월 22일"],
    ],
  },
}

type Kind = keyof typeof sheets

function SheetExample({ kind }: { kind: Kind }) {
  const [open, setOpen] = useState(false)
  const { title, trigger, description, rows } = sheets[kind]
  const side = kind === "receipt" ? "right" : "bottom"
  const Icon = side === "right" ? PanelRight : PanelBottom
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="weak" size="md" type="button">
          <Icon aria-hidden />
          {trigger}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={side}
        resizable={kind === "rooms"}
        {...(!description && { "aria-describedby": undefined })}
        onDismiss={() => setOpen(false)}
      >
        <div className={styles.heading}>
          <SheetTitle>{title}</SheetTitle>
          <SheetClose asChild>
            <Button variant="weak" color="dark" size="sm" type="button">
              닫기
            </Button>
          </SheetClose>
        </div>
        {description && <SheetDescription>{description}</SheetDescription>}
        <ul className={styles.details} tabIndex={0} aria-label={title}>
          {rows.map(([name, value]) => (
            <li key={name}>
              <span>{name}</span>
              <span>{value}</span>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  )
}

function sheetCode(kind: Kind) {
  const { title, trigger, description, rows } = sheets[kind]
  const side = kind === "receipt" ? "right" : "bottom"
  const icon = side === "right" ? "PanelRight" : "PanelBottom"
  return source(
    "SheetExample",
    `import { useState } from "react"
import { ${icon} } from "lucide-react"
import { Sheet, SheetTrigger, SheetContent, SheetTitle${description ? ", SheetDescription" : ""}, SheetClose } from "${base}/controls/sheet"`,
    `  const [open, setOpen] = useState(false)
  const rows = [
${rows.map((row) => "    " + JSON.stringify(row) + ",").join("\n")}
  ]
  return (
    <PreviewSurface>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="weak" size="md" type="button">
            <${icon} aria-hidden />${trigger}
          </Button>
        </SheetTrigger>
        <SheetContent side="${side}" resizable={${kind === "rooms"}}${description ? "" : " aria-describedby={undefined}"} onDismiss={() => setOpen(false)}>
          <div className={styles.heading}>
            <SheetTitle>${title}</SheetTitle>
            <SheetClose asChild>
              <Button variant="weak" color="dark" size="sm" type="button">닫기</Button>
            </SheetClose>
          </div>
          ${description ? `<SheetDescription>${description}</SheetDescription>` : ""}
          <ul className={styles.details} tabIndex={0} aria-label="${title}">
            {rows.map(([name, value]) => (
              <li key={name}><span>{name}</span><span>{value}</span></li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </PreviewSurface>
  )`
  )
}

export function ModalPreview() {
  return (
    <div className={styles.stage} data-stage="modal" inert>
      <div className={surface.panel}>
        <div className={surface.title}>기록을 저장했어요</div>
        <div className={surface.description}>내 서재에서 볼 수 있어요.</div>
        <Button variant="fill" size="md" type="button">
          확인
        </Button>
      </div>
    </div>
  )
}

export function SheetPreview() {
  return (
    <div className={styles.stage} data-stage="sheet" data-sheet inert>
      <div className={surface.panel}>
        <span className={styles.handle} />
        <div className={surface.title}>이용 시간</div>
        <div className={surface.description}>평일 오전 9시 – 오후 8시</div>
        <Button variant="weak" size="md" type="button">
          닫기
        </Button>
      </div>
    </div>
  )
}

export function SheetExamples() {
  return (
    <>
      <section>
        <h2 id="example">하단 시트</h2>
        <p>손잡이를 아래로 끌어도 시트를 닫을 수 있어요.</p>
        <Specimen source={sheetCode("visit")}>
          <SheetExample kind="visit" />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">높이 조절</h2>
        <p>
          손잡이를 위로 끌거나 누르면 시트가 펼쳐져요. 긴 목록은 안쪽에서
          스크롤해요.
        </p>
        <Specimen source={sheetCode("rooms")}>
          <SheetExample kind="rooms" />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">옆에서 열기</h2>
        <p>영수증처럼 세로로 긴 내용은 오른쪽에서 열어 확인해요.</p>
        <Specimen source={sheetCode("receipt")}>
          <SheetExample kind="receipt" />
        </Specimen>
      </section>
    </>
  )
}
