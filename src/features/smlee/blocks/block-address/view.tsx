"use client"

import { useRef, useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Input } from "@/features/smlee/components/input"
import { ListBox } from "@/features/smlee/components/list-box"
import { SearchField } from "@/features/smlee/components/search-field"

import type { AddressFlowProps } from "./props"

import "./style.css"

export function AddressFlow({
  onSearch,
  onConfirm,
  initial = "",
}: AddressFlowProps) {
  const [query, setQuery] = useState(initial)
  const [base, setBase] = useState("")
  const [detail, setDetail] = useState("")
  const [list, setList] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [manual, setManual] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState("")
  const request = useRef(0)
  async function search(value: string) {
    if (!value.trim()) return
    const n = ++request.current
    setBusy(true)
    setError("")
    setSearched(true)
    setBase("")
    setList([])
    try {
      const found = await onSearch(value.trim())
      if (n === request.current) {
        setList([...new Set(found)])
      }
    } catch {
      if (n === request.current)
        setError("검색하지 못했어요. 다시 검색하거나 직접 입력해 주세요.")
    } finally {
      if (n === request.current) setBusy(false)
    }
  }
  function update(value: string) {
    request.current++
    setQuery(value)
    setList([])
    setBusy(false)
    setSearched(false)
    setBase("")
    setError("")
  }
  return (
    <section className="smlee-block-address">
      <h2>주소 찾기</h2>
      <div className="smlee-block-address-layout">
        <div className="smlee-stack">
          {manual ? (
            <Input label="기본 주소" value={base} onChange={setBase} />
          ) : (
            <>
              <SearchField
                label="도로명 또는 건물명"
                value={query}
                onChange={update}
                onSearch={(v) => void search(v)}
                pending={busy}
                submitOnly
              />
              {error && (
                <p role="alert" className="smlee-error">
                  {error}
                </p>
              )}
              {searched && !busy && !error && (
                <p role="status">
                  {list.length
                    ? list.length + "개 주소를 찾았어요."
                    : "일치하는 주소가 없어요."}
                </p>
              )}
              {list.length > 0 && (
                <ListBox
                  label="검색한 주소"
                  items={list.map((address) => ({
                    id: address,
                    label: address,
                  }))}
                  selected={base ? [base] : []}
                  onChange={([address]) => setBase(address ?? "")}
                />
              )}
            </>
          )}
          <ActionButton
            variant="secondary"
            onClick={() => {
              request.current++
              setBusy(false)
              setManual(!manual)
              setBase(manual ? "" : query)
              setError("")
            }}
          >
            {manual ? "주소 검색하기" : "직접 입력하기"}
          </ActionButton>
        </div>
        {base.trim() && (
          <div className="smlee-block-address-summary">
            <Input label="상세 위치" value={detail} onChange={setDetail} />
            <h3>최종 주소</h3>
            <p>
              {base} {detail}
            </p>
            <Button
              label="이 주소 사용"
              onPress={() => onConfirm(base.trim(), detail.trim())}
            />
          </div>
        )}
      </div>
    </section>
  )
}
