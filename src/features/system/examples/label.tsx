"use client"

import { useId } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function Example() {
  const id = useId()
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Label
        htmlFor={id}
        className="w-fit cursor-text gap-1 leading-5 whitespace-nowrap"
      >
        이메일
        <span aria-hidden className="text-destructive">
          *
        </span>
      </Label>
      <Input type="email" id={id} required placeholder="name@example.com" />
    </div>
  )
}
