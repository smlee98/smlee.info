"use client"

import { useEffect, useImperativeHandle, useRef } from "react"
import { motion, useAnimation } from "motion/react"

export type ChevronsUpDownIconHandle = {
  startAnimation: () => void
  stopAnimation: () => void
}

export type ChevronsUpDownIconProps = React.ComponentPropsWithoutRef<"svg"> & {
  ref?: React.Ref<ChevronsUpDownIconHandle>
  duration?: number
}

export function ChevronsUpDownIcon({
  ref,
  duration = 0.3,
  ...props
}: ChevronsUpDownIconProps) {
  const controls = useAnimation()
  const target = useRef<"animate" | "normal">("normal")
  const seconds = Number.isFinite(duration) ? Math.max(0, duration) : 0.3
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const settle = () => {
      if (motionQuery.matches || seconds === 0) {
        controls.stop()
        controls.set(target.current)
      }
    }
    settle()
    motionQuery.addEventListener("change", settle)
    return () => motionQuery.removeEventListener("change", settle)
  }, [seconds, controls])
  useImperativeHandle(ref, () => {
    const move = (next: "animate" | "normal") => {
      target.current = next
      if (
        seconds === 0 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        controls.stop()
        controls.set(next)
      } else void controls.start(next)
    }
    return {
      startAnimation: () => move("animate"),
      stopAnimation: () => move("normal"),
    }
  }, [controls, seconds])

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <motion.path
        d="M7 15L12 20L17 15"
        variants={{
          normal: {
            d: "M7 15L12 20L17 15",
          },
          animate: {
            d: "M7 20L12 15L17 20",
          },
        }}
        initial="normal"
        animate={controls}
        transition={{
          duration: seconds,
          ease: [0.24, 0.75, 0.28, 1],
        }}
      />
      <motion.path
        d="M7 9L12 4L17 9"
        variants={{
          normal: {
            d: "M7 9L12 4L17 9",
          },
          animate: {
            d: "M7 4L12 9L17 4",
          },
        }}
        initial="normal"
        animate={controls}
        transition={{
          duration: seconds,
          ease: [0.24, 0.75, 0.28, 1],
        }}
      />
    </svg>
  )
}
