"use client"

import { useId, useState } from "react"
import { Bell, CircleCheck, Clock3 } from "lucide-react"

import { Button, RadioGroup, RadioGroupItem } from "../controls"
import { AvatarGroup, AvatarGroupCount, Portrait } from "../controls/avatar"
import { Badge } from "../controls/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../controls/card"
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalTitle,
  ModalTrigger,
} from "../controls/modal"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../controls/popover"
import first from "../portraits/portrait-1.svg"
import second from "../portraits/portrait-2.svg"
import third from "../portraits/portrait-3.svg"
import fourth from "../portraits/portrait-4.svg"
import fifth from "../portraits/portrait-5.svg"
import styles from "./identity-examples.module.css"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function source(name: string, imports: string, body: string) {
  return `"use client"

import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/identity-examples.module.css"
${imports}

export function ${name}() {
${body}
}`
}

const popoverImport = `import { useState } from "react"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "${base}/controls/popover"`
const portraitImport = `import first from "${base}/portraits/portrait-1.svg"`

function Profile() {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          className={styles.avatarButton}
          type="button"
          aria-label="윤하늘 프로필 보기"
        >
          <Portrait name="윤하늘" src={first.src} size="lg" />
          윤하늘
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="윤하늘 프로필">
        <div className={styles.profile}>
          <Portrait name="윤하늘" src={first.src} />
          <PopoverTitle>윤하늘</PopoverTitle>
        </div>
        <PopoverDescription>
          매주 토요일에 독서 모임을 진행해요.
        </PopoverDescription>
        <Button
          type="button"
          variant="weak"
          color="dark"
          size="sm"
          onClick={() => setOpen(false)}
        >
          닫기
        </Button>
      </PopoverContent>
    </Popover>
  )
}

const profileCode = source(
  "Profile",
  `import { Button } from "${base}/controls"
import { Portrait } from "${base}/controls/avatar"
import { PopoverDescription } from "${base}/controls/popover"
${popoverImport}
${portraitImport}`,
  `  const [open, setOpen] = useState(false)
  return (
    <PreviewSurface>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button className={styles.avatarButton} type="button" aria-label="윤하늘 프로필 보기">
            <Portrait name="윤하늘" src={first.src} size="lg" />
            윤하늘
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="윤하늘 프로필">
          <div className={styles.profile}>
            <Portrait name="윤하늘" src={first.src} />
            <PopoverTitle>윤하늘</PopoverTitle>
          </div>
          <PopoverDescription>매주 토요일에 독서 모임을 진행해요.</PopoverDescription>
        <Button type="button" variant="weak" color="dark" size="sm" onClick={() => setOpen(false)}>닫기</Button>
      </PopoverContent>
      </Popover>
    </PreviewSurface>
  )`
)

