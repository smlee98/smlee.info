import { useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { motion } from "motion/react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"

import { Choice, Specimen } from "./sample"

const spring = {
  type: "spring",
  mass: 0.5,
  damping: 18,
  stiffness: 200,
} as const
const durations = ["--ui-fast", "--ui-enter", "--ui-settle"]
const curves = ["--ui-ease", "--ui-spring"]

export function MotionSample() {
  const [curve, setCurve] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [end, setEnd] = useState(false)
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const transition =
    "transform var(" + durations[speed] + ") var(" + curves[curve] + ")"
  const travel = end ? "100%" : "0%"
  return (
    <Specimen
      title="속도와 움직임"
      note="시작할 때 빠르게 움직이고 끝에서 천천히 멈춰요. 스프링은 고정된 시간 대신 질량과 탄성, 감쇠로 움직임을 정해요."
      code={
        curve === 2
          ? 'transition={{ type: "spring", mass: 0.5, damping: 18, stiffness: 200 }}'
          : "transition: " + transition + ";"
      }
      sample={
        <div className="grid w-full max-w-sm justify-items-center gap-6">
          <div
            className="relative w-full overflow-clip rounded-full bg-foreground/8 p-2"
            aria-hidden
          >
            <div className="mr-10">
              {curve === 2 ? (
                <motion.div
                  data-foundation-track
                  initial={false}
                  animate={{ x: travel }}
                  transition={reduced ? { duration: 0 } : spring}
                >
                  <span className="block size-10 rounded-full bg-(--ui-solid) shadow-(--ui-shadow-card)" />
                </motion.div>
              ) : (
                <div
                  data-foundation-track
                  style={{
                    transform: "translateX(" + travel + ")",
                    transition,
                  }}
                >
                  <span className="block size-10 rounded-full bg-(--ui-solid) shadow-(--ui-shadow-card)" />
                </div>
              )}
            </div>
          </div>
          <Button onClick={() => setEnd(!end)} variant="secondary">
            {end && <ArrowLeft aria-hidden />}
            {end ? "처음으로" : "움직여 보기"}
            {!end && <ArrowRight aria-hidden />}
          </Button>
          {reduced && (
            <p className="text-sm text-foreground/75">
              기기의 동작 줄이기 설정에 따라 바로 이동해요.
            </p>
          )}
        </div>
      }
    >
      <Choice
        title="방식"
        labels={["기본", "탄력", "스프링"]}
        selected={curve}
        onSelect={setCurve}
      />
      {curve !== 2 && (
        <Choice
          title="시간 · ms"
          labels={["100", "170", "250"]}
          selected={speed}
          onSelect={setSpeed}
        />
      )}
    </Specimen>
  )
}
