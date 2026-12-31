"use client"

import { useState } from "react"

import { BottomTabs, useBottomTabs } from "../bottom-tab/tabs"
import { Button } from "../controls/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../controls/tabs"
import { Specimen } from "./specimen"
import styles from "./tab-examples.module.css"

const base = "@/features/smlee-comparison"
const imports = `"use client"

import { useState } from "react"
import { PreviewSurface } from "${base}/components/specimen"
import styles from "${base}/components/tab-examples.module.css"`

export function TabsPreview() {
  return (
    <div className={styles.preview}>
      <Tabs defaultValue="전체">
        <TabsList variant="line" aria-label="글 목록">
          <TabsTrigger value="전체">전체</TabsTrigger>
          <TabsTrigger value="저장">저장</TabsTrigger>
        </TabsList>
        <TabsContent value="전체">전체 글</TabsContent>
        <TabsContent value="저장">저장한 글</TabsContent>
      </Tabs>
    </div>
  )
}

export function BottomTabPreview() {
  const controller = useBottomTabs()
  return (
    <div className={styles.tray + " " + styles.compact}>
      <BottomTabs controller={controller} surface="solid">
        {(index) => ["홈", "검색", "모임", "내 정보"][index]}
      </BottomTabs>
    </div>
  )
}

const tabs = {
  reading: {
    label: "독서 목록",
    variant: "line",
    items: [
      {
        name: "전체",
        rows: [
          ["어린 왕자", "읽는 중"],
          ["여행의 이유", "완독"],
        ],
      },
      { name: "읽는 중", rows: [["어린 왕자", "32쪽"]] },
      { name: "완독", rows: [["여행의 이유", "지난주"]] },
    ],
  },
  time: {
    label: "독서 시간",
    variant: "default",
    items: [
      {
        name: "주간",
        rows: [
          ["독서 시간", "2시간 30분"],
          ["읽은 책", "2권"],
        ],
      },
      {
        name: "월간",
        rows: [
          ["독서 시간", "9시간 10분"],
          ["읽은 책", "5권"],
        ],
      },
    ],
  },
  booking: {
    label: "예약 일정",
    variant: "line",
    items: [
      {
        name: "오늘",
        rows: [
          ["오전 10시", "예약 가능"],
          ["오후 2시", "예약 가능"],
        ],
      },
      { name: "내일", disabled: true, rows: [] },
      {
        name: "모레",
        rows: [
          ["오전 11시", "예약 가능"],
          ["오후 4시", "예약 가능"],
        ],
      },
    ],
  },
} as const

type TabItem = {
  name: string
  disabled?: boolean
  rows: readonly (readonly [string, string])[]
}