function Fallback() {
  const [retry, setRetry] = useState(false)
  const src = retry ? first.src : "data:image/svg+xml,invalid"
  const code = source(
    "Fallback",
    `import { useState } from "react"
import { Button } from "${base}/controls"
import { Portrait } from "${base}/controls/avatar"
${portraitImport}`,
    `  const [retry, setRetry] = useState(${retry})
  const src = retry ? first.src : "data:image/svg+xml,invalid"
  return (
    <PreviewSurface>
      <div className={styles.example}>
        <Portrait name="윤하늘" size="lg" src={src} />
        <span>윤하늘</span>
        <Button variant="weak" size="sm" type="button" onClick={() => setRetry(!retry)}>
          {retry ? "이미지 오류 보기" : "다시 불러오기"}
        </Button>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.example}>
        <Portrait name="윤하늘" size="lg" src={src} />
        <span>윤하늘</span>
        <Button
          variant="weak"
          size="sm"
          type="button"
          onClick={() => setRetry(!retry)}
        >
          {retry ? "이미지 오류 보기" : "다시 불러오기"}
        </Button>
      </div>
    </Specimen>
  )
}

const people = [
  ["윤하늘", first.src],
  ["김준호", second.src],
  ["이서연", third.src],
  ["박도윤", fourth.src],
  ["한수빈", fifth.src],
  ["정민지", undefined],
  ["최은호", undefined],
  ["김다현", undefined],
] as const

export function AvatarPreview({ compact = true }: { compact?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={styles.members} data-compact={compact}>
      {!compact && <span>독서 모임 · {people.length}명</span>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" aria-label={`참여자 ${people.length}명 보기`}>
            <AvatarGroup aria-hidden>
              {people.slice(0, 5).map(([name, src], index) => (
                <Portrait
                  key={name}
                  name={name}
                  src={src}
                  className={index > 2 ? styles.wide : undefined}
                />
              ))}
              <AvatarGroupCount className={styles.narrow}>
                +{people.length - 3}
              </AvatarGroupCount>
              <AvatarGroupCount className={styles.wide}>
                +{people.length - 5}
              </AvatarGroupCount>
            </AvatarGroup>
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="참여자 명단">
          <PopoverTitle>참여자 {people.length}명</PopoverTitle>
          <ul className={styles.roster}>
            {people.map(([name, src]) => (
              <li key={name}>
                <Portrait name={name} size="sm" src={src} />
                {name}
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="weak"
            color="dark"
            size="sm"
            onClick={() => setOpen(false)}
          >
            닫기
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  )
}

const portraitNames = ["first", "second", "third", "fourth", "fifth"]

const rosterCode = source(
  "Participants",
  `import { Button } from "${base}/controls"
import { AvatarGroup, AvatarGroupCount, Portrait } from "${base}/controls/avatar"
${popoverImport}
${portraitNames.map((photo, index) => `import ${photo} from "${base}/portraits/portrait-${index + 1}.svg"`).join("\n")}`,
  `  const [open, setOpen] = useState(false)
  const people = [
${people.map(([name, src], index) => `    ["${name}", ${src ? portraitNames[index] + ".src" : "undefined"}],`).join("\n")}
  ] as const
  return (
    <PreviewSurface>
      <div className={styles.members}>
        <span>독서 모임 · {people.length}명</span>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button type="button" aria-label={"참여자 " + people.length + "명 보기"}>
              <AvatarGroup aria-hidden>
                {people.slice(0, 5).map(([name, src], index) => <Portrait key={name} name={name} src={src} className={index > 2 ? styles.wide : undefined} />)}
                <AvatarGroupCount className={styles.narrow}>+{people.length - 3}</AvatarGroupCount>
                <AvatarGroupCount className={styles.wide}>+{people.length - 5}</AvatarGroupCount>
              </AvatarGroup>
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="참여자 명단">
            <PopoverTitle>참여자 {people.length}명</PopoverTitle>
            <ul className={styles.roster}>
              {people.map(([name, src]) => (
                <li key={name}><Portrait name={name} size="sm" src={src} />{name}</li>
              ))}
            </ul>
          <Button type="button" variant="weak" color="dark" size="sm" onClick={() => setOpen(false)}>닫기</Button>
      </PopoverContent>
        </Popover>
      </div>
    </PreviewSurface>
  )`
)

export function AvatarExamples() {
  return (
    <>
      <section>
        <h2 id="example">프로필 이미지</h2>
        <p>이미지나 이름을 눌러 모임 진행자를 확인해 보세요.</p>
        <Specimen source={profileCode}>
          <Profile />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">이미지가 없을 때</h2>
        <p>
          이미지를 불러오지 못하면 이름의 첫 글자를 보여줘요. 다시 불러오면
          이미지로 바뀌어요.
        </p>
        <Fallback />
      </section>
      <section>
        <h2 id="navigation">참여자 모음</h2>
        <p>
          좁은 화면에는 세 명, 넓은 화면에는 다섯 명을 보여줘요. 이미지나 숫자를
          누르면 전체 명단이 열려요.
        </p>
        <Specimen source={rosterCode}>
          <AvatarPreview compact={false} />
        </Specimen>
      </section>
    </>
  )
}

const badgeImport = `import { useState } from "react"
import { Button } from "${base}/controls"
import { Badge } from "${base}/controls/badge"`

function Status() {
  const [done, setDone] = useState(false)
  const code = source(
    "Status",
    `${badgeImport}
import { CircleCheck, Clock3 } from "lucide-react"`,
    `  const [done, setDone] = useState(${done})
  return (
    <PreviewSurface>
      <div className={styles.example}>
        <div className={styles.states}>
        <div className={styles.status}>
          <span>열람실 예약</span>
          <Badge>대기</Badge>
        </div>
        <div className={styles.status}>
          <span>도서 대여</span>
          <Badge tone={done ? "success" : "warning"} role="status">
            {done ? <CircleCheck aria-hidden /> : <Clock3 aria-hidden />}
            {done ? "대여 완료" : "검토 중"}
          </Badge>
        </div>
        <div className={styles.status}>
          <span>이용권</span>
          <Badge tone="danger">기한 만료</Badge>
        </div>
        </div>
        <Button type="button" size="sm" variant="weak" onClick={() => setDone(!done)}>
          {done ? "다시 검토" : "처리 완료"}
        </Button>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.example}>
        <div className={styles.states}>
          <div className={styles.status}>
            <span>열람실 예약</span>
            <Badge>대기</Badge>
          </div>
          <div className={styles.status}>
            <span>도서 대여</span>
            <Badge tone={done ? "success" : "warning"} role="status">
              {done ? <CircleCheck aria-hidden /> : <Clock3 aria-hidden />}
              {done ? "대여 완료" : "검토 중"}
            </Badge>
          </div>
          <div className={styles.status}>
            <span>이용권</span>
            <Badge tone="danger">기한 만료</Badge>
          </div>
        </div>
        <Button
          type="button"
          size="sm"
          variant="weak"
          onClick={() => setDone(!done)}
        >
          {done ? "다시 검토" : "처리 완료"}
        </Button>
      </div>
    </Specimen>
  )
}

