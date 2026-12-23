"use client"

import { useState, type ReactNode } from "react"
import {
  Bookmark,
  Compass,
  CompassIcon,
  Heart,
  House,
  Layers,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Sun,
  Waves,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Carousel } from "@/components/ui/display"
import {
  EdgeGlow,
  FlipCard,
  FloatingMark,
  Marquee,
  ScrollReveal,
  ScrollScene,
  TiltCard,
} from "@/components/ui/lab-motion"
import { BottomTab } from "@/components/ui/lab-navigation"
import {
  StreamingText,
  TextLineReveal,
  TextStagger,
  TextTyping,
} from "@/components/ui/lab-text"

const nav = [
  { value: "home", label: "홈", icon: <House size={22} /> },
  { value: "search", label: "검색", icon: <Search size={22} /> },
  { value: "save", label: "저장", icon: <Bookmark size={22} /> },
  { value: "settings", label: "설정", icon: <Settings size={22} /> },
] as const
const lines = ["작게 움직여도", "의미는 선명하게."]
const response =
  "필요한 내용을 먼저 정리했어요. 오늘 이어서 할 작업을 살펴보세요."
const destinations = ["도시의 새벽", "바람이 머무는 곳", "한 걸음 쉬어가기"]
const palettes = [
  "from-sky-600 to-blue-800",
  "from-violet-600 to-indigo-800",
  "from-emerald-600 to-teal-800",
]
const marqueeItems = [Sparkles, Heart, Sun, Moon, Star, Compass, Waves, Layers]
const marqueeTones = [
  "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
]
const article = [
  "제목과 내용",
  "정돈된 표면",
  "초점의 이동",
  "같은 자리로 복귀",
  "스크롤의 끝",
]
const panelClass =
  "flex h-28 w-28 flex-col items-center justify-center gap-2 text-sm font-semibold"
