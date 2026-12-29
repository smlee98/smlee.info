import type { groups } from "@/features/system/data/groups"

export type Usage = { name: string; path: string; props: string[] }

export type PublicApi = {
  name: string
  path: string
  fields: {
    name: string
    type: string
    optional: boolean
    conditional?: boolean
    defaultValue?: string
  }[]
}

const meanings: Record<string, string> = {
  asChild: "자식 하나에 동작과 속성을 전달해요.",
  className: "스타일을 추가하거나 재정의해요.",
  loading: "처리 중인 상태를 표시해요.",
  disabled: "조작을 막아요.",
  readOnly: "값을 바꾸지 않고 읽기만 할 수 있어요.",
  checked: "선택 상태를 직접 관리해요.",
  defaultChecked: "내부에서 관리할 때 처음 선택할 상태예요.",
  onCheckedChange: "선택이 바뀌면 다음 상태를 받아요.",
  open: "열려 있는지 외부에서 정해요.",
  defaultOpen: "내부에서 관리할 때 처음 열어 둘지 정해요.",
  onOpenChange: "열림 상태가 바뀌면 호출해요.",
  defaultValue: "내부에서 관리할 때 처음 사용할 값이에요.",
  onValueChange: "변경된 값을 받아요.",
  onClick: "클릭할 때 호출해요.",
  onCopySuccess:
    "복사에 성공하면 호출해요. 이때 완료 안내는 호출하는 쪽에서 맡아요.",
  onChange: "입력이 바뀌면 호출해요.",
  children: "안에 표시할 내용이에요.",
  size: "크기를 정해요.",
  variant: "표현 방식을 고르세요.",
  orientation: "가로 또는 세로로 배치해요.",
  label: "대상이나 동작을 설명하는 이름이에요.",
  title: "제목을 표시해요.",
  required: "입력이 필요한 항목으로 표시해요.",
  ref: "요소에 직접 접근할 때 사용해요.",
  min: "입력할 수 있는 최솟값이에요.",
  max: "입력할 수 있는 최댓값이에요.",
  step: "한 번에 바뀌는 단위예요.",
  placeholder: "값이 없을 때 보이는 안내예요.",
  onDecision: "선택한 항목의 ID를 전달해요. 거절하면 null을 전달해요.",
  pageSize: "한 페이지에 표시할 행 수예요. 1~200 사이의 정수로 조정해요.",
  rows: "표에 표시할 행이에요.",
  count: "표시할 항목 수예요.",
  options: "선택할 수 있는 항목이나 표시 설정이에요.",
  items: "목록을 구성하는 항목이에요.",
  value: "현재 값을 전달해요.",
}

