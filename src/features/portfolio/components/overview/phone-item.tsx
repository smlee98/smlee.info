"use client"

import { useId } from "react"
import { copyToClipboardWithEvent } from "@/utils/copy"
import { decodePhoneNumber } from "@/utils/string"
import { useTiks } from "@rexa-developer/tiks/react"
import { PhoneIcon } from "lucide-react"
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

type PhoneItemProps = {
  phoneNumberB64: string
  formattedB64: string
}

export function PhoneItem({ phoneNumberB64, formattedB64 }: PhoneItemProps) {
  const id = useId()
  const isClient = useIsClient()
  const phoneNumberDecoded = decodePhoneNumber(phoneNumberB64)

  const { success } = useTiks()

  useHotkeys("shift+p", async () => {
    const copied = await copyToClipboardWithEvent(phoneNumberDecoded, {
      name: "copy_phone_number",
      properties: {
        method: "keyboard",
        key: "shift+p",
      },
    })
    if (!copied) {
      toast.error(
        "전화번호를 복사하지 못했어요. 번호를 직접 선택해 복사해 주세요."
      )
      return
    }
    success()
    toast.success("전화번호를 복사했어요")
  })

  return (
    <IntroItem className="group">
      <IntroItemIcon>
        <PhoneIcon />
      </IntroItemIcon>

      <IntroItemContent className="flex">
        <IntroItemLink
          id={id}
          href={isClient ? `tel:${phoneNumberDecoded}` : ""}
          suppressHydrationWarning
        >
          {isClient ? decodePhoneNumber(formattedB64) : ""}
        </IntroItemLink>
      </IntroItemContent>

      <div className="-translate-x-3 translate-y-px opacity-0 transition-opacity ease-out group-hover:opacity-100 @max-[20rem]/site:translate-x-0 @max-[20rem]/site:opacity-100">
        <CopyButton
          className="rounded-md border-none text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
          variant="ghost"
          size="icon-xs"
          aria-label="전화번호 복사"
          text={() => phoneNumberDecoded}
          onCopySuccess={() => {
            trackEvent({
              name: "copy_phone_number",
              properties: {
                method: "button",
              },
            })
          }}
        />
      </div>

      <RevealEncodedTextScript id={id} textB64={formattedB64} />
    </IntroItem>
  )
}
