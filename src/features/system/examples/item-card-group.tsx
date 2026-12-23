"use client"

import { useState } from "react"
import { BookOpen, File, Image } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ItemCard, ItemCardGroup } from "@/components/ui/display"

const data = [
  { title: "디자인 가이드", Icon: BookOpen },
  { title: "발표 자료", Icon: File },
  { title: "키 비주얼", Icon: Image },
]
export default function Example() {
  const [selected, setSelected] = useState(data[0].title)
  return (
    <ItemCardGroup className="w-full max-w-60">
      {data.map(({ title, Icon }) => (
        <li key={title}>
          <ItemCard
            title={title}
            description="팀 자료실"
            media={<Icon />}
            action={
              <Button
                size="xs"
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
  )
}