function Notifications({
  initial,
  range = false,
}: {
  initial: number
  range?: boolean
}) {
  const [count, setCount] = useState(initial)
  const [previous, setPrevious] = useState(initial)

  function read() {
    if (count === 0) setCount(previous)
    else {
      setPrevious(count)
      setCount(0)
    }
  }

  const code = source(
    "Notifications",
    `${badgeImport}
import { Bell } from "lucide-react"`,
    `  const [count, setCount] = useState(${count})
  const [previous, setPrevious] = useState(${previous})

  function read() {
    if (count === 0) setCount(previous)
    else {
      setPrevious(count)
      setCount(0)
    }
  }
  return (
    <PreviewSurface>
      <div className={styles.example}>
        <div className={styles.notification} role="status" aria-label={"읽지 않은 알림 " + count + "개"}>
          <Bell size={28} aria-hidden />
          <Badge count={count} tone="danger" aria-hidden />
        </div>
        ${range ? "<span className={styles.statusText}>읽지 않은 알림 {count}개</span>" : ""}
        <div className={styles.actions}>
          ${range ? '<Button type="button" variant="weak" size="sm" onClick={() => setCount(count + 1)}>1개 추가</Button>' : ""}
          <Button type="button" variant="weak" size="sm" color="dark" onClick={read}>
            {count === 0 ? "읽음 취소" : "모두 읽음"}
          </Button>
        </div>
      </div>
    </PreviewSurface>
  )`
  )
  const preview = (
    <div className={styles.example}>
      <div
        className={styles.notification}
        role="status"
        aria-label={"읽지 않은 알림 " + count + "개"}
      >
        <Bell size={28} aria-hidden />
        <Badge count={count} tone="danger" aria-hidden />
      </div>
      {range && (
        <span className={styles.statusText}>읽지 않은 알림 {count}개</span>
      )}
      <div className={styles.actions}>
        {range && (
          <Button
            type="button"
            variant="weak"
            size="sm"
            onClick={() => setCount(count + 1)}
          >
            1개 추가
          </Button>
        )}
        <Button
          type="button"
          variant="weak"
          size="sm"
          color="dark"
          onClick={read}
        >
          {count === 0 ? "읽음 취소" : "모두 읽음"}
        </Button>
      </div>
    </div>
  )
  return <Specimen source={code}>{preview}</Specimen>
}

export function BadgePreview() {
  return (
    <div className={styles.notification}>
      <Bell size={28} aria-hidden />
      <Badge count={3} tone="danger" aria-hidden />
    </div>
  )
}

