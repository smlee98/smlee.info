"use client"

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

export default function Example() {
  return (
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <div className="grid gap-1">
        <p className="text-sm font-semibold">연남동 산책길 근처</p>
        <p className="text-xs text-muted-foreground">
          가볼 만한 장소 6곳을 모았어요.
        </p>
      </div>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">장소 둘러보기</Button>
        </DrawerTrigger>
        <DrawerContent
          snapPoints={[40, 82]}
          className="mx-auto w-full max-w-xl gap-1.5"
          scrollLabel="근처 장소 목록"
          footer={
            <DrawerClose asChild>
              <Button type="button">확인</Button>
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
            {[
              "연남동 산책길",
              "망원 한강공원",
              "문화비축기지",
              "서울숲",
              "용산가족공원",
              "노들섬",
            ].map((item, index) => (
              <li className="flex items-center gap-3 py-4" key={item}>
                <span
                  aria-hidden
                  className="text-xs font-medium text-muted-foreground tabular-nums"
                >
                  0{index + 1}
                </span>
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
