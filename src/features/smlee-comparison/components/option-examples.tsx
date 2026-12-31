"use client"

import { useState } from "react"

import { ComboBox } from "../controls/combo-box"
import { TagGroup } from "../controls/tag-group"
import { Specimen } from "./specimen"

const base = "@/features/smlee-comparison"

const instruments = ["피아노", "첼로", "플루트", "클라리넷", "바이올린"]

function source(name: string, slug: string, state: string[], props: string) {
  return `"use client"

import { useState } from "react"
import { ${name} } from "${base}/controls/${slug}"
import { PreviewSurface } from "${base}/components/specimen"

export function Example() {
${state.map((line) => "  " + line).join("\n")}
  return (
    <PreviewSurface>
      <${name} ${props} />
    </PreviewSurface>
  )
}`
}

export function ComboBoxPreview() {
  const [values, setValues] = useState<string[]>([])
  return (
    <ComboBox
      label="악기 검색"
      options={instruments}
      values={values}
      onChange={setValues}
    />
  )
}

function ComboExample({
  multiple = false,
  allowCreate = false,
  defaultQuery = "",
}: {
  multiple?: boolean
  allowCreate?: boolean
  defaultQuery?: string
}) {
  const [values, setValues] = useState<string[]>(multiple ? ["피아노"] : [])
  const code = source(
    "ComboBox",
    "combo-box",
    [
      "const [values, setValues] = useState<string[]>(" +
        JSON.stringify(values) +
        ")",
      "const options = " + JSON.stringify(instruments),
    ],
    `label="악기 검색" options={options} values={values} onChange={setValues} multiple={${multiple}} allowCreate={${allowCreate}} defaultQuery={${JSON.stringify(defaultQuery)}}`
  )
  return (
    <Specimen source={code}>
      <ComboBox
        label="악기 검색"
        options={instruments}
        values={values}
        onChange={setValues}
        multiple={multiple}
        allowCreate={allowCreate}
        defaultQuery={defaultQuery}
      />
    </Specimen>
  )
}

export function ComboBoxExamples() {
  return (
    <>
      <section>
        <h2 id="example">검색과 선택</h2>
        <p>
          ‘첼’을 입력하고 첼로를 골라요. 지우기 버튼으로 선택을 해제할 수
          있어요.
        </p>
        <ComboExample />
      </section>
      <section>
        <h2 id="usage">검색 결과가 없을 때</h2>
        <p>‘오보에’는 목록에 없어요. 검색어를 지우고 다른 악기를 찾아보세요.</p>
        <ComboExample defaultQuery="오보에" />
      </section>
      <section>
        <h2 id="navigation">여러 악기 추가</h2>
        <p>
          피아노에 첼로를 더해 보세요. 목록에 없는 악기도 직접 추가할 수 있어요.
        </p>
        <ComboExample multiple allowCreate />
      </section>
    </>
  )
}

export function TagGroupPreview() {
  const [tags, setTags] = useState(["소설", "과학"])
  return <TagGroup label="독서 태그" tags={tags} onChange={setTags} />
}

function TagExample({ start, max = 5 }: { start: string[]; max?: number }) {
  const [tags, setTags] = useState(start)
  const code = source(
    "TagGroup",
    "tag-group",
    [
      "const [tags, setTags] = useState<string[]>(" +
        JSON.stringify(tags) +
        ")",
    ],
    `label="독서 태그" tags={tags} onChange={setTags} max={${max}}`
  )
  return (
    <Specimen source={code}>
      <TagGroup label="독서 태그" tags={tags} onChange={setTags} max={max} />
    </Specimen>
  )
}

export function TagGroupExamples() {
  return (
    <>
      <section>
        <h2 id="example">태그 추가</h2>
        <p>+를 누르고 책의 주제를 입력한 뒤 Enter를 눌러요.</p>
        <TagExample start={["소설", "과학"]} />
      </section>
      <section>
        <h2 id="usage">중복과 개수 제한</h2>
        <p>‘소설’을 다시 입력해 보세요. 최대 세 개까지 추가할 수 있어요.</p>
        <TagExample start={["소설", "과학"]} max={3} />
      </section>
      <section>
        <h2 id="navigation">태그 수정과 삭제</h2>
        <p>
          이름을 두 번 눌러 수정해요. Enter로 저장하고 Esc로 취소해요. ×를 누른
          뒤 삭제를 선택해요.
        </p>
        <TagExample start={["소설", "과학", "시"]} />
      </section>
    </>
  )
}
