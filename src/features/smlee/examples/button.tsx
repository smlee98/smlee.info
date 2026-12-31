"use client"

import { useEffect, useRef, useState } from "react"
import { Copy, Download, X } from "lucide-react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

// The same vector frames supply both the preview and the downloadable sheet.
function Frames({
  element,
}: {
  element: React.RefObject<SVGSVGElement | null>
}) {
  const palettes = [
    ["#173260", "#439ece", "#feefc4"],
    ["#44386f", "#f69785", "#fff2bf"],
    ["#113956", "#1398a4", "#c7ecf4"],
    ["#293058", "#ed6957", "#fee7a0"],
    ["#333269", "#8d79dd", "#d9efff"],
    ["#213438", "#428f76", "#ffe8ba"],
    ["#62294b", "#d46664", "#fff0be"],
    ["#163e72", "#186fc1", "#b5eeef"],
  ]
  return (
    <svg
      ref={element}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 412 128"
      width="1648"
      height="512"
      style={{ width: "100%", height: "auto" }}
      role="img"
      aria-label="봄 공연의 무대 조명과 관객, 여덟 장면"
    >
      {palettes.map(([sky, light, spot], i) => (
        <g
          key={sky}
          transform={`translate(${(i % 4) * 104} ${Math.floor(i / 4) * 66})`}
        >
          <rect width="100" height="62" fill={sky} rx="5" />
          <path fill={light} d="M3 49 27 1h6l18 48Zm29 0L80 1h4L67 49Z" />
          <path
            fill={spot}
            opacity=".52"
            d={i % 2 ? "M40 49 62 2h3l5 47Z" : "M23 49 10 2h3l39 47Z"}
          />
          <circle
            fill={spot}
            cx={i % 2 ? 29 : 74}
            cy={14 + (i % 3) * 5}
            r={7 + (i % 3)}
          />
          <g fill="#10233d">
            <circle cx={47 + (i % 3) * 3} cy="30" r="4" />
            <path d={`M${42 + (i % 3) * 3} 49v-9q0-7 5-7t5 7v9Z`} />
            <path d="M0 48h100v9q0 5-5 5H5q-5 0-5-5Z" />
            {Array.from({ length: 9 }, (_, j) => (
              <circle
                key={j}
                cx={6 + 11 * j}
                cy={48 - ((i * 3 + j * 4) % 7)}
                r="4.8"
              />
            ))}
          </g>
        </g>
      ))}
    </svg>
  )
}
async function prepare(source: SVGSVGElement, format: string) {
  const picture = new Image()
  picture.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(new XMLSerializer().serializeToString(source))
  await picture.decode()
  const paper = document.createElement("canvas")
  paper.width = picture.naturalWidth
  paper.height = picture.naturalHeight
  const ctx = paper.getContext("2d")
  if (!ctx) throw new Error("내보내기를 지원하지 않아요.")
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, paper.width, paper.height)
  ctx.drawImage(picture, 0, 0)
  return new Promise<Blob>((resolve, reject) =>
    paper.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("파일을 만들지 못했어요.")),
      "image/" + format.toLowerCase(),
      0.94
    )
  )
}
export default function Example({ sample }: { sample: string }) {
  const [format, setFormat] = useState("JPEG"),
    [count, setCount] = useState(0),
    [show, setShow] = useState(true),
    [notice, setNotice] = useState(""),
    [step, setStep] = useState(0)
  const start = useRef<HTMLButtonElement>(null),
    address = useRef<HTMLInputElement>(null)
  const sheet = useRef<SVGSVGElement>(null)
  const [file, save] = useState<Blob | null>(null)
  const download = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!file || !download.current) return
    const link = URL.createObjectURL(file)
    download.current.href = link
    return () => URL.revokeObjectURL(link)
  }, [file])
  if (sample === "close-button")
    return (
      <div className="smlee-button-sheet">
        <ActionButton
          type="button"
          variant="secondary"
          ref={start}
          onClick={() => setShow(true)}
        >
          인쇄 안내 보기
        </ActionButton>
        {show && (
          <div className="smlee-stack">
            <header>
              <strong>사진 여백</strong>
              <ActionButton
                variant="icon"
                aria-label="안내 닫기"
                onClick={() => {
                  setShow(false)
                  start.current?.focus()
                }}
              >
                <X size={21} />
              </ActionButton>
            </header>
            <p>액자에 맞게 가장자리를 4mm씩 비워 주세요.</p>
          </div>
        )}
      </div>
    )
  if (sample === "copy-button")
    return (
      <div className="smlee-button-sheet">
        <Label htmlFor="studio-code">연습실 예약 번호</Label>
        <TextInput
          id="studio-code"

          ref={address}
          readOnly
          value="B-0532"
        />
        <Button
          label="예약 번호 복사"
          icon={<Copy size={18} />}
          onPress={async () => {
            try {
              await navigator.clipboard.writeText("B-0532")
              setNotice("예약 번호를 복사했어요.")
            } catch {
              address.current?.select()
              setNotice("번호를 선택했어요. 직접 복사해 주세요.")
            }
          }}
        />
        <output>{notice}</output>
      </div>
    )
  if (sample === "pressable-feedback")
    return (
      <div className="smlee-button-sheet">
        <strong>공연장 조명 테스트</strong>
        <p>누른 채 밖으로 움직여 놓으면 신호를 보내지 않아요.</p>
        <Button
          label="점등 신호 보내기"
          onPress={() => setCount((n) => n + 1)}
        />
        <output>신호 {count}회</output>
      </div>
    )
  if (sample === "button-group")
    return (
      <div className="smlee-button-sheet">
        <strong>사진 인화 준비</strong>
        <p>
          {
            [
              "사진 8장의 가장자리를 확인해 주세요.",
              "여백을 확인했어요. 인화 목록을 만들 수 있어요.",
              "인화 목록에 사진 8장을 담았어요.",
            ][step]
          }
        </p>
        <div className="smlee-row">
          <ActionButton
            variant="secondary"
            disabled={step === 0}
            onClick={() => setStep((n) => n - 1)}
          >
            이전
          </ActionButton>
          <Button
            label={
              step === 0
                ? "여백 확인"
                : step === 1
                  ? "목록 만들기"
                  : "다시 확인"
            }
            onPress={() => setStep((step + 1) % 3)}
          />
        </div>
      </div>
    )
  return (
    <div className="smlee-button-sheet">
      <header>
        <strong>봄 공연 사진</strong>
        <span>8장</span>
      </header>
      <Frames element={sheet} />
      <Button
        label={format + "로 내보내기"}
        icon={<Download size={20} />}
        options={["PNG", "JPEG"].map((label) => ({
          label,
          onSelect: () => {
            setFormat(label)
            save(null)
            setNotice("")
          },
        }))}
        onPress={async () => {
          setNotice("")
          if (!sheet.current) return
          save(null)
          save(await prepare(sheet.current, format))
          setCount((n) => n + 1)
          setNotice(format + " 사진 8장을 준비했어요.")
        }}
      />
      <output>
        {notice}{" "}
        {file && (
          <a
            className="smlee-secondary"
            ref={download}
            download={"spring." + format.toLowerCase()}
          >
            파일 저장
          </a>
        )}{" "}
        {count > 0 && "내보낸 횟수 " + count + "회"}
      </output>
    </div>
  )
}
