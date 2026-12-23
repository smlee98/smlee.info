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
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">장소 둘러보기</Button>
      </DrawerTrigger>
      <DrawerContent snapPoints={[40, 82]} className="mx-auto w-full max-w-xl">
        <DrawerHeader>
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
        <ul className="space-y-2">
          {[
            "연남동 산책길",
            "망원 한강공원",
            "문화비축기지",
            "서울숲",
            "용산가족공원",
            "노들섬",
          ].map((i) => (
            <li className="rounded-xl bg-muted p-3" key={i}>
              {i}
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}