export function BadgeExamples() {
  return (
    <>
      <section>
        <h2 id="example">상태 표시</h2>
        <p>
          대기는 기본색, 검토 중은 주의, 완료는 성공, 기한 만료는 위험으로
          표시해요. 처리 완료를 눌러 상태가 바뀌는 모습을 확인해 보세요.
        </p>
        <Status />
      </section>
      <section>
        <h2 id="usage">알림 개수</h2>
        <p>
          모두 읽으면 표시가 사라져요. 읽음을 취소하면 이전 개수로 돌아와요.
        </p>
        <Notifications initial={9} />
      </section>
      <section>
        <h2 id="navigation">표시 한도</h2>
        <p>
          알림이 99개를 넘으면 99+로 표시해요. 실제 개수는 아래에서 확인해요.
        </p>
        <Notifications initial={99} range />
      </section>
    </>
  )
}

const cardImport = `import { useState } from "react"
import { Button } from "${base}/controls"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "${base}/controls/card"
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalTitle, ModalTrigger } from "${base}/controls/modal"`

export function CardPreview() {
  const [saved, setSaved] = useState(false)
  return (
    <div className={styles.cardDemo}>
      <Card size="sm">
        <CardHeader>
          <CardTitle>서울숲 산책</CardTitle>
          <CardDescription>5월 12일 · 2.4km</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            variant="weak"
            color="dark"
            size="sm"
            type="button"
            aria-pressed={saved}
            onClick={() => setSaved(!saved)}
          >
            {saved ? "보관됨" : "보관"}
          </Button>
          <Modal>
            <ModalTrigger asChild>
              <Button type="button" variant="weak" size="sm">
                열기
              </Button>
            </ModalTrigger>
            <ModalContent>
              <ModalTitle>서울숲 산책</ModalTitle>
              <ModalDescription>
                연못에서 시작해 메타세쿼이아 길을 따라 걸었어요.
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
        </CardFooter>
      </Card>
    </div>
  )
}

const basicCode = source(
  "WalkCard",
  cardImport,
  `  const [saved, setSaved] = useState(false)
  return (
    <PreviewSurface>
      <div className={styles.cardDemo}>
        <Card size="sm">
          <CardHeader>
            <CardTitle>서울숲 산책</CardTitle>
            <CardDescription>5월 12일 · 2.4km</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button variant="weak" color="dark" size="sm" type="button" aria-pressed={saved}
              onClick={() => setSaved(!saved)}>{saved ? "보관됨" : "보관"}</Button>
            <Modal>
              <ModalTrigger asChild>
                <Button type="button" variant="weak" size="sm">열기</Button>
              </ModalTrigger>
              <ModalContent>
                <ModalTitle>서울숲 산책</ModalTitle>
                <ModalDescription>연못에서 시작해 메타세쿼이아 길을 따라 걸었어요.</ModalDescription>
                <ModalFooter>
                  <ModalClose asChild><Button variant="fill" size="md" type="button">확인</Button></ModalClose>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </CardFooter>
        </Card>
      </div>
    </PreviewSurface>
  )`
)

