"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { useMotionReduced } from "@/features/smlee/primitives"

import "./check.css"

const paths = ["선착장", "해안 산책로", "파란 등대"]
export default function MotionCheck({ sample }: { sample: string }) {
  const [stop, toggle] = useState(false)
  const [index, select] = useState(0)
  const reduced = useMotionReduced()
  return (
    <div
      className="smlee-stack"
      data-motion={stop || reduced ? "reduce" : "full"}
    >
      <div className="smlee-check-panorama" data-sample={sample}>
        <svg
          viewBox="0 0 420 150"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path
            fill="var(--smlee-action-selected)"
            d="M0 80Q70 2 140 68T302 55T430 32V160H0Z"
          />
          <path
            d="M42 92Q100 50 205 68T368 45"
            stroke="var(--smlee-action-primary)"
            fill="none"
            strokeDasharray="4 5"
            strokeWidth="3"
          />
          <g
            style={{
              translate: ["42px 92px", "205px 68px", "368px 45px"][index],
            }}
          >
            <circle r="13" fill="var(--smlee-action-primary)" />
            <circle r="5" fill="var(--smlee-surface-base)" />
          </g>
        </svg>
        <b key={index} className="smlee-title">
          {paths[index]}
        </b>
      </div>
      <div className="smlee-row">
        {paths.map((label, i) => (
          <ActionButton
            variant="secondary"
            key={label}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            {label}
          </ActionButton>
        ))}
      </div>
      <Checkbox
        label="동작 줄이기"
        checked={stop || reduced}
        disabled={reduced}
        onChange={toggle}
      />
    </div>
  )
}
