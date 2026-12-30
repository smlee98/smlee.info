"use client"

import { useState } from "react"
import { ArrowLeft, ArrowUp, Check, MapPin } from "lucide-react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Button } from "@/components/sml/button"

const places = [
  ["연남동 산책길", 31, 29],
  ["망원 한강공원", 16, 52],
  ["문화비축기지", 11, 18],
  ["서울숲", 89, 54],
  ["용산가족공원", 64, 67],
  ["노들섬", 47, 81],
] as const

export function PlaceSheet({
  initial = "bottom",
}: { initial?: "bottom" | "right" } = {}) {
  const [side, setSide] = useState(initial)
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState(0)
  const times = [12, 23, 31, 18, 26, 42]
  const order =
    initial === "bottom"
      ? (["bottom", "right"] as const)
      : (["right", "bottom"] as const)
  return (
    <div className="grid w-full max-w-80 gap-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="relative size-16 shrink-0 overflow-hidden rounded-[16px] bg-[#d8ebdd] dark:bg-[#1d3332]"
        >
          <svg viewBox="0 0 100 100" className="size-full" fill="none">
            <path
              d="M5 -10 55 106M-10 50 106 29M-10 30 100 55M-10 94 100 49M71 0 91 110"
              stroke="white"
              strokeOpacity=".52"
              strokeWidth="4"
            />
            <path
              d="M-10 51Q15 70 43 57T110 45"
              stroke="#69b9ef"
              strokeWidth="11"
            />
          </svg>
          <MapPin
            className="absolute size-5 -translate-x-1/2 -translate-y-3/4 fill-[#006ad9] text-white transition-[left,top] duration-200 motion-reduce:transition-none"
            style={{
              left: 12 + places[selected][1] * 0.76 + "%",
              top: 17 + places[selected][2] * 0.72 + "%",
            }}
          />
        </span>
        <div className="grid gap-1">
          <p role="status" className="text-xl font-semibold">
            {places[selected][0]} 근처
          </p>
          <span className="text-sm text-muted-foreground">
            도보 {times[selected]}분 · 산책 장소 6곳
          </span>
        </div>
      </div>
      <div className="grid gap-2">
        {order.map((edge) => (
          <Drawer
            key={edge}
            onOpenChange={(open) => {
              if (open) {
                setDraft(selected)
                setSide(edge)
              }
            }}
          >
            <DrawerTrigger asChild>
              <Button
                aria-label={
                  edge === "bottom"
                    ? "근처 장소 둘러보기 · 아래에서 열기"
                    : "목록에서 장소 찾기 · 옆에서 열기"
                }
                className="h-14 w-full justify-start rounded-2xl px-4 text-base [&_[data-slot=button-label]]:w-full"
                variant={side === edge ? "default" : "secondary"}
              >
                {edge === "bottom" ? (
                  <ArrowUp aria-hidden />
                ) : (
                  <ArrowLeft aria-hidden />
                )}
                <span>
                  {edge === "bottom"
                    ? "근처 장소 둘러보기"
                    : "목록에서 장소 찾기"}
                </span>
              </Button>
            </DrawerTrigger>
            <DrawerContent
              side={edge}
              snapPoints={edge === "bottom" ? [40, 82] : undefined}
              className="mx-auto max-w-xl gap-1.5"
              scrollLabel="근처 장소 목록"
              footer={
                <div className="flex gap-2">
                  <DrawerClose asChild>
                    <Button variant="secondary">취소</Button>
                  </DrawerClose>
                  <DrawerClose asChild>
                    <Button type="button" onClick={() => setSelected(draft)}>
                      {places[draft][0]} 선택
                    </Button>
                  </DrawerClose>
                </div>
              }
            >
              <DrawerHeader className="shrink-0 px-1 py-0">
                <DrawerTitle>
                  {places[draft][0]} · 도보 {times[draft]}분
                </DrawerTitle>
                <DrawerDescription>
                  {edge === "bottom"
                    ? "손잡이를 끌거나 방향키로 높이를 바꿔 보세요."
                    : "선택을 눌러야 장소가 바뀌어요."}
                </DrawerDescription>
              </DrawerHeader>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="w-fit" variant="outline">
                    이용 안내
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>이용 안내</DialogTitle>
                    <DialogDescription>
                      운영 시간은 장소마다 달라요.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button>확인</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <ul className="shrink-0 divide-y divide-border/60 px-1 pb-1">
                {places.map(([item], index) => (
                  <li key={item}>
                    <button
                      type="button"
                      aria-pressed={draft === index}
                      aria-label={item}
                      onClick={() => setDraft(index)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-4 text-left aria-pressed:bg-muted"
                    >
                      <span
                        aria-hidden
                        className="text-xs font-medium text-muted-foreground tabular-nums"
                      >
                        0{index + 1}
                      </span>
                      <span className="font-medium">{item}</span>
                      <span className="ms-auto text-sm text-muted-foreground tabular-nums">
                        {times[index]}분
                      </span>
                      {draft === index && (
                        <Check aria-hidden className="size-4 text-primary" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </div>
  )
}