function Document() {
  const [large, setLarge] = useState(false)
  const [saved, setSaved] = useState(false)
  const code = source(
    "DocumentCard",
    cardImport.replace("ModalFooter, ", ""),
    `  const [large, setLarge] = useState(${large})
  const [saved, setSaved] = useState(${saved})
  return (
    <PreviewSurface>
      <div className={styles.cardDemo}>
        <Card>
          <CardHeader>
            <CardTitle>한강 자전거길.pdf</CardTitle>
            <CardDescription>잠수교에서 반포대교까지 이어지는 강변 길을 소개해요.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button type="button" variant="weak" size="sm" color="dark" aria-pressed={saved}
              onClick={() => setSaved(!saved)}>{saved ? "보관됨" : "보관"}</Button>
            <Modal>
              <ModalTrigger asChild>
                <Button type="button" variant="weak" size="sm">미리보기</Button>
              </ModalTrigger>
              <ModalContent>
                <ModalTitle>한강 자전거길.pdf</ModalTitle>
                <ModalDescription>잠수교에서 반포대교까지</ModalDescription>
                <p className={styles.document} style={{ fontSize: large ? "1.25rem" : "1rem" }}>
                  잠수교 북단에서 강을 건너 반포 한강공원으로 들어가요. 자전거를 내려 끌고 갈 때는 보행로를 이용해요.
                </p>
                <div className={styles.actions}>
                  <Button type="button" size="sm" variant="weak" onClick={() => setLarge(!large)}>
                    {large ? "기본 글자" : "글자 키우기"}
                  </Button>
                  <ModalClose asChild><Button type="button" size="sm" variant="weak" color="dark">닫기</Button></ModalClose>
                </div>
              </ModalContent>
            </Modal>
          </CardFooter>
        </Card>
      </div>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <div className={styles.cardDemo}>
        <Card>
          <CardHeader>
            <CardTitle>한강 자전거길.pdf</CardTitle>
            <CardDescription>
              잠수교에서 반포대교까지 이어지는 강변 길을 소개해요.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              type="button"
              variant="weak"
              size="sm"
              color="dark"
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
            >
              {saved ? "보관됨" : "보관"}
            </Button>
            <Modal>
              <ModalTrigger asChild>
                <Button type="button" variant="weak" size="sm">
                  미리보기
                </Button>
              </ModalTrigger>
              <ModalContent>
                <ModalTitle>한강 자전거길.pdf</ModalTitle>
                <ModalDescription>잠수교에서 반포대교까지</ModalDescription>
                <p
                  className={styles.document}
                  style={{ fontSize: large ? "1.25rem" : "1rem" }}
                >
                  잠수교 북단에서 강을 건너 반포 한강공원으로 들어가요. 자전거를
                  내려 끌고 갈 때는 보행로를 이용해요.
                </p>
                <div className={styles.actions}>
                  <Button
                    type="button"
                    size="sm"
                    variant="weak"
                    onClick={() => setLarge(!large)}
                  >
                    {large ? "기본 글자" : "글자 키우기"}
                  </Button>
                  <ModalClose asChild>
                    <Button type="button" size="sm" variant="weak" color="dark">
                      닫기
                    </Button>
                  </ModalClose>
                </div>
              </ModalContent>
            </Modal>
          </CardFooter>
        </Card>
      </div>
    </Specimen>
  )
}

const walks = [
  ["서울숲", "2.4km · 35분"],
  ["남산", "3.2km · 50분"],
  ["한강", "5km · 75분"],
] as const

function ChooseCard() {
  const id = useId()
  const [selected, setSelected] = useState("서울숲")
  const code = source(
    "ChooseCard",
    `import { useId, useState } from "react"
import { RadioGroup, RadioGroupItem } from "${base}/controls"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "${base}/controls/card"`,
    `  const walks = ${JSON.stringify(walks)}
  const id = useId()
  const [selected, setSelected] = useState(${JSON.stringify(selected)})
  return (
    <PreviewSurface>
      <RadioGroup className={styles.selection} aria-label="산책 코스" value={selected} onValueChange={setSelected}>
        {walks.map(([name, detail]) => (
          <Card key={name} size="sm" selected={selected === name}>
            <CardHeader>
              <CardTitle><label htmlFor={id + name}>{name}</label></CardTitle>
              <CardDescription>{detail}</CardDescription>
              <CardAction><RadioGroupItem id={id + name} value={name} /></CardAction>
            </CardHeader>
          </Card>
        ))}
      </RadioGroup>
    </PreviewSurface>
  )`
  )
  return (
    <Specimen source={code}>
      <RadioGroup
        className={styles.selection}
        aria-label="산책 코스"
        value={selected}
        onValueChange={setSelected}
      >
        {walks.map(([name, detail]) => (
          <Card key={name} size="sm" selected={selected === name}>
            <CardHeader>
              <CardTitle>
                <label htmlFor={id + name}>{name}</label>
              </CardTitle>
              <CardDescription>{detail}</CardDescription>
              <CardAction>
                <RadioGroupItem id={id + name} value={name} />
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </RadioGroup>
    </Specimen>
  )
}

export function CardExamples() {
  return (
    <>
      <section>
        <h2 id="example">기본 카드</h2>
        <p>
          보관을 누르면 카드에 상태가 표시돼요. 기록은 열기를 눌러 확인해요.
        </p>
        <Specimen source={basicCode}>
          <CardPreview />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">문서 미리보기</h2>
        <p>
          문서 제목과 요약을 훑어보고, 미리보기에서 본문 글자 크기를 바꿔
          보세요.
        </p>
        <Document />
      </section>
      <section>
        <h2 id="navigation">카드 선택</h2>
        <p>
          거리와 소요 시간을 비교해 산책 코스를 하나 골라요. 방향키로도 선택을
          옮길 수 있어요.
        </p>
        <ChooseCard />
      </section>
    </>
  )
}
