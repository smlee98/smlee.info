"use client"

import { useState } from "react"

import { PropertyTable } from "@/components/ui/table"
import { Slider } from "@/components/sml/slider"

export function SliderExample({
  step = 1,
  disabled = false,
}: { step?: 1 | 2 | 5 | 10; disabled?: boolean } = {}) {
  const [selection, setValues] = useState([20, 68])
  const lower = Math.min(100 - step, Math.round(selection[0] / step) * step)
  const values = [
    lower,
    Math.max(lower + step, Math.round(selection[1] / step) * step),
  ]
  return (
    <div className="grid w-full max-w-72 gap-5">
      <div className="relative isolate flex min-h-24 flex-col justify-between overflow-hidden rounded-[20px] bg-[#10253d] p-4 text-white">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 68% 150% at 95% 0%, rgb(255 209 130 / " +
              values[1] / 100 +
              "), transparent 90%), radial-gradient(ellipse 80% 90% at 60% 100%, rgb(100 170 255 / " +
              values[0] / 100 +
              "), transparent)",
          }}
        />
        <div
          aria-hidden
          className="absolute top-4 right-6 aspect-square w-11 rounded-full border border-white/60"
          style={{
            backgroundColor: "rgb(255 250 226 / " + values[1] / 100 + ")",
            boxShadow: "0 0 " + values[1] / 2 + "px #fff5cfaa",
            clipPath: "inset(" + values[0] / 2 + "% 0 0 0 round 45%)",
          }}
        />
        <span className="w-fit rounded-lg bg-[#10253d]/40 px-1 text-[13px] font-medium">
          밝기 범위
        </span>
        <output className="w-fit text-[32px] leading-tight font-semibold tracking-tight tabular-nums [text-shadow:0_1px_6px_#12243c90]">
          {values.join("–")}
          <span className="ms-1 text-lg">%</span>
        </output>
      </div>
      <Slider
        step={step}
        minStepsBetweenThumbs={1}
        formatValueText={(value) => value + "%"}
        disabled={disabled}
        value={values}
        onValueChange={setValues}
        labels={["최소 밝기", "최대 밝기"]}
      />
      <div
        aria-hidden
        className="-mt-4 flex justify-between text-xs text-muted-foreground tabular-nums"
      >
        <span>0%</span>
        <span>100%</span>
      </div>
    </div>
  )
}

export function CellSliderExample() {
  const [value, setValue] = useState([55])
  return (
    <PropertyTable
      subject="작업"
      property="완성도"
      rows={[
        {
          label: "가이드",
          control: (
            <div className="flex min-w-0 items-center gap-2">
              <Slider
                className="min-h-11"
                labels={["가이드 완성도"]}
                value={value}
                onValueChange={setValue}
              />
              <output className="w-11 shrink-0 text-right text-[13px] font-medium tabular-nums">
                {value[0]}%
              </output>
            </div>
          ),
        },
      ]}
    />
  )
}
