"use client"

import { useId, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Link } from "@/features/smlee/components/link"

export default function Example() {
  const [show, setShow] = useState(false),
    id = useId()
  return (
    <div className="smlee-link-exhibit">
      <h3>숲과 빛의 전시</h3>
      <p>
        작품을 가까이에서 보면 얇게 겹친 종이가 보여요.{" "}
        <span
          onClick={(e) => {
            e.preventDefault()
            setShow(true)
            requestAnimationFrame(() => document.getElementById(id)?.focus())
          }}
        >
          <Link href={"#" + id}>작품 해설 읽기</Link>
        </span>
      </p>
      {show && (
        <section>
          <h3 id={id} tabIndex={-1}>
            종이 위에 남은 햇빛
          </h3>
          <p>
            아침마다 달라지는 그림자를 반투명 종이에 옮겨 열두 장으로 겹쳤어요.
          </p>
          <ActionButton
            variant="secondary"
            onClick={(e) => {
              e.currentTarget
                .closest(".smlee-link-exhibit")
                ?.querySelector("a")
                ?.focus()
              setShow(false)
            }}
          >
            소개로 돌아가기
          </ActionButton>
        </section>
      )}
    </div>
  )
}
