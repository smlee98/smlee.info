"use client"

import { useState } from "react"

import { Card } from "@/features/smlee/components/card"

export default function Example({ sample }: { sample: string }) {
  const [selected, choose] = useState(""),
    [saved, store] = useState<string[]>([]),
    [detail, open] = useState(""),
    [size, resize] = useState(17)
  const group = sample === "item-card-group"
  return (
    <div className="smlee-stack">
      {(group ? ["산책길", "놀이터", "오솔길"] : ["산책길"]).map((title) => (
        <Card
          key={title}
          title={title + ".pdf"}
          excerpt={
            title === detail
              ? "버스 정류장에서 숲 입구까지 걸어서 12분이에요."
              : "도시의 작은 숲 지도"
          }
          onOpen={() => open(detail === title ? "" : title)}
          saved={saved.includes(title)}
          onSave={(v) =>
            store(v ? [...saved, title] : saved.filter((x) => x !== title))
          }
          selected={selected === title}
          onSelect={group ? () => choose(title) : undefined}
          textSize={size}
          onTextSize={sample === "card" ? resize : undefined}
          onOffline={sample === "item-card" ? () => open(title) : undefined}
        />
      ))}
    </div>
  )
}
