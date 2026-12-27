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

const products = [
  { title: "드립백 9개", option: "미디엄 로스트 · 9개입", price: 13500 },
  { title: "스테인리스 텀블러", option: "실버 · 350ml", price: 24000 },
  { title: "디카페인 원두", option: "홀빈 · 200g", price: 16000 },
]
const cost = products.reduce((sum, item) => sum + item.price, 0)
const won = (amount: number) => amount.toLocaleString("ko-KR") + "원"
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
        <DrawerContent side="right" scrollLabel="주문 상세 내용">
          <DrawerHeader className="sticky top-0 z-10 shrink-0 border-b border-border/70 bg-popover ps-0 pe-9">
            <DrawerTitle>주문 내역</DrawerTitle>
            <DrawerDescription>배송 준비 중인 주문이에요.</DrawerDescription>
          </DrawerHeader>
          <ul className="shrink-0 divide-y divide-border/60 px-1">
            {products.map(({ title, option, price }) => (
              <li className="grid gap-1 py-4" key={title}>
                <span className="font-medium">{title}</span>
                <span className="text-xs text-muted-foreground">{option}</span>
                <strong className="mt-1 tabular-nums">{won(price)}</strong>
              </li>
            ))}
          </ul>
          <dl className="grid shrink-0 grid-cols-[1fr_auto] gap-3 rounded-2xl bg-muted/50 p-4 text-[13px] [&_dd]:text-end [&_dd]:tabular-nums">
            <dt>상품 금액</dt>
            <dd>{won(cost)}</dd>
            <dt>배송비</dt>
            <dd>무료</dd>
            <dt className="font-semibold">결제 금액</dt>
            <dd className="font-semibold">{won(cost)}</dd>
          </dl>
          <section className="grid shrink-0 gap-2 px-1 pb-4 text-sm">
            <h3 className="font-semibold">배송과 반품</h3>
            <p className="text-[13px]/6 break-keep text-muted-foreground">
              상품 세 가지를 한 번에 보내요. 발송 후 이틀 안에 받아볼 수 있어요.
            </p>
            <p className="text-[13px]/6 break-keep text-muted-foreground">
              포장을 열기 전이라면 상품을 받은 날부터 7일 안에 반품을 신청할 수
              있어요.
            </p>
          </section>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
