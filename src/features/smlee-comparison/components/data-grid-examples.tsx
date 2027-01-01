"use client"

import { useState } from "react"

import { DataGrid, type GridRow } from "../controls/data-grid"
import { Specimen } from "./specimen"

const equipment: GridRow[] = [
  { id: "camera", name: "카메라", status: "대여 중" },
  { id: "tripod", name: "삼각대", status: "대여 가능" },
  { id: "mic", name: "마이크", status: "점검 중" },
]
const tone = (status: string) =>
  status === "대여 가능"
    ? "success"
    : status === "점검 중"
      ? "warning"
      : "neutral"

export function DataGridPreview() {
  return (
    <DataGrid
      label="대여 장비"
      rows={equipment.slice(0, 2)}
      nameLabel="장비명"
      statusTone={tone}
      onCommit={() => {}}
    />
  )
}

function EquipmentGrid({
  selectable = false,
  editable = true,
}: {
  selectable?: boolean
  editable?: boolean
}) {
  const [rows, setRows] = useState(equipment)
  const options = selectable ? " selectable" : ""
  const source = `"use client"

import { useState } from "react"
import { DataGrid } from "@/features/smlee-comparison/controls/data-grid"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  const [rows, setRows] = useState(${JSON.stringify(rows, null, 2)})
  return (
    <PreviewSurface>
      <DataGrid
        label="대여 장비"
        nameLabel="장비명"${options}${editable ? "" : " editable={false}"}
        rows={rows}
        statusTone={status =>
          status === "대여 가능" ? "success" : status === "점검 중" ? "warning" : "neutral"
        }
        onCommit={(id, name) =>
          setRows(rows => rows.map(row => row.id === id ? { ...row, name } : row))
        }
      />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <DataGrid
        label="대여 장비"
        nameLabel="장비명"
        rows={rows}
        selectable={selectable}
        editable={editable}
        statusTone={tone}
        onCommit={(id, name) =>
          setRows((rows) =>
            rows.map((row) => (row.id === id ? { ...row, name } : row))
          )
        }
      />
    </Specimen>
  )
}

export function DataGridExamples() {
  return (
    <>
      <section>
        <h2 id="example">셀 편집</h2>
        <p>
          카메라를 눌러 장비명을 바꾸고 Enter로 저장해 보세요. 상태는 그대로
          유지돼요.
        </p>
        <EquipmentGrid />
      </section>
      <section>
        <h2 id="usage">선택과 정렬</h2>
        <p>
          삼각대를 선택한 뒤 상태를 눌러 정렬해 보세요. 순서가 바뀌어도 선택한
          장비를 확인할 수 있어요.
        </p>
        <EquipmentGrid selectable editable={false} />
      </section>
      <section>
        <h2 id="navigation">입력 오류와 취소</h2>
        <p>
          장비명을 지우고 Enter를 눌러 보세요. 이름을 다시 입력하거나 Esc를 눌러
          이전 이름으로 돌아가요.
        </p>
        <EquipmentGrid selectable />
      </section>
    </>
  )
}
