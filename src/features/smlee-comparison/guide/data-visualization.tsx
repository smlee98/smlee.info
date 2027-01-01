"use client"

import { useState } from "react"

import { LineChart } from "../controls/chart"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import { useAppearance } from "./article-tools"
import common from "./article.module.css"
import styles from "./data-visualization.module.css"

const days = ["월", "화", "수", "목", "금"]

export function DataVisualizationArticle() {
  const { contrast, style } = useAppearance()
  const [missing, setMissing] = useState(false)
  return (
    <div
      className={common.article}
      style={contrast ? style : undefined}
      data-contrast={contrast}
    >
      <section>
        <h2 id="example">0과 누락된 값</h2>
        <p>
          수요일의 방문 기록을 바꿔 보세요. 방문이 0건이면 기준선에 점을 찍고,
          기록이 없으면 그 자리에서 선을 끊어요.
        </p>
        <div className={common.demo}>
          <div className={styles.controls}>
            <span>수요일 방문 기록</span>
            <ToggleGroup
              type="single"
              aria-label="수요일 방문 기록"
              value={missing ? "missing" : "zero"}
              onValueChange={(value) => {
                if (value) setMissing(value === "missing")
              }}
            >
              <ToggleGroupItem value="zero">0건</ToggleGroupItem>
              <ToggleGroupItem value="missing">기록 없음</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <LineChart
            label="요일별 방문 건수"
            labels={days}
            series={[
              { label: "방문", values: [18, 24, missing ? null : 0, 16, 30] },
            ]}
          />
        </div>
      </section>
      <section>
        <h2 id="rules">단위와 자릿수</h2>
        <p>
          한눈에 비교할 수 있도록 같은 단위의 숫자를 오른쪽에 맞추고 소수
          자릿수를 통일해요.
        </p>
        <dl className={styles.values}>
          <div>
            <dt>월요일</dt>
            <dd>1.5km</dd>
          </div>
          <div>
            <dt>화요일</dt>
            <dd>12.0km</dd>
          </div>
        </dl>
      </section>
      <section>
        <h2 id="check">색과 모양으로 구분하기</h2>
        <p>
          방문은 채운 점으로, 신청은 빈 점으로 표시해요. 범례에도 같은 모양을
          써서 색을 구분하기 어려울 때도 두 선을 따라갈 수 있어요.
        </p>
        <div className={common.demo}>
          <LineChart
            label="요일별 방문과 신청"
            labels={["월", "화", "수"]}
            series={[
              { label: "방문", values: [12, 16, 20] },
              { label: "신청", values: [4, 8, 6] },
            ]}
            size="compact"
          />
        </div>
      </section>
    </div>
  )
}
