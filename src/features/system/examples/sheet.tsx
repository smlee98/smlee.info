"use client"

import { useState } from "react"
import { Check, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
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

const places = [
  ["연남동 산책길", 31, 29],
  ["망원 한강공원", 16, 52],
  ["문화비축기지", 11, 18],
  ["서울숲", 89, 54],
  ["용산가족공원", 64, 67],
  ["노들섬", 47, 81],
] as const

export default function Example() {
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState(0)
  return (
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <div
        aria-hidden
        className="relative h-28 w-full overflow-hidden rounded-2xl bg-emerald-500/10"
      >
        <svg
          className="size-full"
          viewBox="0 0 256 96"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-5 30 Q70 89 127 80 T266 50"
            stroke="currentColor"
            className="text-sky-400/35"
            strokeWidth="12"
          />
          <path
            d="M0 12L88 48L190 24L256 28 M15 90L125 0 M74 96L153 0 M145 0L207 96 M2 71L240 11"
            stroke="currentColor"
            className="text-foreground/10"
            strokeWidth="3"
          />
        </svg>
        {places.map(([name, x, y], i) => (
          <span
            key={name}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: x + "%", top: y + "%" }}
          >
            {i === selected ? (
              <MapPin className="size-6 fill-primary text-white drop-shadow-sm" />
            ) : (
              <span className="block size-2.5 rounded-full border-2 border-card bg-muted-foreground/70" />
            )}
          </span>
        ))}
      </div>
      <div className="grid w-full gap-1 text-start">
        <p role="status" className="text-sm font-semibold">
          {places[selected][0]} 근처
        </p>
        <p className="text-xs text-muted-foreground">
          가볼 만한 장소 6곳을 모았어요.
        </p>
      </div>
      <Drawer
        onOpenChange={(open) => {
          if (open) setDraft(selected)
        }}
      >
        <DrawerTrigger asChild>
          <Button className="w-full" variant="secondary">
            장소 둘러보기
          </Button>
        </DrawerTrigger>
        <DrawerContent
          snapPoints={[40, 82]}
          className="mx-auto w-full max-w-xl gap-1.5"
          scrollLabel="근처 장소 목록"
          footer={
            <DrawerClose asChild>
              <Button type="button" onClick={() => setSelected(draft)}>
                {places[draft][0]} 선택
              </Button>
            </DrawerClose>
          }
        >
          <DrawerHeader className="shrink-0 px-1 py-0">
            <DrawerTitle>근처 장소</DrawerTitle>
            <DrawerDescription>
              손잡이를 끌거나 방향키로 높이를 바꿔 보세요.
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
                  {draft === index && (
                    <Check
                      aria-hidden
                      className="ms-auto size-4 text-primary"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
