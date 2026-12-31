"use client"

import { useState } from "react"

import { Map } from "@/features/smlee/components/map"

export default function Example() {
  const [region, set] = useState("북쪽"),
    [selected, choose] = useState("a")
  const places = [
    { id: "a", name: "쉼터", x: 35, y: 60 },
    { id: "b", name: "식수대", x: 68, y: 28 },
  ]
  return (
    <Map
      regions={["북쪽", "남쪽", "동쪽"]}
      region={region}
      places={
        region === "동쪽"
          ? []
          : region === "북쪽"
            ? places
            : [{ id: "c", name: "산책로", x: 48, y: 48 }]
      }
      selected={selected}
      onRegion={(r) => {
        set(r)
        choose("")
      }}
      onSelect={choose}
    />
  )
}
