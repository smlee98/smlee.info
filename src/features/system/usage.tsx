import type { groups } from "./groups"

export type Usage = { name: string; path: string; props: string[] }

const notes: Record<(typeof groups)[number], string> = {
  버튼: "아이콘만 있는 버튼에는 동작을 설명하는 이름을 붙여 주세요. 처리 중에는 중복 실행을 막고 완료 여부를 알려 주세요.",
  폼: "입력란마다 보이는 레이블을 연결해 주세요. 오류가 나면 첫 오류 항목으로 초점을 옮기고 설명을 연결해 주세요.",
  "날짜와 시간":
    "날짜와 시간대를 구분해 저장하고, 직접 입력할 때 허용하는 형식과 범위를 알려 주세요.",
  탐색: "현재 위치를 색상 외에도 텍스트나 aria-current로 표시해 주세요. 이동에는 링크, 동작에는 버튼을 사용해요.",
  오버레이:
    "키보드로 열고 Esc로 닫을 수 있게 해 주세요. 닫은 뒤에는 초점을 처음 열었던 요소로 돌려주세요.",
  컬렉션:
    "각 항목의 키는 정렬이 바뀌어도 유지해 주세요. 빈 목록과 검색 결과가 없는 상태는 구분해서 안내해요.",
  컨트롤:
    "레이블에 조작 대상을 표시하고, 키보드로 바꾼 값도 화면과 보조 기술에 함께 전달해 주세요.",
  피드백:
    "상태 변화는 색상과 문구로 함께 알려 주세요. 진행률이 자주 바뀔 때는 중요한 단계만 읽어 주세요.",
  레이아웃:
    "좁은 화면에서도 읽는 순서와 Tab 이동 순서가 일치하는지 확인해 주세요.",
  미디어:
    "의미 있는 이미지에는 대체 텍스트를, 장식용 이미지에는 빈 대체 텍스트를 사용해 주세요.",
  선택: "단일 선택인지 여러 개를 고를 수 있는지 알려 주세요. 초점과 선택 상태는 서로 구분해 주세요.",
  타이포그래피:
    "글자를 확대해도 내용이 잘리지 않게 하고, 축약된 내용은 전체 문구도 읽을 수 있게 해 주세요.",
  "데이터 표시":
    "값의 단위와 기준을 함께 표시하고, 마우스 없이도 세부 정보를 확인할 수 있게 해 주세요.",
  차트: "색에만 의존하지 않고 범례와 값 표를 제공해 주세요. 단위와 집계 기간을 함께 표시하면 더 정확하게 읽을 수 있어요.",
  AI: "생성 중에는 중단할 수 있게 하고, 외부에 영향을 주는 작업은 실행 전에 내용을 보여 주고 확인받아 주세요.",
  색상: "색상 값이나 이름을 함께 표시하고, 키보드로도 원하는 색을 고를 수 있게 해 주세요.",
  유틸리티:
    "움직임을 줄여도 핵심 정보를 확인할 수 있고, 초점 표시가 가려지지 않는지 확인해 주세요.",
  음성: "사용자가 녹음을 시작할 때만 권한을 요청하고, 녹음이 끝나면 장치를 해제해 주세요. 텍스트 입력도 함께 제공해요.",
}
const flowNotes: Record<string, string> = {
  "scenario-save": notes.폼,
  "scenario-feedback": notes.피드백,
  "scenario-motion": notes.유틸리티,
  "scenario-account":
    "데모는 입력값을 서버로 보내지 않아요. 실제 비밀번호 대신 예제용 값을 입력해 주세요.",
  "scenario-assistant": notes.AI,
  "scenario-dashboard": notes.차트,
  "scenario-preferences": notes.오버레이,
}
export function UsageGuide({
  usage,
  group,
  slug,
  note,
}: {
  usage: Usage[]
  group: string
  slug: string
  note?: string
}) {
  return (
    <details className="showcase-doc-panel px-4 text-sm">
      <summary className="showcase-doc-summary cursor-pointer font-medium">
        사용한 Props와 접근성
      </summary>
      {usage.length > 0 && (
        <dl className="divide-y">
          {usage.map(({ name, path, props }) => (
            <div
              key={name}
              className="grid gap-2 py-3 sm:grid-cols-[minmax(12rem,2fr)_3fr]"
            >
              <dt className="wrap-anywhere">
                <code>{name}</code>
                <code className="mt-1 block text-xs text-muted-foreground">
                  {path}
                </code>
              </dt>
              <dd className="flex flex-wrap items-center gap-1.5">
                {props.length
                  ? props.map((key) => (
                      <code
                        key={key}
                        className="rounded-md bg-muted px-1.5 py-1 text-xs wrap-anywhere"
                      >
                        {key}
                      </code>
                    ))
                  : "기본값 사용"}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mb-4 rounded-xl bg-muted/60 p-3 leading-relaxed">
        {note ?? flowNotes[slug] ?? notes[group as keyof typeof notes]}
      </p>
    </details>
  )
}
