"use client"

import { useState } from "react"

import { NotificationsFlow } from "@/features/smlee/blocks/block-notifications"

export default function Example() {
  const [values, setValues] = useState({
    "mail.마감 알림": false,
    "mail.댓글": true,
    "app.마감 알림": true,
    "app.댓글": true,
  })
  const [failed, setFailed] = useState(false)
  return (
    <NotificationsFlow
      channels={[
        { id: "mail", title: "메일" },
        { id: "app", title: "앱" },
      ]}
      preferences={values}
      onSave={async (next) => {
        if (!failed) {
          setFailed(true)
          throw Error()
        }
        setValues(next as typeof values)
      }}
    />
  )
}