const specific: Record<string, string> = {
  "Button.loading":
    "라벨 너비를 유지하고 로더를 보여줘요. 누르거나 다시 실행할 수 없어요.",
  "Button.type": "폼 안에서 제출하지 않으려면 button으로 지정해 주세요.",
  "BottomTab.value":
    "현재 위치에 해당하는 항목의 value예요. 상위에서 선택 상태를 관리해요.",
  "BottomTab.items": "각 항목의 고유한 value와 이름, 아이콘을 전달해요.",
  "BottomTab.label": "내비게이션의 접근성 이름이에요.",
  "BottomTab.onValueChange": "클릭하거나 드래그를 마치면 다음 위치를 받아요.",
  "Switch.value": "폼에 제출할 값이에요. 켬·끔은 checked로 정해요.",
  "Checkbox.value": "폼에 제출할 값이에요. 선택 상태는 checked로 정해요.",
  "Checkbox.checked": "선택, 해제, 일부 선택(indeterminate)을 나타내요.",
  "Checkbox.defaultChecked":
    "내부에서 관리할 때 사용할 초기 선택 상태예요. indeterminate도 가능해요.",
  "DataGrid.rows":
    "id로 선택을 유지해요. 이름(label)과 상태(status)를 표시하고, 상태 정렬에는 sortStatus를 사용할 수 있어요.",
  "DataGrid.onEdit":
    "편집을 확정하면 행 ID와 새 이름을 받아요. 원본 행은 호출한 쪽에서 바꿔 주세요.",
  "ApprovalCard.children":
    "양식의 기본 HTML 타입에 포함되지만 현재 승인 카드에는 별도 자식 요소를 표시하지 않아요.",
  "ApprovalCard.options":
    "각 선택지에 고유한 id와 label을 넣어요. description으로 실행 범위를 덧붙일 수 있어요.",
  "ApprovalCard.onDecision":
    "선택한 ID 또는 거절을 뜻하는 null을 받아요. 비동기 작업이 실패하면 다시 시도할 수 있어요.",
  "ActionBar.count": "선택한 항목 수예요. 0이면 작업 표시줄이 사라져요.",
  "ColorPicker.commitMode":
    "값을 바로 바꾸려면 immediate, 이전 색과 비교하고 적용할 때만 바꾸려면 confirm을 사용해요.",
  "ColorPicker.onValueChange":
    "색상각, 채도, 밝기와 불투명도를 받아요. 확인 모드에서 취소하면 호출하지 않아요.",
  "ColorSlider.channel":
    "h는 색상각(0~359도), a는 불투명도(0%는 투명, 100%는 불투명)를 조절해요.",
  "ColorField.onValueChange":
    "유효한 HEX 코드를 입력하면 색상을 받아요. 아직 완성하지 않은 값은 입력란에 남아요.",
  "ColorSwatchPicker.labels": "색상 코드에 맞춰 읽어 줄 이름을 연결해요.",
  "CheckResult.variant": "ring은 테두리부터, pop은 면부터 완료를 보여줘요.",
  "Input.size":
    "입력란에 표시할 문자 수의 기준이에요. 제품 높이와는 구분해 주세요.",
  "FloatingField.size":
    "입력란에 표시할 문자 수의 기준이에요. 예제의 크기 옵션과 달라요.",
  "ActionBar.onClear": "선택 해제를 누르면 호출해요.",
  "Slider.defaultValue":
    "초기 손잡이 위치예요. 생략하면 최솟값에 손잡이 하나를 표시해요.",
  "Slider.value": "각 손잡이의 위치를 배열로 관리해요.",
  "Slider.onValueCommit": "조작을 마치고 값을 확정하면 호출해요.",
  "Tabs.value": "선택한 탭의 value예요. 상위에서 상태를 관리할 때 사용해요.",
  "TabsTrigger.value": "연결할 TabsContent와 같은 값을 써 주세요.",
  "TabsContent.value": "이 내용을 보여 줄 TabsTrigger의 값이에요.",
  "NumberValue.options":
    "Intl.NumberFormat에 넘길 통화, 소수점 자리 등의 설정이에요.",
  "NumberValue.value": "변경 전후의 자릿수를 비교해 달라진 숫자만 움직여요.",
  "Calendar.mode":
    "날짜 하나를 고를 때는 생략하거나 single을 쓰세요. 범위를 고를 때는 range를 지정해요.",
  "Calendar.selected":
    "single은 Date, range는 시작일(from)과 선택적인 종료일(to)을 가진 DateRange를 받아요.",
  "Calendar.onSelect":
    "single이면 선택한 날짜를, range이면 선택 중이거나 완성된 범위를 받아요.",
  "ToggleGroup.type":
    "single이면 value와 onValueChange가 문자열을, multiple이면 문자열 배열을 사용해요.",
  "Accordion.type":
    "single은 하나의 문자열, multiple은 문자열 배열을 선택값으로 사용해요.",
  "FloatingField.label": "입력란과 연결되는 이름이에요. 비어 있어도 표시돼요.",
  "FloatingField.appearance":
    "테두리가 있는 box와 밑줄을 쓰는 line 중에서 골라요.",
}

