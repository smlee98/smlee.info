"use client"

import { useState } from "react"

import { Carousel } from "../controls/carousel"
import coast from "../landscapes/coast.svg"
import forest from "../landscapes/forest.svg"
import lake from "../landscapes/lake.svg"
import road from "../landscapes/road.svg"
import { Specimen } from "./specimen"

const landscapes = [
  { id: "coast", title: "절벽에 부딪히는 파도", image: coast },
  { id: "forest", title: "안개 낀 숲의 아침", image: forest },
  { id: "road", title: "단풍 사이로 굽은 길", image: road },
  { id: "lake", title: "노을이 비치는 겨울 호수", image: lake },
]

const notes = [
  {
    id: "coast",
    title: "절벽에 부딪히는 파도",
    content: "물결이 바위에 닿을 때마다 하얀 거품이 절벽 아래로 밀려와요.",
  },
  {
    id: "forest",
    title: "안개 낀 숲의 아침",
    content: "햇빛이 산등성이에 닿자 나무 사이로 아침 안개가 걷혀요.",
  },
  {
    id: "road",
    title: "단풍 사이로 굽은 길",
    content: "숲을 따라 굽은 길 위로 붉은 단풍이 길게 이어져요.",
  },
  {
    id: "lake",
    title: "노을이 비치는 겨울 호수",
    content: "눈 덮인 호숫가에 저녁빛이 내려앉고 물 위로 노을이 비쳐요.",
  },
]

export function CarouselPreview() {
  const [index, setIndex] = useState(0)
  return (
    <Carousel
      slides={landscapes}
      index={index}
      onChange={setIndex}
      label="풍경 일러스트"
      compact
    />
  )
}

function Example({ mode }: { mode: "landscape" | "thumbnail" | "text" }) {
  const [index, setIndex] = useState(0)
  const text = mode === "text"
  const thumbnails = mode === "thumbnail"
  const label = text
    ? "여행 기록"
    : thumbnails
      ? "풍경 미리보기"
      : "풍경 일러스트"
  const slides = text ? notes : landscapes
  const base = "@/features/smlee-comparison"
  const images = text
    ? ""
    : landscapes
        .map(({ id }) => `import ${id} from "${base}/landscapes/${id}.svg"`)
        .join("\n")
  const data = slides
    .map(({ id, title }, i) => {
      const detail = text
        ? "content: " + JSON.stringify(notes[i].content)
        : "image: " + id
      return `  { id: "${id}", title: "${title}", ${detail} },`
    })
    .join("\n")
  const source = `"use client"

import { useState } from "react"
import { Carousel } from "${base}/controls/carousel"
import { PreviewSurface } from "${base}/components/specimen"
${images}

const slides = [
${data}
]

export function Gallery() {
  const [index, setIndex] = useState(${index})
  return (
    <PreviewSurface>
      <Carousel slides={slides} index={index} onChange={setIndex}
        label="${label}"${thumbnails ? " thumbnails" : ""} />
    </PreviewSurface>
  )
}`
  return (
    <Specimen source={source}>
      <Carousel
        slides={slides}
        index={index}
        onChange={setIndex}
        label={label}
        thumbnails={thumbnails}
      />
    </Specimen>
  )
}

export function CarouselExamples() {
  return (
    <>
      <section>
        <h2 id="example">풍경 넘기기</h2>
        <p>
          풍경을 좌우로 밀거나 화살표를 눌러 보세요. 처음과 마지막 장면에서는
          한쪽 화살표가 비활성화돼요.
        </p>
        <Example mode="landscape" />
      </section>
      <section>
        <h2 id="usage">미리보기로 이동</h2>
        <p>
          작은 그림을 눌러 원하는 장면으로 이동해요. 현재 그림 아래에 파란 선이
          표시돼요.
        </p>
        <Example mode="thumbnail" />
      </section>
      <section>
        <h2 id="navigation">글로 읽기</h2>
        <p>
          여행 기록을 한 장씩 읽어요. 이전과 다음 버튼 사이에서 현재 순서를
          확인해요.
        </p>
        <Example mode="text" />
      </section>
    </>
  )
}
