"use client"

import * as React from "react"
import Image, { type StaticImageData } from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "./button"
import styles from "./carousel.module.css"
import { useGesture } from "./gesture"
import { cn } from "./utils"

export type Slide = {
  id: string
  title: string
  image?: StaticImageData
  content?: React.ReactNode
}

type CarouselProps = {
  slides: readonly Slide[]
  index: number
  onChange: (index: number) => void
  thumbnails?: boolean
  compact?: boolean
  label: string
  className?: string
}

type CarouselContextProps = {
  index: number
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context)
    throw new Error("useCarousel must be used within a <Carousel />")
  return context
}

function Carousel({
  slides,
  index,
  onChange,
  thumbnails = false,
  compact = false,
  className,
  label,
}: CarouselProps) {
  const last = slides.length - 1
  const selected = Math.min(
    last,
    Math.max(0, Number.isFinite(index) ? Math.trunc(index) : 0)
  )
  const current = slides[selected]
  const [failed, setFailed] = React.useState<Set<string>>(() => new Set())
  const root = React.useRef<HTMLDivElement>(null)

  function moveTo(next: number) {
    if (next < 0 || next > last || next === selected) return
    const active = root.current
      ?.querySelector(":focus")
      ?.getAttribute("data-slot")
    if (
      (next === 0 && active === "carousel-previous") ||
      (next === last && active === "carousel-next")
    ) {
      root.current
        ?.querySelector<HTMLElement>('[data-slot="carousel-content"]')
        ?.focus({ preventScroll: true })
    }
    onChange(next)
  }

  function markFailed(src: string) {
    setFailed((previous) =>
      previous.has(src) ? previous : new Set(previous).add(src)
    )
  }

  const scrollPrev = () => moveTo(selected - 1)
  const scrollNext = () => moveTo(selected + 1)

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.nativeEvent.isComposing
    )
      return
    switch (event.key) {
      case "ArrowLeft":
        scrollPrev()
        break
      case "ArrowRight":
        scrollNext()
        break
      case "Home":
        moveTo(0)
        break
      case "End":
        moveTo(last)
        break
      default:
        return
    }
    event.preventDefault()
  }

  if (!current) return null

  return (
    <CarouselContext.Provider
      value={{
        index: selected,
        scrollPrev,
        scrollNext,
        canScrollPrev: selected > 0,
        canScrollNext: selected < last,
      }}
    >
      <div
        ref={root}
        onKeyDownCapture={handleKeyDown}
        className={cn(styles.root, className)}
        role="region"
        aria-label={label}
        aria-roledescription="캐러셀"
        data-slot="carousel"
        data-compact={compact}
        data-index={selected}
      >
        <div className={styles.stage}>
          <CarouselContent>
            {slides.map(({ id, title, image, content }, position) => (
              <CarouselItem
                key={id}
                aria-label={
                  position + 1 + " / " + slides.length + " · " + title
                }
                aria-hidden={position !== selected}
                inert={position !== selected}
              >
                {image && !failed.has(image.src) ? (
                  <Image
                    src={image}
                    alt=""
                    unoptimized
                    draggable={false}
                    loading={position === selected ? "eager" : "lazy"}
                    onError={() => markFailed(image.src)}
                  />
                ) : (
                  <div className={styles.fallback}>
                    <strong>{title}</strong>
                    {content}
                  </div>
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </div>
        <div className={styles.caption} role="status" aria-atomic="true">
          <span className={styles.title}>{current.title}</span>
          <span className={styles.count}>
            {selected + 1} / {slides.length}
          </span>
        </div>
        {thumbnails && (
          <div
            className={styles.thumbnails}
            role="group"
            aria-label="풍경 미리보기"
          >
            {slides.map(({ id, title, image }, position) => (
              <Button
                type="button"
                key={id}
                className={styles.thumbnail}
                aria-label={title + " 보기"}
                aria-current={position === selected ? "true" : undefined}
                onClick={() => moveTo(position)}
              >
                {image && !failed.has(image.src) ? (
                  <Image
                    src={image}
                    alt=""
                    unoptimized
                    draggable={false}
                    onError={() => markFailed(image.src)}
                  />
                ) : (
                  <span aria-hidden="true">{position + 1}</span>
                )}
              </Button>
            ))}
          </div>
        )}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ children }: { children: React.ReactNode }) {
  const { index, scrollNext, scrollPrev, canScrollNext, canScrollPrev } =
    useCarousel()
  const [offset, setOffset] = React.useState<number | null>(null)
  const gesture = useGesture<HTMLDivElement>(false, index)

  return (
    <div
      className={styles.viewport}
      data-slot="carousel-content"
      tabIndex={0}
      onPointerDown={(event) => {
        if (gesture.start(event, () => setOffset(null))) setOffset(0)
      }}
      onPointerMove={(event) => {
        const contact = gesture.move(event)
        if (!contact?.dragging) return
        const delta = event.clientX - contact.x
        const atEdge = delta > 0 ? !canScrollPrev : !canScrollNext
        const width = event.currentTarget.clientWidth
        setOffset(
          Math.max(-width, Math.min(width, atEdge ? delta * 0.2 : delta))
        )
      }}
      onPointerUp={(event) => {
        const contact = gesture.finish(event)
        if (!contact) return
        setOffset(null)
        if (!contact.dragging) return
        const { top, bottom, width } =
          event.currentTarget.getBoundingClientRect()
        if (event.clientY < top || event.clientY > bottom) return
        const delta = event.clientX - contact.x
        const threshold = Math.min(70, width * 0.22)
        if (delta >= threshold) scrollPrev()
        else if (delta <= -threshold) scrollNext()
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
    >
      <div
        className={styles.track}
        data-dragging={offset !== null}
        style={
          {
            "--index": index,
            "--offset": (offset ?? 0) + "px",
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      aria-roledescription="장면"
      data-slot="carousel-item"
      className={cn(styles.item, className)}
      {...props}
    />
  )
}

function CarouselPrevious() {
  const { scrollPrev, canScrollPrev } = useCarousel()
  return (
    <Button
      type="button"
      data-slot="carousel-previous"
      className={cn(styles.arrow, styles.previous)}
      aria-label="이전 장면"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
    >
      <ChevronLeft size={22} aria-hidden />
    </Button>
  )
}

function CarouselNext() {
  const { scrollNext, canScrollNext } = useCarousel()
  return (
    <Button
      type="button"
      data-slot="carousel-next"
      className={cn(styles.arrow, styles.next)}
      aria-label="다음 장면"
      disabled={!canScrollNext}
      onClick={scrollNext}
    >
      <ChevronRight size={22} aria-hidden />
    </Button>
  )
}

export { Carousel }
