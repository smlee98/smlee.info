"use client"

import { useEffect, useId, useReducer, useState } from "react"

import { Button, Slider, Switch } from "../controls"
import { minimumLift } from "../controls/lens"
import { Segment } from "../segment/toggle-group"
import { initialState, reduce, rhythms, saveDelay } from "../state"
import styles from "./examples.module.css"

const periods = ["하루", "한 주", "한 달"]

export function Motion({ reduced }: { reduced: boolean }) {
  const [state, dispatch] = useReducer(reduce, undefined, () => initialState())
  const [period, setPeriod] = useState(periods[0])
  const switchId = useId()
  const { pending, status, draft, settings } = state
  const rhythm = rhythms["1"]
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(
      () => dispatch({ type: "finish", request: pending }),
      saveDelay
    )
    return () => window.clearTimeout(timer)
  }, [pending])

  return (
    <div className={styles.motion}>
      <div className={styles.row}>
        <div>
          <h3>버튼</h3>
          <p>
            {reduced
              ? "누르면 안쪽에 선이 생겨요."
              : "안쪽 면만 96%로 줄어요. 누름과 복원은 각각 " +
                rhythm.press +
                "ms예요."}
          </p>
          <p>알림음과 음량은 이 예시에서만 저장돼요.</p>
        </div>
        <div className={styles.action}>
          <Button
            type="button"
            variant="short"
            direction="1"
            status={status}
            onClick={() => dispatch({ type: "save", source: "short" })}
          >
            저장
          </Button>
          <span role="status" aria-atomic="true">
            {status === "saving"
              ? "저장 중이에요."
              : status === "success"
                ? "저장했어요."
                : ""}
          </span>
        </div>
      </div>
      <div className={styles.row}>
        <div>
          <h3>스위치</h3>
          <p>
            37×24px 손잡이가 22px 움직여요.{" "}
            {reduced
              ? "놓으면 바로 바뀌어요."
              : "400ms 동안 살짝 넘어갔다 돌아와요."}
          </p>
        </div>
        <div className={styles.setting}>
          <label htmlFor={switchId}>알림음</label>
          <span aria-hidden="true">{settings.enabled ? "켜짐" : "꺼짐"}</span>
          <Switch
            id={switchId}
            sample
            direction="1"
            checked={settings.enabled}
            disabled={!!pending}
            onCheckedChange={(value) => dispatch({ type: "enabled", value })}
          />
        </div>
      </div>
      <div className={styles.row}>
        <div>
          <h3>슬라이더</h3>
          <p>
            36×24px 손잡이를 끌어 5%씩 조절해요. Esc를 누르면 시작값으로
            돌아와요.
          </p>
        </div>
        <div className={styles.volume}>
          <span aria-hidden="true">음량</span>
          <Slider
            sample
            direction="1"
            aria-label="음량"
            aria-valuetext={draft + "%"}
            value={[draft]}
            disabled={!!pending}
            step={5}
            onValueChange={([value]) => dispatch({ type: "draft", value })}
            onValueCommit={([value]) => dispatch({ type: "volume", value })}
          />
          <span>{draft}%</span>
        </div>
      </div>
      <div className={styles.row}>
        <div>
          <h3>분할 선택</h3>
          <p>높이 40px의 트랙에서 가장 가까운 항목에 놓으면 선택이 바뀌어요.</p>
        </div>
        <Segment
          label="집계 기간"
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      </div>
      <div className={styles.note}>
        <p>
          {reduced
            ? "동작 줄이기에서는 손잡이와 선택 표시가 바로 이동해요."
            : "스위치와 슬라이더의 손잡이, 분할 선택과 하단 탭의 선택 표시는 조작할 때만 유리로 바뀌어요. 짧게 눌러도 " +
              minimumLift +
              "ms 동안 떠 있어요."}
        </p>
        <p>기기에서 투명도를 줄이면 단색으로 표시해요.</p>
      </div>
    </div>
  )
}
