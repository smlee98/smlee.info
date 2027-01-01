"use client"

import { useRef, useState, useSyncExternalStore } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import theme from "../comparison.module.css"
import { ToggleGroup, ToggleGroupItem } from "../controls"
import { cn } from "../controls/utils"
import styles from "./comparison.module.css"
import scene1 from "./scene-1.webp"
import scene2 from "./scene-2.webp"
import scene3 from "./scene-3.webp"
import scene4 from "./scene-4.webp"
import { BottomTabs, useBottomTabs } from "./tabs"

const scenes = [
  {
    image: scene1,
    title: "절벽에 부딪히는 파도",
    details: ["해안 절벽", "바위 사이로 흐르는 물", "하얗게 부서지는 파도"],
  },
  {
    image: scene2,
    title: "안개 낀 숲의 아침",
    details: ["아침 안개", "숲 사이로 드는 햇빛", "산등성이의 나무들"],
  },
  {
    image: scene3,
    title: "단풍 사이로 굽은 길",
    details: ["가을 숲길", "길가의 단풍", "굽은 길 너머의 숲"],
  },
  {
    image: scene4,
    title: "노을이 비치는 겨울 호수",
    details: ["저녁 호수", "눈 덮인 호숫가", "물 위에 비친 노을"],
  },
]
const surfaces = { solid: "기본 배경", glass: "유리 배경" } as const
type Surface = keyof typeof surfaces
type View = "photo" | "list"
type ScrollState = {
  panes: Partial<Record<Surface, HTMLDivElement | null>>
  positions: Record<string, number>
}

function preference(query: string) {
  function subscribe(change: () => void) {
    const media = window.matchMedia(query)
    media.addEventListener("change", change)
    return () => media.removeEventListener("change", change)
  }
  return () =>
    useSyncExternalStore(
      subscribe,
      () => window.matchMedia(query).matches,
      () => false
    )
}

const useReducedMotion = preference("(prefers-reduced-motion: reduce)")
const useHighContrast = preference("(prefers-contrast: more)")

export function BottomTabComparison() {
  const controller = useBottomTabs()
  const [view, setView] = useState<View>("photo")
  const scroll = useRef<ScrollState>({ panes: {}, positions: {} })
  const reduced = useReducedMotion()
  const contrast = useHighContrast()

  function content(surface: Surface, index: number) {
    const key = view + index
    const opposite = surface === "solid" ? "glass" : "solid"
    const photos = [...scenes.slice(index), ...scenes.slice(0, index)]
    return (
      <div
        key={key}
        ref={(node) => {
          scroll.current.panes[surface] = node
          if (node) node.scrollTop = scroll.current.positions[key] ?? 0
        }}
        className={styles.content}
        data-view={view}
        tabIndex={0}
        onScroll={(event) => {
          const top = event.currentTarget.scrollTop
          const peer = scroll.current.panes[opposite]
          scroll.current.positions[key] = top
          if (peer && peer.scrollTop !== top) peer.scrollTop = top
        }}
      >
        {view === "photo"
          ? photos.map(({ image, title }, order) => (
              <div key={title} className={styles.entry}>
                <Image
                  src={image}
                  alt={title}
                  unoptimized
                  loading={order === 0 ? "eager" : "lazy"}
                />
              </div>
            ))
          : ["left", "center", "right"].flatMap((objectPosition, detail) =>
              photos.map(({ image, details }) => (
                <div key={details[detail]} className={styles.entry}>
                  <Image
                    src={image}
                    alt=""
                    sizes="44px"
                    style={{ objectPosition }}
                  />
                  <span>{details[detail]}</span>
                </div>
              ))
            )}
      </div>
    )
  }

  return (
    <div
      data-slot="layout-wide"
      data-theme="site"
      data-contrast={contrast}
      data-motion-off={reduced}
      className={theme.root}
    >
      <div className={styles.layout}>
        <div className={cn(styles.back, theme.back)}>
          <Link href="/foundations/compare" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            인터랙션 비교
          </Link>
        </div>
        <header className={styles.heading}>
          <h1>하단 탭 배경 비교</h1>
          <ToggleGroup
            type="single"
            data-kind="view"
            aria-label="배경 콘텐츠"
            value={view}
            onValueChange={(value) => {
              if (value === "photo" || value === "list") setView(value)
            }}
          >
            <ToggleGroupItem value="photo">사진</ToggleGroupItem>
            <ToggleGroupItem value="list">목록</ToggleGroupItem>
          </ToggleGroup>
          <p>한쪽 탭을 끌거나 화면을 스크롤하면 양쪽이 함께 움직여요.</p>
        </header>
        <div className={styles.pair}>
          {(["solid", "glass"] as const).map((surface) => (
            <section key={surface} aria-label={surfaces[surface]}>
              <h2>{surfaces[surface]}</h2>
              <div className={styles.scene}>
                <BottomTabs controller={controller} surface={surface}>
                  {(index) => content(surface, index)}
                </BottomTabs>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
