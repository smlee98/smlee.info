"use client"

import { useId, useState } from "react"
import { RotateCcw } from "lucide-react"

import {
  Button,
  Slider,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
} from "../controls"
import styles from "./settings-examples.module.css"
import { Specimen } from "./specimen"

const path = "@/features/smlee-comparison"
const imports = `"use client"

import { useId, useState } from "react"
import { PreviewSurface } from "${path}/components/specimen"
import styles from "${path}/components/settings-examples.module.css"`

function SettingRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className={styles.row}>
      <label htmlFor={id}>
        <span>
          <span id={id + "-label"}>{label}</span>
          {description && <small id={id + "-help"}>{description}</small>}
        </span>
      </label>
      <Switch
        id={id}
        aria-labelledby={id + "-label"}
        aria-describedby={description ? id + "-help" : undefined}
        direction="1"
        sample
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
    </div>
  )
}

function SoundSettings({ dependent = false }: { dependent?: boolean }) {
  const [notifications, setNotifications] = useState(false)
  const [sound, setSound] = useState(true)
  const [vibration, setVibration] = useState(false)
  const disabled = dependent && !notifications
  const source = `${imports}
import { Switch } from "${path}/controls"

export function SoundSettings() {
  const id = useId()
${dependent ? `  const [notifications, setNotifications] = useState(${notifications})\n` : ""}  const [sound, setSound] = useState(${sound})
  const [vibration, setVibration] = useState(${vibration})

  return (
    <PreviewSurface>
      <div className={styles.settings}>
${
  dependent
    ? `        <div className={styles.row}>
          <label htmlFor={id + "-all"}>알림 받기</label>
          <Switch id={id + "-all"} direction="1" sample
            checked={notifications} onCheckedChange={setNotifications} />
        </div>\n`
    : ""
}        <div className={styles.row}>
          <label htmlFor={id + "-sound"}>알림음</label>
          <Switch id={id + "-sound"} direction="1" sample
            checked={sound} onCheckedChange={setSound}${dependent ? "\n            disabled={!notifications}" : ""} />
        </div>
        <div className={styles.row}>
          <label htmlFor={id + "-vibration"}>진동</label>
          <Switch id={id + "-vibration"} direction="1" sample
            checked={vibration} onCheckedChange={setVibration}${dependent ? "\n            disabled={!notifications}" : ""} />
        </div>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.settings}>
        {dependent && (
          <SettingRow
            label="알림 받기"
            checked={notifications}
            onChange={setNotifications}
          />
        )}
        <SettingRow
          label="알림음"
          checked={sound}
          onChange={setSound}
          disabled={disabled}
        />
        <SettingRow
          label="진동"
          checked={vibration}
          onChange={setVibration}
          disabled={disabled}
        />
      </div>
    </Specimen>
  )
}

function QuietHours() {
  const [quiet, setQuiet] = useState(false)
  const description = "밤 10시부터 오전 7시까지 알림을 받지 않아요."
  const source = `${imports}
import { Switch } from "${path}/controls"

export function QuietHours() {
  const id = useId()
  const [quiet, setQuiet] = useState(${quiet})
  return (
    <PreviewSurface>
      <div className={styles.settings}>
        <div className={styles.row}>
          <label htmlFor={id}>
            <span>
              <span id={id + "-label"}>방해 금지</span>
              <small id={id + "-help"}>${description}</small>
            </span>
          </label>
          <Switch id={id} direction="1" sample
            aria-labelledby={id + "-label"}
            aria-describedby={id + "-help"}
            checked={quiet} onCheckedChange={setQuiet} />
        </div>
      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <div className={styles.settings}>
        <SettingRow
          label="방해 금지"
          description={description}
          checked={quiet}
          onChange={setQuiet}
        />
      </div>
    </Specimen>
  )
}

export function SwitchExamples() {
  return (
    <>
      <section>
        <h2 id="example">기본 사용법</h2>
        <p>
          설정 이름이나 스위치를 누르면 바로 바뀌어요. 알림음과 진동은 따로
          설정할 수 있어요.
        </p>
        <SoundSettings />
      </section>
      <section>
        <h2 id="usage">설명 추가하기</h2>
        <p>설정을 켰을 때 달라지는 내용을 이름 아래에 짧게 적어요.</p>
        <QuietHours />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>
          알림을 받을 때만 알림음과 진동을 바꿀 수 있어요. 알림을 다시 켜면 이전
          설정이 그대로 남아요.
        </p>
        <SoundSettings dependent />
      </section>
    </>
  )
}

const steps = [1, 5, 10]
const initialVolume = 60

function VolumeExample({ mode }: { mode: "basic" | "step" | "mute" }) {
  const id = useId()
  const [volume, setVolume] = useState(initialVolume)
  const [step, setStep] = useState(mode === "step" ? 5 : 1)
  const [muted, setMuted] = useState(true)
  const disabled = mode === "mute" && muted
  const controls =
    mode === "step"
      ? "Slider, ToggleGroup, ToggleGroupItem"
      : mode === "mute"
        ? "Slider, Switch"
        : "Button, Slider"
  const source = `${imports}
import { ${controls} } from "${path}/controls"

${mode === "basic" ? 'import { RotateCcw } from "lucide-react"' : ""}
export function VolumeExample() {
  const id = useId()
  const [volume, setVolume] = useState(${volume})
${mode === "step" ? `  const [step, setStep] = useState(${step})\n` : ""}${mode === "mute" ? `  const [muted, setMuted] = useState(${muted})\n` : ""}
  return (
    <PreviewSurface>
      <div className={styles.settings}>
${
  mode === "mute"
    ? `        <div className={styles.row}>
          <label htmlFor={id + "-mute"}>음소거</label>
          <Switch id={id + "-mute"} direction="1" sample
            checked={muted} onCheckedChange={setMuted} />
        </div>\n`
    : ""
}        <div className={styles.volume}>
          <div className={styles.readout}>
            <span id={id}>음량</span>
            <output>{volume}%</output>
          </div>
          <Slider direction="1" sample aria-labelledby={id}
            value={[volume]} onValueChange={([value]) => setVolume(value)}${mode === "step" ? "\n            step={step}" : ""}${mode === "mute" ? "\n            disabled={muted}" : ""} />
        </div>
${
  mode === "step"
    ? `        <ToggleGroup type="single" className={styles.steps}
          aria-label="음량 조절 단위" value={String(step)}
          onValueChange={(value) => {
            if (!value) return
            const next = Number(value)
            setStep(next)
            setVolume(Math.round(volume / next) * next)
          }}>
          {[1, 5, 10].map((size) => (
            <ToggleGroupItem key={size} value={String(size)}>
              {size}%씩
            </ToggleGroupItem>
          ))}
        </ToggleGroup>\n`
    : ""
}${
    mode === "basic"
      ? `        <Button type="button" variant="weak" direction="1" size="sm" aria-label="음량 초기화" onClick={() => setVolume(60)}>
          <RotateCcw size={16} aria-hidden /> 초기화
        </Button>\n`
      : ""
  }      </div>
    </PreviewSurface>
  )
}`
  return (
    <Specimen
      source={source}
      tools={
        mode === "basic" && (
          <Button
            variant="weak"
            direction="1"
            size="sm"
            type="button"

            aria-label="음량 초기화"
            onClick={() => setVolume(initialVolume)}
          >
            <RotateCcw size={16} aria-hidden /> 초기화
          </Button>
        )
      }
    >
      <div className={styles.settings}>
        {mode === "mute" && (
          <SettingRow label="음소거" checked={muted} onChange={setMuted} />
        )}
        <div className={styles.volume}>
          <div className={styles.readout}>
            <span id={id}>음량</span>
            <output>{volume}%</output>
          </div>
          <Slider
            direction="1"
            sample
            aria-labelledby={id}
            value={[volume]}
            onValueChange={([value]) => setVolume(value)}
            disabled={disabled}
            step={step}
          />
        </div>
        {mode === "step" && (
          <ToggleGroup
            className={styles.steps}
            type="single"
            aria-label="음량 조절 단위"
            value={String(step)}
            onValueChange={(value) => {
              if (!value) return
              const next = Number(value)
              setStep(next)
              setVolume(Math.round(volume / next) * next)
            }}
          >
            {steps.map((size) => (
              <ToggleGroupItem key={size} value={String(size)}>
                {size}%씩
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
    </Specimen>
  )
}

export function SliderExamples() {
  return (
    <>
      <section>
        <h2 id="example">음량 조절</h2>
        <p>손잡이를 끌거나 막대를 눌러 음량을 0%부터 100%까지 조절해요.</p>
        <VolumeExample mode="basic" />
      </section>
      <section>
        <h2 id="usage">단계별 조절</h2>
        <p>조절 단위를 바꾸면 현재 음량도 가장 가까운 단계에 맞춰져요.</p>
        <VolumeExample mode="step" />
      </section>
      <section>
        <h2 id="disabled">비활성 상태</h2>
        <p>
          음소거가 켜져 있으면 음량을 바꿀 수 없어요. 음소거를 풀면 이전
          음량으로 돌아가요.
        </p>
        <VolumeExample mode="mute" />
      </section>
    </>
  )
}
