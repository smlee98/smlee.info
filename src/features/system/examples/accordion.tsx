"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function Example({
  appearance = "box",
}: { appearance?: "box" | "list" } = {}) {
  return (
    <Accordion type="single" collapsible className="grid w-full max-w-64 gap-2">
      <AccordionItem appearance={appearance} value="one">
        <AccordionTrigger>공유 링크는 누가 볼 수 있나요?</AccordionTrigger>
        <AccordionContent>링크를 가진 멤버만 볼 수 있어요.</AccordionContent>
      </AccordionItem>
      <AccordionItem appearance={appearance} value="two">
        <AccordionTrigger>공유를 중단할 수 있나요?</AccordionTrigger>
        <AccordionContent>설정에서 링크를 끌 수 있어요.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
