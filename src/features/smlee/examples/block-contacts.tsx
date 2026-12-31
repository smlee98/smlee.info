"use client"

import { useState } from "react"

import { ContactsFlow } from "@/features/smlee/blocks/block-contacts"

export default function Example() {
  const [list, setList] = useState([
    { id: "a", email: "book@example.test", verified: true },
  ])
  const [primary, setPrimary] = useState("a")
  const [sent, setSent] = useState(false)
  return (
    <div className="smlee-stack">
      <ContactsFlow
        addresses={list}
        primaryId={primary}
        onSend={async () => setSent(true)}
        onVerify={async (email, code) => {
          if (code !== "862094") throw Error()
          setList((prev) => [
            ...prev.filter((a) => a.email !== email),
            { id: email, email, verified: true },
          ])
          setSent(false)
          return email
        }}
        onPrimary={async (id) => setPrimary(id)}
        onRemove={async (id) =>
          setList((prev) => prev.filter((a) => a.id !== id))
        }
      />
      {sent && <p role="status">받은 예시 코드는 862094예요.</p>}
    </div>
  )
}
