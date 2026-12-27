"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

export default function Example() {
  const [path, edit] = useState("projects")
  const id = useId()
  const toastOptions = useToastOptions()
  const [failed, setFailed] = useState(false)
  const request = useRef<symbol | null>(null)
  useEffect(
    () => () => {
      request.current = null
    },
    []
  )
  return (
    <div className="relative w-full max-w-64">
      <InputGroup className="h-10">
        <InputGroupInput
          aria-label="주소 경로"
          aria-describedby={failed ? id : undefined}
          value={path}
          onChange={(event) => {
            const value = event.target.value
            // A pasted link and a path share the same non-editable origin.
            edit(
              value.replace(
                /^(?:(?:https?:\/\/)?(?:www\.)?smlee\.info(?:\/|$)|\/)+/i,
                ""
              )
            )
            request.current = null
            setFailed(false)
          }}
        />
        <InputGroupAddon>smlee.info/</InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-sm"
            aria-label="주소 복사"
            onClick={async () => {
              if (request.current) return
              const task = Symbol()
              request.current = task
              try {
                await navigator.clipboard.writeText(
                  "https://smlee.info/" + path
                )
                if (request.current !== task) return
                setFailed(false)
                toast.success("주소를 복사했어요.", toastOptions())
              } catch {
                if (request.current === task) setFailed(true)
              } finally {
                if (request.current === task) request.current = null
              }
            }}
          >
            <Copy />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {failed && (
        <span
          id={id}
          className="absolute top-full mt-2 text-xs text-muted-foreground"
          role="status"
        >
          주소를 직접 복사해 주세요.
        </span>
      )}
    </div>
  )
}
