"use client"

import { useEffect, useRef, useState } from "react"
import { Camera } from "lucide-react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Input, TextInput } from "@/features/smlee/components/input"
import { Slider } from "@/features/smlee/components/slider"

import type { EditProfileFlowProps } from "./props"

import "./style.css"

type Draft = Parameters<EditProfileFlowProps["onSave"]>[0]
export function EditProfileFlow({
  profile,
  onSave,
  onCancel,
}: EditProfileFlowProps) {
  const [draft, setDraft] = useState<Draft>(profile)
  const [source, setSource] = useState("")
  const [zoom, setZoom] = useState(1)
  const [x, setX] = useState(50)
  const [y, setY] = useState(50)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const preview = useRef<string>("")
  useEffect(
    () => () => {
      if (preview.current) URL.revokeObjectURL(preview.current)
    },
    []
  )
  function close() {
    if (preview.current) URL.revokeObjectURL(preview.current)
    preview.current = ""
    setSource("")
    setZoom(1)
    setX(50)
    setY(50)
    if (file.current) file.current.value = ""
  }
  function change(patch: Partial<Draft>) {
    setDraft((prev) => ({ ...prev, ...patch }))
    setMessage("")
    setError("")
  }
  function select(file?: File) {
    if (!file) return
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      setError("8MB 이하의 JPG, PNG, WebP 사진을 골라 주세요.")
      return
    }
    close()
    preview.current = URL.createObjectURL(file)
    setSource(preview.current)
    setError("")
  }
  async function crop() {
    const img = image.current
    if (!img?.naturalWidth || busy) return
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 480
    const size = Math.min(img.naturalWidth, img.naturalHeight) / zoom
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(
      img,
      ((img.naturalWidth - size) * x) / 100,
      ((img.naturalHeight - size) * y) / 100,
      size,
      size,
      0,
      0,
      480,
      480
    )
    setBusy(true)
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      )
      if (!blob) throw Error()
      change({ photo: canvas.toDataURL("image/png"), crop: blob })
      close()
    } catch {
      setError("사진을 자르지 못했어요. 다시 선택해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  async function save() {
    if (busy || source) return
    if (!draft.name.trim()) {
      setError("표시 이름을 적어 주세요.")
      return
    }
    setBusy(true)
    setError("")
    try {
      await onSave({ ...draft, name: draft.name.trim() })
      setMessage("프로필을 저장했어요.")
    } catch {
      setError("저장하지 못했어요. 수정한 내용은 그대로 남아 있어요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-edit-profile">
      <div className="smlee-stack">
        <h2>프로필 편집</h2>
        <div className="smlee-block-edit-profile-portrait">
          {draft.photo ? (
            <img src={draft.photo} alt="선택한 프로필 사진" />
          ) : (
            <span>{draft.name.slice(0, 1)}</span>
          )}
          <ActionButton
            variant="secondary"
            disabled={busy}
            onClick={() => file.current?.click()}
          >
            <Camera size={18} aria-hidden />
            사진 선택
          </ActionButton>
          <TextInput
            variant="plain"
            ref={file}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => select(e.target.files?.[0])}
          />
        </div>
        {source ? (
          <div className="smlee-stack">
            <div className="smlee-block-edit-profile-crop">
              <img
                ref={image}
                alt="자를 사진"
                src={source}
                style={{
                  objectPosition: x + "% " + y + "%",
                  transform: "scale(" + zoom + ")",
                  transformOrigin: x + "% " + y + "%",
                }}
                onError={() => setError("이 사진을 열 수 없어요.")}
              />
            </div>
            <Slider
              label="확대"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={setZoom}
            />
            <Slider
              label="가로 위치"
              min={0}
              max={100}
              step={1}
              value={x}
              onChange={setX}
            />
            <Slider
              label="세로 위치"
              min={0}
              max={100}
              step={1}
              value={y}
              onChange={setY}
            />
            <div className="smlee-row">
              <ActionButton variant="secondary" onClick={close} disabled={busy}>
                자르기 취소
              </ActionButton>
              <Button label="사진 적용" onPress={crop} disabled={busy} />
            </div>
          </div>
        ) : (
          <>
            <Input
              label="표시 이름"
              value={draft.name}
              maxLength={30}
              onChange={(name) => change({ name })}
              readOnly={busy}
            />
            <Input
              label="소개"
              value={draft.bio}
              multiline
              maxLength={160}
              onChange={(bio) => change({ bio })}
              readOnly={busy}
            />
            <div className="smlee-block-edit-profile-visibility">
              {["photo", "bio"].map((id, i) => (
                <Checkbox
                  key={id}
                  label={i ? "소개 공개" : "사진 공개"}
                  checked={draft.visible.includes(id)}
                  onChange={(v) =>
                    change({
                      visible: v
                        ? [...draft.visible, id]
                        : draft.visible.filter((t) => t !== id),
                    })
                  }
                  disabled={busy}
                />
              ))}
            </div>
            <div className="smlee-block-edit-profile-actions">
              <ActionButton
                variant="secondary"
                disabled={busy}
                onClick={() => {
                  setDraft(profile)
                  setMessage("")
                  setError("")
                  onCancel()
                }}
              >
                취소
              </ActionButton>
              <Button label="프로필 저장" disabled={busy} onPress={save} />
            </div>
          </>
        )}
        {error && (
          <p className="smlee-error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </div>
      <aside className="smlee-block-edit-profile-preview">
        <h3>공개 미리보기</h3>
        <div className="smlee-block-edit-profile-result">
          {draft.visible.includes("photo") && draft.photo && (
            <img src={draft.photo} alt="공개 프로필 사진" />
          )}
          <div>
            <strong>{draft.name}</strong>
            {draft.visible.includes("bio") && <p>{draft.bio}</p>}
          </div>
        </div>
      </aside>
    </section>
  )
}
