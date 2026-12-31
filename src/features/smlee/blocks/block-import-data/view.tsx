"use client"

import { useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Field, Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"
import { Select } from "@/features/smlee/components/select"

import type { ImportDataFlowProps } from "./props"

import "./style.css"

export function ImportDataFlow({
  columns,
  onRead,
  onImport,
}: ImportDataFlowProps) {
  const [data, setData] = useState<string[][]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)
  const table = useRef<HTMLDivElement>(null)
  const headers = data[0] ?? []
  const records = data.slice(1)
  const missing = columns.some((c) => c.required && mapping[c.id] === undefined)
  const invalid = records.flatMap((row, i) =>
    columns.flatMap((c) => {
      const value = row[Number(mapping[c.id])] ?? ""
      const reason =
        c.required && !value.trim()
          ? "값을 입력해 주세요."
          : c.id.toLowerCase().includes("date") &&
              value &&
              (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
                Number.isNaN(Date.parse(value)) ||
                new Date(value).toISOString().slice(0, 10) !== value)
            ? "연도-월-일 순서로 입력해 주세요."
            : ""
      return reason ? [{ row: i, field: c.id, reason }] : []
    })
  )
  async function read(file?: File) {
    if (!file || pending) return
    setPending(true)
    setError("")
    try {
      const rows = await onRead(file)
      if (!rows[0]?.length || rows.length < 2) throw Error()
      setMapping(
        Object.fromEntries(
          columns.flatMap((c) => {
            const i = rows[0].findIndex((v) => v === c.title || v === c.id)
            return i < 0 ? [] : [[c.id, String(i)]]
          })
        )
      )
      setData(rows)
      setDone(false)
    } catch {
      setError(
        "표를 읽지 못했어요. 제목 행과 내용이 있는 파일을 선택해 주세요."
      )
    } finally {
      setPending(false)
    }
  }
  async function submit() {
    if (missing || invalid.length || pending) return
    setPending(true)
    setError("")
    try {
      await onImport(
        records.map((row) =>
          Object.fromEntries(
            columns
              .filter((c) => mapping[c.id] !== undefined)
              .map((c) => [c.id, row[Number(mapping[c.id])]])
          )
        )
      )
      setDone(true)
    } catch {
      setError("가져오지 못했어요. 수정한 내용을 확인하고 다시 시도해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-import-data">
      <h2>데이터 가져오기</h2>
      <Label className="smlee-stack">
        표 파일 선택
        <TextInput
          variant="plain"
          type="file"
          accept=".csv,text/csv"
          disabled={pending}
          onChange={(e) => void read(e.target.files?.[0])}
        />
      </Label>
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
      {done ? (
        <p role="status">{records.length}행을 가져왔어요.</p>
      ) : (
        data.length > 0 && (
          <>
            <div className="smlee-block-import-data-layout">
              <div className="smlee-stack">
                <h3>열 연결</h3>
                {columns.map((c) => (
                  <Select
                    key={c.id}
                    label={c.title + (c.required ? " · 필수" : "")}
                    value={mapping[c.id] ?? ""}
                    options={[
                      { id: "", label: "연결 안 함" },
                      ...headers.map((label, i) => ({
                        id: String(i),
                        label,
                        disabled: Object.entries(mapping).some(
                          ([key, v]) => key !== c.id && v === String(i)
                        ),
                      })),
                    ]}
                    onChange={(value) =>
                      setMapping((prev) => {
                        const next = { ...prev }
                        if (value) next[c.id] = value
                        else delete next[c.id]
                        return next
                      })
                    }
                  />
                ))}
              </div>
              <div className="smlee-stack" ref={table}>
                <h3>확인할 내용</h3>
                <p role="status">
                  {missing
                    ? "필수 열을 연결해 주세요."
                    : invalid.length
                      ? invalid.length + "개 값을 확인해 주세요."
                      : "모든 행을 확인했어요."}
                </p>
                {invalid.length > 0 && (
                  <ActionButton
                    variant="secondary"
                    onClick={() =>
                      table.current
                        ?.querySelector<HTMLInputElement>("[aria-invalid=true]")
                        ?.focus()
                    }
                  >
                    첫 오류로 이동
                  </ActionButton>
                )}
                {records.map((row, i) => (
                  <Field key={i} legend={i + 1 + "행"}>
                    {columns
                      .filter((c) => mapping[c.id] !== undefined)
                      .map((c) => {
                        const column = Number(mapping[c.id]),
                          issue = invalid.find(
                            (v) => v.row === i && v.field === c.id
                          )
                        return (
                          <Label key={c.id}>
                            {c.title}
                            <TextInput
                              aria-invalid={!!issue}
                              readOnly={pending}
                              value={row[column] ?? ""}
                              onChange={(e) => {
                                const value = e.target.value
                                setData((prev) =>
                                  prev.map((r, n) => {
                                    if (n !== i + 1) return r
                                    const next = r.slice()
                                    next[column] = value
                                    return next
                                  })
                                )
                              }}
                            />
                            {issue && (
                              <span className="smlee-error">
                                {issue.reason}
                              </span>
                            )}
                          </Label>
                        )
                      })}
                  </Field>
                ))}
              </div>
            </div>
            <ActionButton
              disabled={pending || missing || invalid.length > 0}
              onClick={() => void submit()}
            >
              행 {records.length}개 가져오기
            </ActionButton>
          </>
        )
      )}
    </section>
  )
}
