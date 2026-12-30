"use client"

import { ChevronDown } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export function AccordionExample({
  appearance = "box",
}: { appearance?: "box" | "list" } = {}) {
  return (
    <Accordion
      type="single"
      collapsible
      className="grid w-full max-w-64 gap-1 [&_button]:text-[15px]"
    >
      <AccordionItem appearance={appearance} value="one">
        <AccordionTrigger>공유 링크는 누가 볼 수 있나요?</AccordionTrigger>
        <AccordionContent>
          링크를 가진 멤버만 볼 수 있어요.
          <span className="mt-2 block font-medium">
            팀 외부 접근은 차단돼요.
          </span>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem appearance={appearance} value="two">
        <AccordionTrigger>공유를 중단할 수 있나요?</AccordionTrigger>
        <AccordionContent>
          설정에서 링크를 끌 수 있어요.
          <span className="mt-2 block font-medium">
            기존 링크도 바로 만료돼요.
          </span>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

export function DisclosureExample() {
  return (
    <Collapsible className="w-full max-w-64 text-[15px] tabular-nums">
      <div className="flex justify-between text-base font-semibold">
        <span>결제 금액</span>15,500원
      </div>
      <div className="mt-2 flex h-2 gap-1" aria-hidden>
        <span className="flex-[30] rounded-s-full bg-(--ui-action,var(--primary))" />
        <span className="flex-1 rounded-e-full bg-muted-foreground" />
      </div>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="default"
          className="group -ms-2 mt-2 text-muted-foreground"
        >
          수수료 내역
          <ChevronDown className="transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="grid grid-cols-[1fr_auto] gap-2 border-t pt-3 text-muted-foreground">
          <dt>이용료</dt>
          <dd>15,000원</dd>
          <dt>수수료</dt>
          <dd className="text-end">500원</dd>
        </dl>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function MultipleExample() {
  return (
    <Accordion
      type="multiple"
      defaultValue={["shipping"]}
      className="w-full max-w-64 [&_button]:text-[15px]"
    >
      <AccordionItem value="shipping">
        <AccordionTrigger>배송</AccordionTrigger>
        <AccordionContent>출고 이후 이틀 안에 도착해요.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="return">
        <AccordionTrigger>교환과 반품</AccordionTrigger>
        <AccordionContent>
          받은 날부터 7일 이내에 신청할 수 있어요.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
