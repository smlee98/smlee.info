"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export default function Example() {
  return (
    <Accordion
      type="multiple"
      defaultValue={["shipping"]}
      className="w-full max-w-64"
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
