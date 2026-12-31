"use client"

import { useState } from "react"

import { AddressFlow } from "@/features/smlee/blocks/block-address"

export default function Example() {
  const [address, setAddress] = useState("")
  const [failed, setFailed] = useState(false)
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        예시 주소는 솔밭길이에요. 첫 검색은 연결 오류를 재현해요.
      </p>
      <AddressFlow
        initial="솔밭길"
        onSearch={async (query) => {
          if (!failed) {
            setFailed(true)
            throw Error()
          }
          return ["솔밭길 12 새봄 도서관", "솔밭길 18 어린이 도서관"].filter(
            (x) => x.includes(query)
          )
        }}
        onConfirm={(base, detail) => setAddress(base + " " + detail)}
      />
      {address && <p role="status">배송지에 {address}을 추가했어요.</p>}
    </div>
  )
}