function TabExample({ kind }: { kind: keyof typeof tabs }) {
  const { label, variant, items } = tabs[kind]
  const [value, setValue] = useState<string>(items[0].name)
  const choices: readonly TabItem[] = items
  const source = `${imports}
import { Tabs, TabsList, TabsTrigger, TabsContent } from "${base}/controls/tabs"

export function TabExample() {
  const items = ${JSON.stringify(items)}
  const [value, setValue] = useState("${value}")
  return (
    <PreviewSurface>
      <div className={styles.examples}>
        <Tabs value={value} onValueChange={setValue}>
          <TabsList variant="${variant}" aria-label="${label}">
            {items.map((item) => (
              <TabsTrigger key={item.name} value={item.name}${kind === "booking" ? " disabled={item.disabled}" : ""}>
                {item.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map(({ name, rows }) => (
            <TabsContent key={name} value={name}>
              <ul className={styles.rows}>
                {rows.map(([title, detail]) => (
                  <li key={title}><span>{title}</span><span>{detail}</span></li>
                ))}
              </ul>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.examples}>
        <Tabs value={value} onValueChange={setValue}>
          <TabsList variant={variant} aria-label={label}>
            {choices.map(({ name, disabled }) => (
              <TabsTrigger key={name} value={name} disabled={disabled}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
          {choices.map(({ name, rows }) => (
            <TabsContent key={name} value={name}>
              <ul className={styles.rows}>
                {rows.map(([title, detail]) => (
                  <li key={title}>
                    <span>{title}</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </Specimen>
  )
}

export function TabsExamples() {
  return (
    <>
      <section>
        <h2 id="example">밑줄형</h2>
        <p>
          책을 읽은 상태에 따라 목록을 나눠요. 탭을 바꾸면 밑줄이 먼저 늘어나고
          뒤쪽이 따라와요.
        </p>
        <TabExample kind="reading" />
      </section>
      <section>
        <h2 id="usage">채움형</h2>
        <p>
          같은 기록을 주간이나 월간으로 비교해요. 선택 표시를 끌면 같은 크기로
          부드럽게 이동해요.
        </p>
        <TabExample kind="time" />
      </section>
      <section>
        <h2 id="disabled">비활성 탭</h2>
        <p>
          내일은 예약이 마감됐어요. 방향키로 이동하면 내일을 건너뛰고 다음
          예약일을 보여줘요.
        </p>
        <TabExample kind="booking" />
      </section>
    </>
  )
}

const destinations = {
  books: [
    ["오늘의 책", "어린 왕자 · 32쪽부터 이어 읽기"],
    ["최근 검색", "여행 에세이 · 소설"],

    ["내 서재", "읽는 중 2권 · 완독 5권"],
  ],
  music: [
    ["최근 재생", "아침 산책 · 12곡"],
    ["음악 찾기", "재즈 · 클래식 · 공연 실황"],
    ["함께 듣기", "저녁 8시 · 재즈 감상 모임"],
    ["내 음악", "저장한 음악 24곡"],
  ],
  travel: [
    ["다음 여행", "부산 · 출발까지 3일"],
    ["장소 찾기", "해운대 · 광안리 · 동백섬"],
    ["여행 모임", "일요일 오후 2시 · 해안 산책"],
    ["내 일정", "여행 2건 · 예약 4건"],
  ],
} as const

function BottomExample({ kind }: { kind: keyof typeof destinations }) {
  const controller = useBottomTabs()
  const showLabels = kind === "books"
  const panels = destinations[kind]
  const [saved, setSaved] = useState<number[]>([])
  const source = `${imports}
import { BottomTabs, useBottomTabs } from "${base}/bottom-tab/tabs"
import { Button } from "${base}/controls/button"

export function BottomExample() {
  const controller = useBottomTabs(${controller.selected})
  const panels = ${JSON.stringify(panels)}
  const [saved, setSaved] = useState<number[]>(${JSON.stringify(saved)})
  return (
    <PreviewSurface>
      <div className={styles.tray}>
        <BottomTabs controller={controller} surface="solid"${showLabels ? " showLabels" : ""}>
          {(index) => (
            <>
              <strong>{panels[index][0]}</strong>
              <p>{panels[index][1]}</p>
              <Button type="button" variant="weak" size="sm" direction="1" aria-pressed={saved.includes(index)}
                onClick={() => setSaved((current) => current.includes(index)
                  ? current.filter((i) => i !== index) : [...current, index])}>
                {saved.includes(index) ? "저장 취소" : "저장"}
              </Button>
            </>
          )}
        </BottomTabs>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.tray}>
        <BottomTabs
          controller={controller}
          surface="solid"
          showLabels={showLabels}
        >
          {(index) => (
            <>
              <strong>{panels[index][0]}</strong>
              <p>{panels[index][1]}</p>
              <Button
                type="button"
                variant="weak"
                size="sm"
                direction="1"
                aria-pressed={saved.includes(index)}
                onClick={() =>
                  setSaved((current) =>
                    current.includes(index)
                      ? current.filter((i) => i !== index)
                      : [...current, index]
                  )
                }
              >
                {saved.includes(index) ? "저장 취소" : "저장"}
              </Button>
            </>
          )}
        </BottomTabs>
      </div>
    </Specimen>
  )
}

export function BottomTabExamples() {
  return (
    <>
      <section>
        <h2 id="example">아이콘과 이름</h2>
        <p>
          홈, 검색, 내 정보를 오가며 살펴보세요. 각 화면에서 저장한 상태는 다른
          탭에 다녀와도 유지돼요.
        </p>
        <BottomExample kind="books" />
      </section>
      <section>
        <h2 id="usage">아이콘만 표시</h2>
        <p>
          아이콘만으로도 목적을 알 수 있을 때 써요. 화면 읽기 도구는 각 탭의
          이름을 읽어요.
        </p>
        <BottomExample kind="music" />
      </section>
      <section>
        <h2 id="motion">선택 표시 움직임</h2>
        <p>
          선택 표시를 누른 채 다른 탭으로 끌어 보세요. 손을 떼면 화면이 바뀌고,
          끄는 중 Esc를 누르면 이전 화면이 유지돼요.
        </p>
        <BottomExample kind="travel" />
      </section>
    </>
  )
}
