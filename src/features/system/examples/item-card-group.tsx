"use client"

import { useState } from "react"
import { BookOpen, File, Image } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ItemCard, ItemCardGroup } from "@/components/ui/display"

const data = [
  { title: "디자인 시스템 사용 가이드", Icon: BookOpen },
  { title: "발표 자료", Icon: File },
  { title: "키 비주얼", Icon: Image },
]
export default function Example() {
  const [selected, setSelected] = useState(data[0].title)
  return (
    <div className="@container w-full max-w-xl">
      <ItemCardGroup
        aria-label="팀 자료실"
        className="mx-auto w-full max-w-72 @min-[30rem]:max-w-none @min-[30rem]:grid-cols-3 @min-[30rem]:[&_article]:h-full @min-[30rem]:[&_article]:flex-col @min-[30rem]:[&_article]:items-start @min-[30rem]:[&_article>span]:aspect-[5/2] @min-[30rem]:[&_article>span]:h-auto @min-[30rem]:[&_article>span]:w-full @min-[30rem]:[&_button]:mt-auto @min-[30rem]:[&_button]:w-full"
      >
        {data.map(({ title, Icon }) => (
          <li
            key={title}
            className="min-w-0 rounded-[var(--ui-radius-control,1rem)] has-aria-pressed:ring-1 has-aria-pressed:ring-[var(--ui-action,var(--primary))]"
          >
            <ItemCard
              title={title}
              description="팀 자료실"
              media={<Icon />}
              action={
                <Button
                  size="sm"
                  variant={selected === title ? "secondary" : "ghost"}
                  aria-label={title + " 선택"}
                  aria-pressed={selected === title}
                  onClick={() => setSelected(title)}
                >
                  {selected === title ? "선택됨" : "선택"}
                </Button>
              }
            />
          </li>
        ))}
      </ItemCardGroup>
    </div>
  )
}
