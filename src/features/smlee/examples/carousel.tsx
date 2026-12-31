"use client"

import { useState } from "react"

import { Carousel } from "@/features/smlee/components/carousel"

export default function Example({
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [index, set] = useState(0)
  return (
    <Carousel
      thumbnails={effect !== "BannerSlide"}
      index={index}
      onChange={set}
      slides={["성형", "건조", "초벌", "유약"].map((title, i) => ({
        id: title,
        title,
        content: (
          <svg
            key={i}
            style={{ width: "100%", height: 190 }}
            viewBox="0 0 240 160"
            role="img"
            aria-label={title + " 단계의 그릇"}
          >
            <path
              d="M47 55 Q62 133 120 133 Q178 133 193 55Z"
              fill={
                i === 3
                  ? "var(--smlee-action-primary)"
                  : "var(--smlee-border-input)"
              }
            />
            <ellipse
              cx="120"
              cy="55"
              rx="73"
              ry="20"
              fill="var(--smlee-surface-base)"
              stroke="var(--smlee-text-secondary)"
            />
            {i > 0 && (
              <path
                d="M60 90 Q120 115 180 90"
                stroke="var(--smlee-surface-base)"
                strokeWidth="3"
                fill="none"
              />
            )}
          </svg>
        ),
      }))}
    />
  )
}
