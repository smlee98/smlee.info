import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@/features/smlee-comparison/controls"

import styles from "./comparison.module.css"
import { curves, names, rhythms, type State } from "./state"

const variants = {
  "1": {
    button:
      "파란 면에 16px 글자와 14px 모서리를 써요. 누르면 흰색을 15% 섞어요.",
    switch: "손잡이가 400ms 동안 살짝 넘어갔다 돌아와요.",
    slider: "높이 10px의 트랙을 켜진 스위치와 같은 파란색으로 채워요.",
  },
  "2": {
    button:
      "14px 글자와 10px 모서리를 써요. 가리키거나 누르면 높이 40px의 회색 면이 나타나요.",
    switch: "손잡이가 300ms 동안 부드럽게 이동해요.",
    slider: "높이 6px의 트랙을 한 가지 색으로 채워요.",
  },
  "3": {
    button:
      "36px 영역에 26px 책갈피 윤곽을 표시해요. 저장하면 안쪽이 채워지며 작아졌다 커져요.",
    switch: "손잡이가 400ms 동안 살짝 넘어갔다 돌아와요.",
    slider: "높이 4px의 트랙에 글자색으로 음량을 표시해요.",
  },
}
export function TokenGuide({
  state,
  reduced,
  contrast,
}: {
  state: State
  reduced: boolean
  contrast: boolean
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const item = variants[state.direction]
  const rhythm = state.rhythmDraft ?? state.rhythm ?? rhythms[state.direction]
  return (
    <div className={styles.guide}>
      <Button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {open ? "적용값과 판단 근거 닫기" : "적용값과 판단 근거 보기"}
        <ChevronDown size={16} aria-hidden="true" />
      </Button>
      <div id={id} hidden={!open}>
        <h2>기본형을 추천해요</h2>
        <p>
          저장 버튼과 켜진 스위치를 같은 파랑으로 보여줘요. 긴 문구를 읽기
          편하고 누를 때 면의 변화가 잘 보여요.
        </p>
        <p>
          밝은 화면에서 흰 글자와 파란 버튼의 대비는 일반 글자 기준인 4.5:1보다
          낮아요.
        </p>
        <h2>{names[state.direction]}</h2>
        {state.direction === "1" && (
          <p>
            스위치와 음량 손잡이는 조작할 때만 투명하게 떠오르고, 놓으면 다시
            흰색으로 돌아와요.
          </p>
        )}
        <dl>
          <div>
            <dt>버튼</dt>
            <dd>{item.button} 눌렀을 때 보이는 면만 96%로 줄어요.</dd>
          </div>
          <div>
            <dt>움직임</dt>
            <dd>
              {reduced ? (
                "동작 줄이기로 즉시 반영해요."
              ) : (
                <>
                  누름 {rhythm.press}ms, 복원 {rhythm.release}ms. 복원 곡선은{" "}
                  <code>{curves[rhythm.curve]}</code>예요.
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>스위치</dt>
            <dd>
              {state.direction === "1"
                ? "트랙 63×28px, 손잡이 37×24px, 양끝 여백 2px, 이동 22px."
                : "트랙 51×28px, 손잡이 지름 22px, 이동 23px."}{" "}
              {item.switch}
            </dd>
          </div>
          <div>
            <dt>음량</dt>
            <dd>
              {item.slider}{" "}
              {state.direction === "1"
                ? "손잡이는 36×24px이고 양 끝에서 중심까지 18px이에요."
                : state.direction === "2"
                  ? "손잡이 지름은 20px이에요."
                  : "손잡이 지름은 14px이에요."}{" "}
              5%씩 조절해요.
            </dd>
          </div>
          <div>
            <dt>색</dt>
            <dd>
              밝은 화면과 어두운 화면에서 기본색은{" "}
              {contrast ? "#0056B3과 #97CEFF" : "#0084FF와 #56ADFF"}, 본문은
              #3B4453과 #F1F3F7이에요.
            </dd>
          </div>
          <div>
            <dt>글자와 배치</dt>
            <dd>
              Wanted Sans를 써요. 제목은 18/26px, 설명은 14/20px이에요. 좁은
              화면에서는 두 버튼을 세로로 놓아요.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
