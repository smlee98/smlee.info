"use client"

import { useState, type CSSProperties } from "react"
import {
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Heart,
  Search,
  SlidersHorizontal,
} from "lucide-react"
import { useTheme } from "next-themes"

import { palette } from "@/config/studio"
import { useIsClient } from "@/hooks/use-is-client"
import { Button } from "@/components/ui/button"
import { ColorSwatchPicker } from "@/components/ui/color-picker"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/sml/switch"

import { MotionSample } from "./motion-sample"
import { Choice, Code, Specimen } from "./sample"

import "./guide.css"

const swatches = Object.keys(palette)
const semantics = [
  ["기본 동작", "ui-solid"],
  ["강조", "ui-action"],
  ["키보드 초점", "ui-focus"],
  ["배경", "background"],
  ["본문", "foreground"],
  ["보조 설명", "muted-foreground"],
  ["카드", "card"],
  ["구분선", "border"],
  ["입력창", "ui-field"],
  ["안내", "info"],
  ["성공", "success"],
  ["오류", "destructive"],
]

function Colors() {
  const [accent, setAccent] = useState(swatches[0])
  const [saved, setSaved] = useState(false)
  const [role, setRole] = useState(0)
  const { resolvedTheme } = useTheme()
  const theme = useIsClient() && resolvedTheme === "dark" ? "dark" : "light"
  const token = semantics[role][1]

  return (
    <div
      data-foundation-theme={theme}
      data-foundation-blue={accent === swatches[0]}
      style={{ "--studio-accent": accent } as CSSProperties}
    >
      <Specimen
        title="브랜드 색상"
        note="강조 색상은 아이콘과 초점에, 기본 동작 색상은 버튼에 써요. 버튼을 눌러 저장 전후를 비교해 보세요."
        sample={
          <div className="flex w-full max-w-xs flex-col gap-5 rounded-[var(--ui-radius-surface)] bg-card p-5 text-card-foreground shadow-(--ui-shadow-card)">
            <div className="flex items-center gap-3">
              <span className="studio-block-icon grid">
                <Bookmark
                  aria-hidden
                  className="size-5"
                  fill={saved ? "currentColor" : "none"}
                />
              </span>
              <div>
                <p className="font-semibold tracking-tight">나만의 컬렉션</p>
                <p className="text-sm text-foreground/75">
                  나중에 다시 볼 수 있어요.
                </p>
              </div>
            </div>
            <Button
              variant={saved ? "secondary" : "default"}
              onClick={() => setSaved(!saved)}
              aria-pressed={saved}
            >
              {saved ? <Check aria-hidden /> : <Bookmark aria-hidden />}
              {saved ? "저장됨" : "컬렉션에 저장"}
            </Button>
          </div>
        }
        code={"--studio-accent: " + accent + ";"}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ColorSwatchPicker
            label="브랜드 색상"
            value={accent}
            onValueChange={setAccent}
            colors={swatches}
            labels={palette}
          />
          <span className="text-sm font-medium">{palette[accent]}</span>
        </div>
      </Specimen>
      <div className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">역할별 색상</h2>
        <p className="mt-1 text-sm text-foreground/75">
          색상 이름을 선택하면 테마에 따라 달라지는 CSS 변수를 복사할 수 있어요.
        </p>
        <div
          role="group"
          aria-label="역할별 색상"
          className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
        >
          {semantics.map(([name, key], i) => (
            <button
              type="button"
              key={key}
              aria-pressed={role === i}
              onClick={() => setRole(i)}
              className="flex min-h-14 items-center gap-2 rounded-xl p-2 text-left text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-muted aria-pressed:ring-1 aria-pressed:ring-foreground/25 sm:gap-3"
            >
              <span
                className="size-8 shrink-0 rounded-lg ring-1 ring-foreground/15 ring-inset"
                aria-hidden
                style={{ backgroundColor: "var(--" + key + ")" }}
              />
              {name}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Code key={token} value={"var(--" + token + ")"} />
        </div>
      </div>
    </div>
  )
}

function Typography() {
  const [family, setFamily] = useState(0)
  const [size, setSize] = useState(1)
  const [weight, setWeight] = useState(1)
  const [line, setLine] = useState(1)
  const font = family ? "var(--font-mono)" : "var(--font-sans)"
  const fontSize = ["0.875rem", "1rem", "1.25rem", "1.5rem"][size]
  const fontWeight = [400, 500, 600, 700][weight]
  const lineHeight = [1.25, 1.5, 1.75][line]
  return (
    <Specimen
      title="글꼴과 행간"
      note="본문은 Wanted Sans로, 코드와 숫자는 Monoplex KR로 보여 줘요. 두 줄 사이의 간격도 살펴보세요."
      sample={
        <p
          className="max-w-xs tracking-tight"
          style={{ fontFamily: font, fontWeight, fontSize, lineHeight }}
        >
          작은 차이가 모여
          <br />더 편한 화면을 만들어요.
          <br />
          <span className="mt-4 block text-foreground/75">
            Design · 123,456
          </span>
        </p>
      }
      code={[
        "font-family: " + font + ";",
        "font-size: " + fontSize + ";",
        "font-weight: " + fontWeight + ";",
        "line-height: " + lineHeight + ";",
      ].join("\n")}
    >
      <Choice
        title="글꼴"
        labels={["Wanted Sans", "Monoplex KR"]}
        selected={family}
        onSelect={setFamily}
      />
      <Choice
        title="크기 · px"
        labels={["14", "16", "20", "24"]}
        selected={size}
        onSelect={setSize}
      />
      <Choice
        title="두께"
        labels={["400", "500", "600", "700"]}
        selected={weight}
        onSelect={setWeight}
      />
      <Choice
        title="행간"
        labels={["1.25", "1.5", "1.75"]}
        selected={line}
        onSelect={setLine}
      />
    </Specimen>
  )
}

const dimensions = {
  spacing: {
    title: "요소 사이의 여백",
    note: "4px을 기준으로 간격을 맞춰요. 가까운 요소끼리 묶고, 다른 내용 사이에는 여백을 더 주세요.",
    property: "gap",
    labels: ["4", "8", "12", "16", "20", "24", "32"],
    values: ["1", "2", "3", "4", "5", "6", "8"].map(
      (n) => "calc(var(--spacing) * " + n + ")"
    ),
  },
  radius: {
    title: "모서리 곡률",
    note: "버튼과 입력창에는 작은 곡률을, 카드나 메뉴에는 더 큰 곡률을 적용해요.",
    property: "border-radius",
    labels: ["버튼 · 12px", "카드 · 18px", "메뉴 · 20px"],
    values: [
      "var(--ui-radius-control)",
      "var(--ui-radius-surface)",
      "var(--ui-radius-floating)",
    ],
  },
  shadow: {
    title: "표면의 깊이",
    note: "입력창은 바닥에 가깝게, 카드는 살짝 띄워요. 다른 요소 위로 열리는 메뉴에는 더 깊은 그림자를 써요.",
    property: "box-shadow",
    labels: ["입력창", "카드", "메뉴"],
    values: [
      "var(--ui-shadow-field)",
      "var(--ui-shadow-card)",
      "var(--ui-shadow-overlay)",
    ],
  },
}

function Dimension({ kind }: { kind: keyof typeof dimensions }) {
  const [index, setIndex] = useState(1)
  const { title, note, property, labels, values } = dimensions[kind]
  const value = values[index]
  const spacing = kind === "spacing"
  return (
    <Specimen
      title={title}
      note={note}
      code={property + ": " + value + ";"}
      sample={
        <div
          className="flex w-full max-w-xs flex-col gap-2 rounded-[var(--ui-radius-surface)] bg-card p-5 text-card-foreground shadow-(--ui-shadow-card)"
          style={
            spacing
              ? { gap: value }
              : kind === "radius"
                ? { borderRadius: value }
                : { boxShadow: value }
          }
        >
          <div className="flex items-center gap-2">
            <Bell className="size-5 text-(--ui-secondary-fg)" aria-hidden />
            <p className="font-semibold tracking-tight">새 소식</p>
          </div>
          <p className="text-sm leading-5 text-foreground/75">
            새 글이 올라오면 알려 드려요.
          </p>
          <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
            <span className="grow">알림 받기</span>
            <Switch aria-label="알림 받기" defaultChecked />
          </div>
        </div>
      }
    >
      <Choice
        title={spacing ? "간격 · px" : "용도"}
        labels={labels}
        selected={index}
        onSelect={setIndex}
      />
    </Specimen>
  )
}

const icons = [
  { name: "Search", title: "검색", Icon: Search },
  { name: "Bookmark", title: "저장", Icon: Bookmark },
  { name: "Bell", title: "알림", Icon: Bell },
  { name: "Heart", title: "좋아요", Icon: Heart },
  { name: "SlidersHorizontal", title: "설정", Icon: SlidersHorizontal },
  { name: "ChevronRight", title: "다음", Icon: ChevronRight },
]

function Icons() {
  const [index, setIndex] = useState(0)
  const [size, setSize] = useState(1)
  const { Icon, name, title } = icons[index]
  const pixels = [16, 20, 24][size]
  return (
    <Specimen
      title="아이콘"
      note="Lucide 아이콘을 써요. 글자 옆에는 16px, 단독으로 쓸 때는 20~24px이 잘 어울려요. 아이콘만 있는 버튼에는 이름을 붙여 주세요."
      sample={
        <div className="grid justify-items-center gap-4">
          <div className="grid size-14 place-items-center rounded-full bg-card text-(--ui-secondary-fg) shadow-(--ui-shadow-card)">
            <Icon size={pixels} aria-hidden />
          </div>
          <span className="flex items-center gap-2 text-sm font-medium">
            <Icon size={pixels} aria-hidden />
            {title}
          </span>
        </div>
      }
      code={
        "import { " +
        name +
        ' } from "lucide-react"\n\n<' +
        name +
        " size={" +
        pixels +
        "} aria-hidden />"
      }
    >
      <Choice
        title="아이콘"
        labels={icons.map(({ title }) => title)}
        selected={index}
        onSelect={setIndex}
      />
      <Choice
        title="크기 · px"
        labels={["16", "20", "24"]}
        selected={size}
        onSelect={setSize}
      />
    </Specimen>
  )
}

function Themes() {
  const [active, setActive] = useState(true)
  const [saved, setSaved] = useState(false)
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight">라이트와 다크</h2>
      <p className="mt-1.5 text-sm leading-6 text-foreground/75">
        한쪽의 설정을 바꾸면 다른 쪽에도 바로 반영돼요. 같은 색상 변수가 두
        화면에서 어떻게 보이는지 비교해 보세요.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {(["light", "dark"] as const).map((theme) => (
          <div
            key={theme}
            data-foundation-theme={theme}
            data-foundation-blue="true"
            style={{ colorScheme: theme }}
            className="grid justify-items-center gap-5 rounded-[var(--show-radius)] bg-background px-4 py-7 text-foreground ring-1 ring-border ring-inset sm:p-8"
          >
            <h3 className="text-sm font-medium">
              {theme === "light" ? "라이트" : "다크"}
            </h3>
            <div className="grid w-full max-w-xs gap-4 rounded-[var(--ui-radius-surface)] bg-card p-5 text-card-foreground shadow-(--ui-shadow-card) ring-1 ring-border/60">
              <div className="flex items-center gap-2">
                <span className="studio-block-icon grid">
                  <Bell aria-hidden className="size-5" />
                </span>
                <div className="grow">
                  <p className="font-semibold tracking-tight">새 글 알림</p>
                </div>
                <Switch
                  aria-label={
                    (theme === "light" ? "라이트" : "다크") + " 새 글 알림"
                  }
                  checked={active}
                  onCheckedChange={(value) => {
                    setActive(value)
                    setSaved(false)
                  }}
                />
              </div>
              <p className="text-sm text-foreground/75">
                {active
                  ? "새 글이 올라오면 알려 드려요."
                  : "알림을 받지 않아요."}
              </p>
              <Button
                variant={saved ? "secondary" : "default"}
                onClick={() => setSaved(true)}
              >
                {saved && <Check aria-hidden />}
                {saved ? "저장했어요" : "설정 저장"}
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <Code
          value={
            "background: var(--card);\ncolor: var(--card-foreground);\nbox-shadow: var(--ui-shadow-card);"
          }
        />
      </div>
    </div>
  )
}

const topics = [
  ["colors", "색상", Colors],
  ["type", "글꼴", Typography],
  ["spacing", "여백", () => <Dimension kind="spacing" />],
  ["radius", "곡률", () => <Dimension kind="radius" />],
  ["shadow", "그림자", () => <Dimension kind="shadow" />],
  ["motion", "모션", MotionSample],
  ["icons", "아이콘", Icons],
  ["themes", "테마", Themes],
] as const

export function Foundations() {
  return (
    <div data-ui-theme="featured" data-foundations-ready={useIsClient()}>
      <Tabs defaultValue="colors" className="mt-7 gap-6 sm:mt-9 sm:gap-8">
        <TabsList
          aria-label="디자인 기준"
          className="foundation-topics grid w-full grid-cols-4 rounded-2xl p-1 sm:grid-cols-8"
        >
          {topics.map(([id, title]) => (
            <TabsTrigger
              key={id}
              value={id}
              className="h-10 rounded-xl px-0 text-sm text-foreground/75"
            >
              {title}
            </TabsTrigger>
          ))}
        </TabsList>
        {topics.map(([id, , Sample]) => (
          <TabsContent value={id} key={id}>
            <Sample />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