const motion: Record<string, string> = {
  checkbox:
    "선택하면 80ms 뒤부터 350ms 동안 체크가 그려져요. 일부만 선택했을 때는 체크 대신 가로선을 보여줘요. 해제하면 선택 표시가 사라져요.",
  "flip-card":
    "카드를 누르면 Y축으로 180도 회전해 뒷면을 보여줘요. 700ms 동안 cubic-bezier(0.3, 1.3, 0.5, 1)로 움직여요. 다시 누르면 현재 각도에서 앞면으로 돌아와요.",
  "number-value":
    "값이 달라지면 바뀐 자리만 450ms 동안 교체해요. 높아질 때와 낮아질 때의 방향을 구분하고, 자릿수가 늘어나도 일의 자리부터 맞춰요.",
  "text-typing":
    "재생을 누르면 한글을 자모 조합 순서로 보여줘요. 각 단계는 70ms, 줄바꿈은 250ms예요. 일시 정지 후에는 멈춘 자리에서 이어서 볼 수 있어요. 읽기 도구에는 완성된 문장을 전달해요.",
  "text-reveal":
    "줄 단위는 150ms 간격으로 700ms 동안, 글자 단위는 40ms 간격으로 500ms 동안 나타나요. 긴 문장은 간격을 좁혀요. 재생 중 단위를 바꾸면 이전 효과를 멈추고 완성된 문장을 보여줘요.",
  spinner:
    "처리 중에는 원호의 길이와 방향이 1,200ms를 주기로 바뀌어요. 예제는 1,200ms 뒤에 완료 상태로 전환하지만, 실제 화면에서는 작업 결과에 맞춰 로더를 닫아 주세요.",
  button:
    "누르면 면과 글자가 95ms 동안 줄고, 놓으면 190ms 동안 돌아와요. 클릭 영역은 그대로예요. 복귀에는 cubic-bezier(0.22, 0.76, 0.27, 1)을 써요. 밖에서 놓으면 실행하지 않아요.",
  switch:
    "손잡이는 285ms 동안 이동하고, 트랙 색은 300ms 동안 바뀌어요. 누른 채 놓으면 손잡이 폭이 다시 줄어요. 중간에 반대로 누르면 현재 위치에서 방향을 바꿔요.",
  tabs: "선택선의 앞쪽은 240ms, 뒤쪽은 440ms에 도착해요. 멀리 이동하면 뒤쪽도 320ms로 줄여요. 이동 중에 다른 탭을 선택하면 그 위치에서 이어져요. 곡선은 cubic-bezier(0.3, 0, 0.2, 1)이에요.",
  "bottom-tab":
    "위치 스프링은 강성 170, 감쇠 18, 질량 1이에요. 드래그를 취소하면 원래 선택으로 돌아가요. 이동 중 다시 선택해도 현재 위치에서 이어지고, 움직임을 줄이면 바로 정착해요.",
  "check-result":
    "ring은 460ms에 걸쳐 테두리를 그려요. 390ms부터 안쪽을 채우고 490ms부터 체크를 그려 800ms에 마쳐요. pop은 600ms 동안 면을 키웠다가 줄이고, 550ms부터 350ms 동안 체크를 그려요. 모션 재생을 누르면 다시 볼 수 있어요.",
  input:
    "입력란에 초점을 두거나 값을 입력하면 레이블이 250ms 동안 이동해요. 값을 지우고 초점을 옮기면 원래 자리로 돌아와요.",
  "text-field":
    "레이블은 250ms 동안 이동하고 포커스 밑줄은 450ms 동안 펼쳐져요. 입력값이 남으면 초점을 옮겨도 레이블이 위에 있어요.",
}

const minimal: Record<string, string> = {
  button: "<Button>저장</Button>",
  switch: '<Switch aria-label="새 댓글 알림" defaultChecked />',
  checkbox: '<Checkbox aria-label="모두 선택" />',
  input: '<FloatingField label="이름" />',
  "text-field": '<FloatingField label="이름" appearance="line" />',
  "check-result": "<CheckResult />",
  "color-picker":
    '<ColorPicker value={color} onValueChange={setColor}\n  commitMode="confirm" />',
  "number-value": "<NumberValue value={1000} />",
  "action-bar":
    "<ActionBar count={1} onClear={clearSelection}>\n  <Button onClick={archive}>보관</Button>\n</ActionBar>",
  "data-grid": "<DataGrid rows={rows} onEdit={updateName} />",
  "bottom-tab":
    '<BottomTab items={items} label="주 메뉴"\n  value={current} onValueChange={setCurrent} />',
  "approval-card":
    '<ApprovalCard title="발송할까요?"\n  options={choices} onDecision={handleDecision} />',
  tabs: '<Tabs defaultValue="home">\n  <TabsList><TabsTrigger value="home">홈</TabsTrigger></TabsList>\n  <TabsContent value="home">홈 화면</TabsContent>\n</Tabs>',
}

