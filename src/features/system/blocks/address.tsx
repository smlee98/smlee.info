"use client"

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { ArrowRight, Building2, Check } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Combobox } from "@/components/ui/autocomplete"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export type AddressCandidate = { value: string; label: string; postal: string }
const addresses: readonly AddressCandidate[] = [
  { value: "studio", label: "서울 성동구 연무장길 17", postal: "04782" },
  { value: "office", label: "서울 마포구 월드컵북로 21", postal: "04001" },
  { value: "library", label: "서울 용산구 한강대로 23", postal: "04377" },
]
export type Address = { postal: string; street: string; detail: string }
export default function Example({
  onSave,
  findAddresses,
}: {
  onSave?: (address: Address) => void | Promise<void>
  findAddresses?: (
    query: string,
    signal: AbortSignal
  ) => Promise<readonly AddressCandidate[]>
} = {}) {
  const id = useId()
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState<string[]>([])
  const [manual, setManual] = useState(false)
  const [postal, setPostal] = useState("")
  const [street, setStreet] = useState("")
  const [detail, setDetail] = useState("")
  const [saved, setSaved] = useState<Address>()
  const [error, setError] = useState<{ field: string; message: string }>()
  const { pending, run } = useSingleRequest()
  const [candidates, setCandidates] = useState<readonly AddressCandidate[]>(
    findAddresses ? [] : addresses
  )
  const [loading, setLoading] = useState(false)
  const search = useRef<AbortController | null>(null)
  useEffect(() => () => search.current?.abort(), [])
  function cancelSearch() {
    search.current?.abort()
    search.current = null
    setLoading(false)
  }
  async function lookup(query: string) {
    setQuery(query)
    cancelSearch()
    setError(undefined)
    setPicked([])
    if (!findAddresses) return
    setCandidates([])
    if (!query.trim()) return
    const request = new AbortController()
    search.current = request
    setLoading(true)
    try {
      const results = await findAddresses(query.trim(), request.signal)
      if (!request.signal.aborted) setCandidates(results)
    } catch {
      if (!request.signal.aborted)
        setError({
          field: "search",
          message: "주소를 찾지 못했어요. 다시 검색하거나 직접 입력해 주세요.",
        })
    } finally {
      if (!request.signal.aborted) {
        search.current = null
        setLoading(false)
      }
    }
  }
  const form = useRef<HTMLFormElement>(null)
  const changeMode = useRef<HTMLButtonElement>(null)
  const recap = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    if (saved && document.activeElement === document.body)
      recap.current?.focus()
  }, [saved])
  const item = candidates.find((a) => a.value === picked[0])
  function switchMode() {
    cancelSearch()
    if (!manual && item) {
      setPostal(item.postal)
      setStreet(item.label)
    }
    setManual(!manual)
    setError(undefined)
    if (!manual)
      requestAnimationFrame(() =>
        form.current
          ?.querySelector<HTMLInputElement>('[name="postal"]')
          ?.focus()
      )
  }
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending || loading) return
    const result = {
      postal: manual ? postal.trim() : (item?.postal ?? ""),
      street: manual ? street.trim() : (item?.label ?? ""),
      detail: detail.trim(),
    }
    const field = !/^\d{5}$/.test(result.postal)
      ? manual
        ? "postal"
        : "search"
      : !result.street
        ? "street"
        : !result.detail
          ? "detail"
          : ""
    if (field) {
      setError({
        field,
        message:
          field === "postal"
            ? "우편번호 숫자 5자리를 입력해 주세요."
            : field === "search"
              ? "찾은 주소를 선택하거나 직접 입력해 주세요."
              : field === "street"
                ? "도로명과 건물 번호를 입력해 주세요."
                : "상세 주소를 입력해 주세요. 층이나 호수가 없다면 ‘없음’을 입력하면 돼요.",
      })
      form.current
        ?.querySelector<HTMLInputElement>(
          field === "search" ? '[role="combobox"]' : '[name="' + field + '"]'
        )
        ?.focus()
      return
    }
    setError(undefined)
    const saved = await run(() => onSave?.(result))
    if (!saved) return
    if (saved.ok) setSaved(result)
    else
      setError({
        field: "form",
        message: "주소를 저장하지 못했어요. 다시 시도해 주세요.",
      })
  }
  return (
    <section
      className="mx-auto w-full max-w-[30rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
      data-block-preview="address"
      aria-labelledby={id + "-title"}
    >
      <h2
        ref={recap}
        tabIndex={-1}
        id={id + "-title"}
        className="text-[24px]/8 font-semibold tracking-tight break-keep outline-none"
      >
        {saved ? "주소를 확인했어요" : "어디로 보내 드릴까요?"}
      </h2>
      <p className="mt-2 text-sm break-keep text-muted-foreground">
        {saved
          ? "입력한 배송지를 확인해 주세요."
          : "도로명과 건물 번호로 찾아보세요."}
      </p>
      {saved ? (
        <div className="mt-5 grid gap-4">
          <div className="flex items-start gap-3 border-y border-border py-4 text-base">
            <Check
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
            <div className="min-w-0 wrap-anywhere">
              <b>{saved.street}</b>
              <p className="mt-1 text-muted-foreground">
                {saved.postal} · {saved.detail}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSaved(undefined)
              requestAnimationFrame(() => changeMode.current?.focus())
            }}
          >
            주소 수정하기
          </Button>
        </div>
      ) : (
        <form
          className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2"
          ref={form}
          onSubmit={submit}
          noValidate
        >
          {query && (
            <p className="text-sm text-muted-foreground">검색어 · {query}</p>
          )}
          {manual ? (
            <div className="grid gap-3">
              <label className="grid gap-2 text-[15px]">
                우편번호
                <Input
                  name="postal"
                  inputMode="numeric"
                  maxLength={5}
                  value={postal}
                  readOnly={pending}
                  aria-invalid={error?.field === "postal"}
                  aria-describedby={
                    error?.field === "postal" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    setPostal(e.target.value)
                    setError(undefined)
                  }}
                />
              </label>
              <label className="grid gap-2 text-[15px]">
                도로명 주소
                <Input
                  name="street"
                  maxLength={120}
                  value={street}
                  readOnly={pending}
                  aria-invalid={error?.field === "street"}
                  aria-describedby={
                    error?.field === "street" ? id + "-error" : undefined
                  }
                  onChange={(e) => {
                    setStreet(e.target.value)
                    setError(undefined)
                  }}
                />
              </label>
            </div>
          ) : null}
          <div hidden={manual} className="min-w-0 [&>div]:max-w-none">
            <Combobox
              label="주소"
              disabled={pending}
              items={candidates}
              loading={loading}
              aria-invalid={error?.field === "search"}
              aria-describedby={
                error?.field === "search" ? id + "-error" : undefined
              }
              filterMode={findAddresses ? "remote" : "local"}
              onQueryChange={lookup}
              onQueryCompositionStart={
                findAddresses ? () => void lookup("") : undefined
              }
              value={picked}
              multiple={false}
              onValueChange={(value) => {
                if (pending) return
                cancelSearch()
                setPicked(value)
                setError(undefined)
                if (value.length)
                  requestAnimationFrame(() =>
                    form.current
                      ?.querySelector<HTMLInputElement>('[name="detail"]')
                      ?.focus()
                  )
                else if (findAddresses) setCandidates([])
              }}
            />
          </div>
          <Button
            ref={changeMode}
            type="button"
            variant="link"
            size="sm"
            className="justify-self-start px-1 text-primary underline underline-offset-4"
            disabled={pending}
            onClick={switchMode}
          >
            {manual ? "주소 검색으로 돌아가기" : "주소 직접 입력"}
          </Button>
          {!manual && item && (
            <div className="flex min-w-0 items-center gap-2.5 border-b-2 border-primary pb-3 text-lg font-semibold">
              <Building2
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
              <p className="min-w-0 flex-1 break-keep">
                {item.label}
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {item.postal}
                </span>
              </p>
            </div>
          )}
          <label className="grid gap-1.5 text-sm">
            상세 주소
            <Input
              name="detail"
              maxLength={120}
              placeholder="예: 3층 302호"
              value={detail}
              readOnly={pending}
              aria-invalid={error?.field === "detail"}
              aria-describedby={
                error?.field === "detail" ? id + "-error" : undefined
              }
              onChange={(e) => {
                setDetail(e.target.value)
                setError(undefined)
              }}
            />
          </label>
          {error && (
            <FieldError id={id + "-error"} role="alert">
              {error.message}
            </FieldError>
          )}
          <Button type="submit" className="mt-3 w-full" loading={pending}>
            배송지 확인
            <ArrowRight aria-hidden />
          </Button>
          {!onSave && !findAddresses && (
            <p className="text-xs break-keep text-muted-foreground">
              예시 주소로 체험해 주세요. 입력값을 보내지 않아요.
            </p>
          )}
        </form>
      )}
    </section>
  )
}
