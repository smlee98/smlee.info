"use client"

import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export default function Example() {
  return (
    <Collapsible className="w-full max-w-56 text-sm tabular-nums">
      <div className="flex justify-between text-base font-semibold">
        <span>결제 금액</span>15,500원
      </div>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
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
