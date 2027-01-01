"use client"

import { AudioPlayer } from "../controls/audio-player"
import { SpeechInput } from "../controls/speech-input"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

function source(component: "SpeechInput" | "AudioPlayer", props = "") {
  const file = component === "SpeechInput" ? "speech-input" : "audio-player"
  return `"use client"

import { ${component} } from "${base}/controls/${file}"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
  return (
    <PreviewSurface>
      <${component}${props ? " " + props : ""} />
    </PreviewSurface>
  )
}`
}

export function SpeechInputPreview() {
  return <SpeechInput compact />
}

export function SpeechInputExamples() {
  return (
    <>
      <section>
        <h2 id="example">음성 메모</h2>
        <p>
          6초짜리 샘플을 중간에 멈추면 그때까지 녹음한 부분만 들을 수 있어요.
        </p>
        <Specimen source={source("SpeechInput", 'mode="demo"')}>
          <SpeechInput mode="demo" />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">받아쓰기</h2>
        <p>녹음을 끝내면 미리 준비한 문장을 초안에 추가할 수 있어요.</p>
        <Specimen source={source("SpeechInput", 'mode="sample"')}>
          <SpeechInput mode="sample" />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">마이크 연결</h2>
        <p>마이크 사용을 허용하면 연결된 장치를 골라 직접 녹음할 수 있어요.</p>
        <Specimen source={source("SpeechInput", 'mode="devices"')}>
          <SpeechInput mode="devices" />
        </Specimen>
      </section>
    </>
  )
}

export function AudioPlayerPreview() {
  return <AudioPlayer title="창가의 빗소리" compact />
}

export function AudioPlayerExamples() {
  return (
    <>
      <section>
        <h2 id="example">재생과 탐색</h2>
        <p>
          24초 동안 이어지는 빗소리를 들어 보세요. 파형을 누르거나 끌면 원하는
          지점으로 이동해요. 방향키로는 1초씩 옮길 수 있어요.
        </p>
        <Specimen source={source("AudioPlayer", 'title="창가의 빗소리"')}>
          <AudioPlayer title="창가의 빗소리" />
        </Specimen>
      </section>
      <section>
        <h2 id="usage">재생 속도</h2>
        <p>
          재생 중에도 속도를 바꿀 수 있어요. 2배속을 선택하면 24초 분량을 12초
          만에 들을 수 있어요.
        </p>
        <Specimen source={source("AudioPlayer", 'title="창가의 빗소리" speed')}>
          <AudioPlayer title="창가의 빗소리" speed />
        </Specimen>
      </section>
      <section>
        <h2 id="navigation">내 오디오 듣기</h2>
        <p>
          기기에서 오디오 파일을 선택해 보세요. 브라우저가 지원하는 형식의
          파일을 이 화면에서 바로 재생해요.
        </p>
        <Specimen source={source("AudioPlayer", "filePicker")}>
          <AudioPlayer filePicker />
        </Specimen>
      </section>
    </>
  )
}