function Sample({
  id,
  title,
  children,
  action,
}: {
  id: string
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section
      data-lab={id}
      aria-label={title}
      className="grid min-w-0 grid-rows-[auto_1fr] gap-3 rounded-[22px] border bg-card p-3.5 shadow-xs"
    >
      <header className="flex min-h-7 items-center justify-between gap-1">
        <h3 className="ms-1 text-sm font-semibold tracking-tight">{title}</h3>
        {action}
      </header>
      <div className="grid min-h-36 min-w-0 place-items-center rounded-2xl bg-muted/60 px-3 py-4">
        <div className="w-full min-w-0">{children}</div>
      </div>
    </section>
  )
}
function Replay({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      aria-label={label + " 다시 재생"}
      variant="ghost"
      size="icon-xs"
      onClick={onClick}
    >
      <RotateCcw aria-hidden />
    </Button>
  )
}
function TextSample({
  id,
  title,
  render,
}: {
  id: string
  title: string
  render: () => ReactNode
}) {
  const [run, setRun] = useState(0)
  return (
    <Sample
      id={id}
      title={title}
      action={<Replay label={title} onClick={() => setRun((n) => n + 1)} />}
    >
      <div
        key={run}
        className={
          id === "StreamingText"
            ? "mx-auto min-h-[60px] max-w-44 self-start text-[13px]/5"
            : "grid min-h-16 place-items-center text-center text-xl/7 font-bold tracking-tight"
        }
      >
        {render()}
      </div>
    </Sample>
  )
}
function ScrollDemo({
  id,
  title,
  progress,
  reveal,
}: {
  id: string
  title: string
  progress?: boolean
  reveal?: boolean
}) {
  return (
    <Sample id={id} title={title}>
      <ScrollScene title={title} progress={progress}>
        <h4 className="px-0.5 pt-1 pb-1 text-lg font-semibold tracking-tight">
          {title}
        </h4>
        {article.map((item, index) => {
          const row = (
            <div className="flex min-h-10 items-center gap-2 rounded-[10px] bg-muted px-3 text-xs font-medium">
              <span
                aria-hidden
                className="grid size-5 place-items-center rounded text-[10px] text-muted-foreground"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              {item}
            </div>
          )
          return reveal ? (
            <ScrollReveal key={item}>{row}</ScrollReveal>
          ) : (
            <div key={item}>{row}</div>
          )
        })}
      </ScrollScene>
    </Sample>
  )
}
function MarqueeDemo({ cross = false }: { cross?: boolean }) {
  const [paused, setPaused] = useState(false)
  function badges(shift = 0) {
    return marqueeItems.map((Icon, index) => (
      <span
        key={index}
        className={
          "grid size-8 shrink-0 place-items-center rounded-full " +
          marqueeTones[(index + shift) % 4]
        }
      >
        <Icon size={15} aria-hidden />
      </span>
    ))
  }
  return (
    <Sample
      title={cross ? "교차 마키" : "마키"}
      id={cross ? "MarqueeCross" : "MarqueeSlide"}
      action={
        <Button
          size="xs"
          variant="ghost"
          aria-pressed={paused}
          onClick={() => setPaused((n) => !n)}
        >
          {paused ? "계속" : "멈춤"}
        </Button>
      }
    >
      <div className="grid gap-2.5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <Marquee paused={paused}>{badges()}</Marquee>
        {cross && (
          <Marquee paused={paused} reverse>
            {badges(2)}
          </Marquee>
        )}
      </div>
    </Sample>
  )
}
function SlideDemo({ banner = false }: { banner?: boolean }) {
  return (
    <Sample
      id={banner ? "BannerSlide" : "CardSlide"}
      title={banner ? "배너 전환" : "카드 전환"}
    >
      <Carousel
        pagination={banner ? "banner" : "card"}
        label={banner ? "탐색 배너" : "추천 카드"}
        slides={destinations.map((title, i) => ({
          id: title,
          title,
          content: (
            <span
              className={`flex items-center gap-2 bg-linear-to-br ${palettes[i]} text-sm font-semibold text-white ${banner ? "h-12 pr-20 pl-3" : "h-29 flex-col justify-center"}`}
            >
              {!banner && <CompassIcon size={26} aria-hidden />}
              {title}
            </span>
          ),
        }))}
      />
    </Sample>
  )
}
export default function Example({
  sample,
  renderLink,
}: { sample?: string; renderLink?: (id: string) => ReactNode } = {}) {
  const [tab, setTab] = useState("home")
  const [flipped, setFlipped] = useState(false)
  const [glow, setGlow] = useState(0)
  const cards: Record<string, ReactNode> = {
    BottomTab: (
      <Sample id="BottomTab" title="하단 내비게이션">
        <BottomTab
          label="예제 내비게이션"
          items={nav}
          value={tab}
          onValueChange={setTab}
        />
      </Sample>
    ),
    TextTyping: (
      <TextSample
        id="TextTyping"
        title="타이핑"
        render={() => <TextTyping text={lines.join("\n")} />}
      />
    ),
    TextLineReveal: (
      <TextSample
        id="TextLineReveal"
        title="줄 단위 등장"
        render={() => <TextLineReveal lines={lines} />}
      />
    ),
    TextStagger: (
      <TextSample
        id="TextStagger"
        title="글자 단위 등장"
        render={() => <TextStagger text="사소한 차이가 남아요." />}
      />
    ),
    StreamingText: (
      <TextSample
        id="StreamingText"
        title="점진적 응답"
        render={() => <StreamingText text={response} initialSequence />}
      />
    ),
    BannerSlide: <SlideDemo banner />,
    CardSlide: <SlideDemo />,
    StickyNavigation: (
      <ScrollDemo id="StickyNavigation" title="스크롤 고정 제목" />
    ),
    ScrollProgress: (
      <ScrollDemo id="ScrollProgress" title="읽기 진행률" progress />
    ),
    ScrollReveal: <ScrollDemo id="ScrollReveal" title="목록 행 등장" reveal />,
    MarqueeSlide: <MarqueeDemo />,
    MarqueeCross: <MarqueeDemo cross />,
    CardFlip: (
      <Sample id="CardFlip" title="양면 카드">
        <button
          className="mx-auto block rounded-[20px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          type="button"
          aria-label="카드 뒤집기"
          aria-pressed={flipped}
          onClick={() => setFlipped((v) => !v)}
        >
          <FlipCard
            flipped={flipped}
            front={
              <span
                className={
                  panelClass +
                  " bg-linear-to-br from-blue-600 to-blue-800 text-white"
                }
              >
                <Layers size={28} aria-hidden />
                앞면
              </span>
            }
            back={
              <span
                className={
                  panelClass +
                  " bg-linear-to-br from-violet-600 to-indigo-900 text-white"
                }
              >
                <Sparkles size={28} aria-hidden />
                뒷면
              </span>
            }
          />
        </button>
      </Sample>
    ),
    Tilt3D: (
      <Sample id="Tilt3D" title="포인터에 반응하는 카드">
        <TiltCard className="mx-auto w-full max-w-48">
          <article className="flex min-h-28 flex-col justify-between gap-4 bg-linear-to-br from-indigo-600 via-indigo-800 to-blue-900 p-3.5 text-white">
            <span className="flex items-center gap-1.5 text-xs">
              <Layers size={15} aria-hidden />
              이번 달 프로젝트
            </span>
            <strong className="rounded-xl bg-white/12 px-3 py-2 text-lg">
              12개 진행 중
            </strong>
          </article>
        </TiltCard>
      </Sample>
    ),
    FloatingMark: (
      <Sample id="FloatingMark" title="심벌 부유">
        <div className="grid place-items-center py-4">
          <FloatingMark>
            <span className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-blue-500 to-indigo-700 text-3xl font-black text-white shadow-inner">
              S
            </span>
          </FloatingMark>
        </div>
      </Sample>
    ),
    EdgeGlow: (
      <Sample
        id="EdgeGlow"
        title="외곽 빛"
        action={
          <Replay label="외곽 빛" onClick={() => setGlow((n) => n + 1)} />
        }
      >
        <div className="mx-auto max-w-48 rounded-2xl border bg-popover">
          <EdgeGlow key={glow} active={glow > 0}>
            <div className="grid min-h-24 place-items-center text-center text-sm font-medium text-muted-foreground">
              화면 가장자리 강조
            </div>
          </EdgeGlow>
        </div>
      </Sample>
    ),
  }
  if (sample) return cards[sample] ?? null
  return (
    <div
      className="grid w-full min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      data-slot="lab-motion-gallery"
    >
      {Object.entries(cards).map(([id, card]) => (
        <div key={id} className="grid min-w-0 grid-rows-[1fr_auto] gap-1">
          {card}
          {renderLink?.(id)}
        </div>
      ))}
    </div>
  )
}
