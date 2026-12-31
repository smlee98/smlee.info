"use client"

import { useId } from "react"
import { copyToClipboardWithEvent } from "@/utils/copy"
import { decodeEmail } from "@/utils/string"
import { useTiks } from "@rexa-developer/tiks/react"
import { MailIcon } from "lucide-react"
import { useHotkeys } from "react-hotkeys-hook"
import { toast } from "sonner"

import { trackEvent } from "@/lib/events"
import { useIsClient } from "@/hooks/use-is-client"
import { CopyButton } from "@/components/copy-button"

import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"
import { RevealEncodedTextScript } from "./reveal-encoded-text"

type EmailItemProps = {
  emailB64: string
}

export function EmailItem({ emailB64 }: EmailItemProps) {
  const id = useId()
  const isClient = useIsClient()
  const emailDecoded = decodeEmail(emailB64)

  const { success } = useTiks()

  useHotkeys("shift+e", async () => {
    const copied = await copyToClipboardWithEvent(emailDecoded, {
      name: "copy_email",
      properties: {
        method: "keyboard",
        key: "shift+e",
      },
    })
    if (!copied) {
      toast.error(
        "이메일 주소를 복사하지 못했어요. 주소를 직접 선택해 복사해 주세요."
      )
      return
    }
    success()
    toast.success("이메일 주소를 복사했어요")
  })

  return (
    <IntroItem className="group">
      <IntroItemIcon>
        <MailIcon />
      </IntroItemIcon>

      <IntroItemContent className="flex">
        <IntroItemLink
          id={id}
          href={isClient ? `mailto:${emailDecoded}` : ""}
          suppressHydrationWarning
        >
          {isClient ? emailDecoded : ""}
        </IntroItemLink>
      </IntroItemContent>

      <div className="-translate-x-3 translate-y-0.5 opacity-0 transition-opacity ease-out group-hover:opacity-100 @max-[20rem]/site:translate-x-0 @max-[20rem]/site:opacity-100">
        <CopyButton
          className="rounded-md border-none text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
          variant="ghost"
          size="icon-xs"
          aria-label="이메일 주소 복사"
          text={() => emailDecoded}
          onCopySuccess={() => {
            trackEvent({
              name: "copy_email",
              properties: {
                method: "button",
              },
            })
          }}
        />
      </div>

      <RevealEncodedTextScript id={id} textB64={emailB64} />
    </IntroItem>
  )
}
