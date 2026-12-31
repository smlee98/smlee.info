"use client"

import { useState } from "react"

import { DevicesFlow } from "@/features/smlee/blocks/block-devices"

export default function Example() {
  const [devices, setDevices] = useState([
    {
      id: "desktop",
      name: "작업실 컴퓨터",
      lastSeen: new Date(2026, 5, 18, 10, 30),
      current: true,
    },
    {
      id: "home",
      name: "태블릿",
      lastSeen: new Date(2026, 5, 17, 20, 50),
      current: false,
    },
    {
      id: "travel",
      name: "태블릿",
      lastSeen: new Date(2026, 5, 15, 9, 20),
      current: false,
    },
  ])
  return (
    <DevicesFlow
      devices={devices}
      onRevoke={async (id) =>
        setDevices((prev) => prev.filter((x) => x.id !== id))
      }
    />
  )
}
