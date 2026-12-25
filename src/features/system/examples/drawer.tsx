"use client"

import { Button } from "@/components/ui/button"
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
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <div className="grid gap-1">
        <p className="text-sm font-semibold">드립백 9개 외 2개</p>
        <p className="text-xs text-muted-foreground">배송 준비 중</p>
      </div>
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">주문 내역 보기</Button>
        </DrawerTrigger>
        <DrawerContent side="right">
          <DrawerHeader>
            <DrawerTitle>주문 내역</DrawerTitle>
            <DrawerDescription>배송 준비 중인 주문이에요.</DrawerDescription>
          </DrawerHeader>
          <ul className="space-y-2">
            {["드립백 9개", "스테인리스 텀블러", "디카페인 원두"].map((i) => (
              <li className="rounded-xl bg-muted p-3" key={i}>
                {i}
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
