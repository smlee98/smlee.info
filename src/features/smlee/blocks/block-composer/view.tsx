"use client"

import { useEffect, useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DropZone } from "@/features/smlee/components/drop-zone"
import { Label } from "@/features/smlee/components/fieldset"
import { TextAreaControl } from "@/features/smlee/components/input"
import { Select } from "@/features/smlee/components/select"
import { SpeechInput } from "@/features/smlee/components/speech-input"

import type { ComposerFlowProps } from "./props"

import "./style.css"

export function ComposerFlow({
  models,
  onTranscribe,
  onSend,
}: ComposerFlowProps) {
  const [model, setModel] = useState(models[0]?.id ?? "")
  const [text, setText] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [speaking, setSpeaking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [time, setTime] = useState(0)
  const [transcript, setTranscript] = useState("")
  const [voice, setVoice] = useState(false)
  const [device, setDevice] = useState("sample")
  const [recording, setRecording] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const sequence = useRef(0)
  useEffect(
    () => () => {
      sequence.current++
      const item = recorder.current
      if (item) {
        item.stream.getTracks().forEach((track) => track.stop())
        if (item.state !== "inactive") item.stop()
      }
    },
    []
  )
  const input = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!speaking) return
    const timer = setInterval(() => setTime((prev) => prev + 1), 1000)
    return () => clearInterval(timer)
  }, [speaking])
  const active = models.find((m) => m.id === model)
  const formats = active?.formats ?? []
  const rejected = files.filter(
    (f) =>
      !formats.includes(f.type) &&
      !formats.some(
        (v) => v.startsWith(".") && f.name.toLowerCase().endsWith(v)
      )
  )
  async function transcribe(audio: Blob, n: number) {
    if (n !== sequence.current) return
    try {
      const value = await onTranscribe(audio)
      if (n === sequence.current) {
        setTranscript(value)
        if (!value.trim()) {
          setSpeaking(false)
          setError(
            "음성을 인식하지 못했어요. 다시 시도하거나 직접 입력해 주세요."
          )
        }
      }
    } catch {
      if (n === sequence.current) {
        setSpeaking(false)
        setError("음성을 글로 바꾸지 못했어요. 직접 입력해 주세요.")
      }
    }
  }
  async function start() {
    const n = ++sequence.current
    setSpeaking(true)
    setTime(0)
    setTranscript("")
    setError("")
    if (device === "sample") {
      await transcribe(
        new Blob(["다음 전시 일정을 알려 주세요."], { type: "text/plain" }),
        n
      )
      return
    }
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (n !== sequence.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const recording = new MediaRecorder(stream)
      const chunks: Blob[] = []
      recorder.current = recording
      recording.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data)
      }
      recording.onstop = () => {
        recording.stream.getTracks().forEach((track) => track.stop())
        if (n !== sequence.current) return
        recorder.current = null
        setRecording(false)
        if (chunks.length)
          void transcribe(new Blob(chunks, { type: recording.mimeType }), n)
        else {
          setSpeaking(false)
          setError("녹음된 음성이 없어요. 마이크를 확인해 주세요.")
        }
      }
      recording.onerror = () => {
        if (n === sequence.current) {
          cancel()
          setError("녹음이 중단됐어요. 마이크를 확인해 주세요.")
        }
      }
      recording.start()
      setRecording(true)
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (n === sequence.current) {
        setSpeaking(false)
        setError(
          "마이크를 사용할 수 없어요. 권한을 확인하거나 직접 입력해 주세요."
        )
      }
    }
  }
  function cancel() {
    sequence.current++
    const item = recorder.current
    if (item) {
      item.stream.getTracks().forEach((track) => track.stop())
      if (item.state !== "inactive") item.stop()
      recorder.current = null
    }
    setRecording(false)
    setSpeaking(false)
    setTranscript("")
    setTime(0)
  }
  async function send() {
    if (!text.trim() || busy || rejected.length || !active || speaking) return
    setBusy(true)
    setError("")
    try {
      await onSend(model, text.trim(), files)
      setText("")
      setFiles([])
      setVoice(false)
    } catch {
      setError("질문을 보내지 못했어요. 작성한 내용은 그대로 남아 있어요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-composer">
      <h2>질문 작성</h2>
      <div className="smlee-block-composer-controls">
        <Select
          label="답변 모델"
          value={model}
          options={models.map((m) => ({ id: m.id, label: m.name }))}
          onChange={setModel}
        />
        <ActionButton
          variant="secondary"
          disabled={busy}
          onClick={() => {
            cancel()
            setVoice(!voice)
          }}
        >
          {voice ? "음성 입력 접기" : "음성 입력"}
        </ActionButton>
      </div>
      {voice && (
        <>
          <SpeechInput
            devices={[
              { id: "sample", name: "예시 음성" },
              { id: "mic", name: "기기 마이크" },
            ]}
            deviceId={device}
            onDevice={setDevice}
            state={speaking ? "recording" : "idle"}
            level={speaking && device === "sample" ? 0.4 : 0}
            elapsed={time}
            transcript={transcript}
            onStart={() => void start()}
            onCancel={cancel}
            onAccept={(value) => {
              setText((prev) => (prev ? prev + " " + value : value))
              cancel()
              setVoice(false)
              requestAnimationFrame(() => input.current?.focus())
            }}
          />
          {recording && (
            <ActionButton
              variant="secondary"
              onClick={() => recorder.current?.stop()}
            >
              녹음 끝내고 글로 바꾸기
            </ActionButton>
          )}
          {speaking && !recording && !transcript && (
            <p role="status">
              {device === "mic"
                ? "마이크 또는 변환 결과를 기다리고 있어요."
                : "예시 음성을 글로 바꾸고 있어요."}
            </p>
          )}
        </>
      )}
      <Label className="smlee-stack">
        질문
        <TextAreaControl
          ref={input}
          value={text}
          readOnly={busy}
          onChange={(e) => setText(e.target.value)}
          placeholder="궁금한 내용을 적어 주세요."
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              !e.shiftKey
            ) {
              e.preventDefault()
              void send()
            }
          }}
        />
      </Label>
      {active && (
        <p className="smlee-caption smlee-muted">
          {active.name}에 전송해요. 허용 형식 {formats.join(", ")}
        </p>
      )}
      {formats.length > 0 && !busy && (
        <DropZone
          files={files}
          accept={formats}
          maxBytes={8 * 1024 * 1024}
          onAdd={(incoming) => setFiles((prev) => [...prev, ...incoming])}
          onRemove={(file) =>
            setFiles((prev) => prev.filter((f) => f !== file))
          }
          multiple
        />
      )}
      {rejected.length > 0 && (
        <p role="alert" className="smlee-error">
          {rejected.map((f) => f.name).join(", ")} 파일을 제거하거나 다른 모델을
          골라 주세요.
        </p>
      )}
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
      <ActionButton
        disabled={
          !text.trim() || busy || !!rejected.length || !active || speaking
        }
        onClick={() => void send()}
      >
        {busy ? "보내는 중" : "질문 보내기"}
      </ActionButton>
    </section>
  )
}