function ApiReference({ api, slug }: { api: PublicApi[]; slug: string }) {
  const snippet = minimal[slug]
  return (
    <div className="mb-4 grid gap-3 border-t pt-4">
      {snippet && (
        <div className="grid gap-1.5">
          <h4 className="font-medium">최소 사용 예시</h4>
          <pre className="rounded-xl bg-muted/60 p-3 text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap">
            <code>{snippet}</code>
          </pre>
          <p className="text-xs leading-relaxed text-muted-foreground">
            데이터와 이벤트 함수는 직접 연결해 주세요. 아래 코드 패널에서 전체
            예제를 확인할 수 있어요.
          </p>
        </div>
      )}
      {motion[slug] && (
        <div className="grid gap-1.5">
          <h4 className="font-medium">움직임과 상태 변화</h4>
          <p className="leading-relaxed text-muted-foreground">
            {motion[slug]} 움직임을 줄여도 결과는 그대로 보여요.
          </p>
        </div>
      )}
      {api.length > 0 && (
        <div className="grid gap-2">
          <h4 className="font-medium">제품 공개 API</h4>
          <p className="text-xs leading-relaxed text-muted-foreground">
            설치되는 컴포넌트의 선언을 기준으로 정리했어요. 공통 HTML 속성은
            일부만 표시해요. 기본값은 컴포넌트에 직접 지정된 값만 보여요.
          </p>
          {api.map(({ name, path, fields }) => (
            <details key={path + "#" + name} className="rounded-xl border px-3">
              <summary className="cursor-pointer py-3 font-medium wrap-anywhere">
                <code>{name}</code>
              </summary>
              {fields.length === 0 ? (
                <p className="pb-3 text-muted-foreground">
                  별도 Props 없이 사용해요.
                </p>
              ) : (
                <dl className="divide-y">
                  {fields.map(
                    ({
                      name: prop,
                      type,
                      defaultValue,
                      optional,
                      conditional,
                    }) => {
                      const meaning =
                        specific[name + "." + prop] ?? meanings[prop]
                      return (
                        <div
                          key={prop}
                          className="grid min-w-0 gap-1.5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
                        >
                          <dt className="wrap-anywhere">
                            <code className="font-medium">{prop}</code>
                            <span className="ms-2 text-xs text-muted-foreground">
                              {conditional
                                ? "조건부"
                                : optional
                                  ? "선택"
                                  : "필수"}
                            </span>
                          </dt>
                          <dd className="grid min-w-0 gap-1 text-xs leading-relaxed wrap-anywhere">
                            <code>{type}</code>
                            {defaultValue !== undefined && (
                              <span>
                                기본값 <code>{defaultValue}</code>
                              </span>
                            )}
                            {meaning && (
                              <span className="text-muted-foreground">
                                {meaning}
                              </span>
                            )}
                          </dd>
                        </div>
                      )
                    }
                  )}
                </dl>
              )}
            </details>
          ))}
        </div>
      )}
    </div>
  )
}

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
  "data-grid":
    "이름과 상태를 정렬하고 항목을 직접 수정할 때 써요. 긴 이름은 줄여 보여줘요. 편집 중 Esc를 누르면 취소되고 빈 이름은 저장하지 않아요. 열 구성을 바꾸거나 표 전체를 읽는 용도에는 Table 예제를 참고해 주세요.",
  table:
    "열 구성과 데이터 표시가 중심이면 이 예제의 DataTable을 써 보세요. 이름과 상태를 키보드로 탐색하고 행을 수정하는 화면이라면 DataGrid가 더 잘 맞아요.",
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
  api = [],
  usage,
  group,
  slug,
  note,
}: {
  api?: PublicApi[]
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
        <h4 className="mb-1 font-medium">예제에서 사용한 Props</h4>
      )}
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
                  : "명시한 속성 없음"}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <ApiReference api={api} slug={slug} />
      <p className="mb-4 rounded-xl bg-muted/60 p-3 leading-relaxed">
        {note ?? flowNotes[slug] ?? notes[group as keyof typeof notes]}
      </p>
    </details>
  )
}
