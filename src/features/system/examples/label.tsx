"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function Example() {
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Label htmlFor="label-email">
        이메일{" "}
        <span aria-hidden className="text-destructive">
          *
        </span>
      </Label>
      <Input
        type="email"
        id="label-email"
        required
        placeholder="name@example.com"
      />
    </div>
  )
}
