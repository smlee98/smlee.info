"use client"

import { Map, type Region } from "../controls/map"
import { Specimen } from "./specimen"

const park: Region = {
  name: "호수공원",
  places: [
    { id: "library", name: "도서관", x: 22, y: 35 },
    { id: "bridge", name: "다리", x: 55, y: 39 },
    { id: "cafe", name: "카페", x: 81, y: 32 },
  ],
}
const regions: Region[] = [
  park,
  {
    name: "강변공원",
    places: [
      { id: "rest", name: "쉼터", x: 30, y: 63 },
      { id: "garden", name: "정원", x: 75, y: 35 },
    ],
  },
  { name: "숲길공원", places: [] },
]

export function MapPreview() {
  return <Map regions={[park]} />
}

function ExampleMap({
  multiple = false,
  showList = false,
}: {
  multiple?: boolean
  showList?: boolean
}) {
  const data = multiple ? regions : [park]
  const source = `"use client"

import { Map } from "@/features/smlee-comparison/controls/map"
import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  const regions = ${JSON.stringify(data, null, 2)}
  return (
    <PreviewSurface>
      <Map regions={regions}${showList ? " showList" : ""} />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <Map regions={data} showList={showList} />
    </Specimen>
  )
}

export function MapExamples() {
  return (
    <>
      <section>
        <h2 id="example">지도에서 찾기</h2>
        <p>
          호수공원 지도에서 도서관이나 카페를 눌러 보세요. 선택한 장소의 마커와
          이름이 파란색으로 바뀌어요.
        </p>
        <ExampleMap />
      </section>
      <section>
        <h2 id="usage">장소 목록</h2>
        <p>
          목록에서 다리를 고르면 지도에서도 같은 장소가 표시돼요. 지도에서 다른
          장소를 골라도 목록이 함께 바뀌어요.
        </p>
        <ExampleMap showList />
      </section>
      <section>
        <h2 id="navigation">지역별 장소</h2>
        <p>
          강변공원에서 쉼터와 정원을 찾아보세요. 숲길공원에는 아직 등록된 장소가
          없어요.
        </p>
        <ExampleMap multiple showList />
      </section>
    </>
  )
}
