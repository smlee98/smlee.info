"use client"

import { Suspense, useRef } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, Search, X } from "lucide-react"

import {
  catalog,
  componentGroups,
  componentIds,
  type ComponentId,
} from "@/config/component-menu"

import { SearchEmpty } from "../controls/empty-state"
import shared from "../guide/article.module.css"
import { DocumentShell } from "../guide/guide"
import { documents } from "../guide/topics"
import { ButtonExamples } from "./button-examples"
import { CalendarExamples } from "./calendar-examples"
import { CarouselExamples } from "./carousel-examples"
import { BarChartExamples, LineChartExamples } from "./cartesian-examples"
import {
  CheckboxExamples,
  RadioExamples,
  SegmentExamples,
} from "./choice-examples"
import {
  FileTreeExamples,
  ListViewExamples,
  TimelineExamples,
} from "./collection-examples"
import { AgentProgressExamples, PromptInputExamples } from "./composer-examples"
import { DataGridExamples } from "./data-grid-examples"
import { DatePickerExamples } from "./date-picker-examples"
import { Demo } from "./demo"
import { AccordionExamples, CommandExamples } from "./discovery-examples"
import {
  ColorPickerExamples,
  DropZoneExamples,
  RichTextEditorExamples,
} from "./editing-examples"
import {
  InputExamples,
  OTPExamples,
  SelectExamples,
  TextareaExamples,
} from "./field-examples"
import {
  DropdownExamples,
  PopoverExamples,
  TooltipExamples,
} from "./floating-examples"
import {
  FieldsetExamples,
  NumberFieldExamples,
  SearchFieldExamples,
} from "./form-examples"
import { MeterExamples, ProgressBarExamples } from "./gauge-examples"
import { GitHubContributionsExamples } from "./github-contributions-examples"
import {
  AvatarExamples,
  BadgeExamples,
  CardExamples,
} from "./identity-examples"
import { EmptyStateExamples, SkeletonExamples } from "./loading-examples"
import { MapExamples } from "./map-examples"
import { AudioPlayerExamples, SpeechInputExamples } from "./media-examples"
import {
  ChatMessageExamples,
  MarkdownExamples,
  StreamingTextExamples,
} from "./message-examples"
import { KPIExamples, NumberValueExamples } from "./metric-examples"
import { AlertExamples, ToastExamples } from "./notice-examples"
import { ComboBoxExamples, TagGroupExamples } from "./option-examples"
import styles from "./page.module.css"
import { ModalExamples, SheetExamples } from "./panel-examples"
import { BreadcrumbsExamples, PaginationExamples } from "./path-examples"
import { PieChartExamples, RadarChartExamples } from "./polar-examples"
import { RatingExamples } from "./rating-examples"
import {
  EmojiReactionButtonExamples,
  ToggleButtonExamples,
} from "./reaction-examples"
import { SliderExamples, SwitchExamples } from "./settings-examples"
import { StepperExamples } from "./stepper-examples"
import { BottomTabExamples, TabsExamples } from "./tab-examples"
import { TableExamples } from "./table-examples"
import { TimeFieldExamples } from "./time-field-examples"
import { ResizableExamples, ToolbarExamples } from "./tool-examples"

const root = {
  title: "컴포넌트",
  href: "/components",
  label: "전체",
  lead: "카드를 눌러 사용법과 예제 코드를 확인해 보세요.",
} as const

const inputSection = { id: "input", title: "키보드와 터치" }
const disabledSection = { id: "disabled", title: "비활성 상태" }
const readOnlySection = { id: "disabled", title: "읽기 전용과 비활성" }
const sections = {
  button: [
    { id: "example", title: "스타일과 색상" },
    { id: "link", title: "링크" },
    { id: "size", title: "크기" },
    { id: "usage", title: "버튼 조합" },
    inputSection,
  ],
  switch: [
    { id: "example", title: "기본 사용법" },
    { id: "usage", title: "설명 추가하기" },
    disabledSection,
    inputSection,
  ],
  slider: [
    { id: "example", title: "음량 조절" },
    { id: "usage", title: "단계별 조절" },
    disabledSection,
    inputSection,
  ],
  checkbox: [
    { id: "example", title: "여러 항목 선택" },
    { id: "usage", title: "전체 선택과 일부 선택" },
    disabledSection,
    inputSection,
  ],
  "radio-group": [
    { id: "example", title: "하나만 선택" },
    { id: "usage", title: "설명 추가하기" },
    disabledSection,
    inputSection,
  ],
  segment: [
    { id: "example", title: "보기 전환" },
    { id: "usage", title: "선택지 구성" },
    disabledSection,
    inputSection,
  ],
  input: [
    { id: "example", title: "한 줄 입력" },
    { id: "usage", title: "입력값 확인" },
    readOnlySection,
    inputSection,
  ],
  "text-area": [
    { id: "example", title: "여러 줄 입력" },
    { id: "usage", title: "글자 수 제한" },
    readOnlySection,
    inputSection,
  ],
  select: [
    { id: "example", title: "목록에서 선택" },
    { id: "usage", title: "선택에 따른 변화" },
    disabledSection,
    inputSection,
  ],
  "input-otp": [
    { id: "example", title: "인증번호 입력" },
    { id: "usage", title: "자리 수와 오류" },
    disabledSection,
    inputSection,
  ],
  tabs: [
    { id: "example", title: "밑줄형" },
    { id: "usage", title: "채움형" },
    { id: "disabled", title: "비활성 탭" },
    inputSection,
  ],
  "bottom-tab": [
    { id: "example", title: "아이콘과 이름" },
    { id: "usage", title: "아이콘만 표시" },
    { id: "motion", title: "선택 표시 움직임" },
    inputSection,
  ],
  breadcrumbs: [
    { id: "example", title: "현재 위치" },
    { id: "usage", title: "긴 경로 줄이기" },
    { id: "navigation", title: "상위 경로로 이동" },
    inputSection,
  ],
  pagination: [
    { id: "example", title: "페이지 이동" },
    { id: "usage", title: "페이지 생략" },
    { id: "disabled", title: "처음과 마지막 페이지" },
    inputSection,
  ],
  stepper: [
    { id: "example", title: "단계별 진행" },
    { id: "usage", title: "이전 단계 수정" },
    { id: "disabled", title: "이동할 수 없는 단계" },
    inputSection,
  ],
  accordion: [
    { id: "example", title: "한 항목씩 펼치기" },
    { id: "usage", title: "여러 항목 펼치기" },
    { id: "disabled", title: "비활성 항목" },
    inputSection,
  ],
  command: [
    { id: "example", title: "명령 찾기" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "명령 팔레트" },
    inputSection,
  ],
  toast: [
    { id: "example", title: "작업 결과" },
    { id: "usage", title: "실행 취소" },
    { id: "navigation", title: "표시 시간과 닫기" },
    inputSection,
  ],
  alert: [
    { id: "example", title: "안내와 상태" },
    { id: "usage", title: "Action" },
    { id: "navigation", title: "긴 안내문" },
    inputSection,
  ],
  "progress-bar": [
    { id: "example", title: "진행률 표시" },
    { id: "usage", title: "끝을 알 수 없는 작업" },
    { id: "navigation", title: "완료와 다시 시작" },
    inputSection,
  ],
  meter: [
    { id: "example", title: "사용량과 남은 용량" },
    { id: "usage", title: "기준에 따른 구간" },
    { id: "navigation", title: "한도를 넘었을 때" },
    inputSection,
  ],
  skeleton: [
    { id: "example", title: "이미지와 글" },
    { id: "usage", title: "목록 불러오기" },
    { id: "navigation", title: "동작 줄이기" },
    inputSection,
  ],
  "empty-state": [
    { id: "example", title: "첫 글 저장하기" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "조건 해제하기" },
    inputSection,
  ],
  modal: [
    { id: "example", title: "기본 확인" },
    { id: "usage", title: "내용 편집" },
    { id: "navigation", title: "삭제 확인" },
    inputSection,
  ],
  sheet: [
    { id: "example", title: "하단 시트" },
    { id: "usage", title: "높이 조절" },
    { id: "navigation", title: "옆에서 열기" },
    inputSection,
  ],
  dropdown: [
    { id: "example", title: "작업 메뉴" },
    { id: "usage", title: "정렬 기준" },
    { id: "navigation", title: "상황별 메뉴" },
    inputSection,
  ],
  popover: [
    { id: "example", title: "추가 정보" },
    { id: "usage", title: "옵션 변경" },
    { id: "navigation", title: "미리보기" },
    inputSection,
  ],
  tooltip: [
    { id: "example", title: "아이콘 설명" },
    { id: "usage", title: "표시 위치" },
    inputSection,
  ],
  avatar: [
    { id: "example", title: "프로필 이미지" },
    { id: "usage", title: "이미지가 없을 때" },
    { id: "navigation", title: "참여자 모음" },
    inputSection,
  ],
  badge: [
    { id: "example", title: "상태 표시" },
    { id: "usage", title: "알림 개수" },
    { id: "navigation", title: "표시 한도" },
    inputSection,
  ],
  card: [
    { id: "example", title: "기본 카드" },
    { id: "usage", title: "문서 미리보기" },
    { id: "navigation", title: "카드 선택" },
    inputSection,
  ],
  "list-view": [
    { id: "example", title: "한 항목 선택" },
    { id: "usage", title: "여러 항목 선택" },
    { id: "navigation", title: "검색과 선택 유지" },
    inputSection,
  ],
  timeline: [
    { id: "example", title: "시간 순서" },
    { id: "usage", title: "세부 기록" },
    { id: "navigation", title: "진행 상태" },
    inputSection,
  ],
  carousel: [
    { id: "example", title: "풍경 넘기기" },
    { id: "usage", title: "미리보기로 이동" },
    { id: "navigation", title: "글로 읽기" },
    inputSection,
  ],
  "file-tree": [
    { id: "example", title: "폴더 탐색" },
    { id: "usage", title: "파일 선택" },
    { id: "navigation", title: "빈 폴더와 접근 제한" },
    inputSection,
  ],
  "toggle-button": [
    { id: "example", title: "선택과 해제" },
    { id: "navigation", title: "비활성 상태" },
    inputSection,
  ],
  "emoji-reaction-button": [
    { id: "example", title: "반응 남기기" },
    { id: "usage", title: "반응 추가" },
    { id: "navigation", title: "반응 취소" },
    inputSection,
  ],
  rating: [
    { id: "example", title: "별점 선택" },
    { id: "usage", title: "평균 별점" },
    { id: "navigation", title: "다시 평가하기" },
    inputSection,
  ],
  toolbar: [
    { id: "example", title: "글자 서식" },
    { id: "usage", title: "문단 정렬" },
    { id: "navigation", title: "실행 취소와 다시 실행" },
    inputSection,
  ],
  resizable: [
    { id: "example", title: "가로 분할" },
    { id: "usage", title: "세로 분할" },
    { id: "navigation", title: "기본 크기로 복원" },
    inputSection,
  ],
  fieldset: [
    { id: "example", title: "입력 항목 묶기" },
    { id: "usage", title: "도움말과 오류" },
    { id: "navigation", title: "그룹 비활성화" },
    inputSection,
  ],
  "search-field": [
    { id: "example", title: "입력하며 검색하기" },
    { id: "usage", title: "검색어 지우기" },
    { id: "navigation", title: "검색 결과가 없을 때" },
    inputSection,
  ],
  "number-field": [
    { id: "example", title: "수량 조절" },
    { id: "usage", title: "숫자 직접 입력" },
    { id: "navigation", title: "소수점 단위" },
    inputSection,
  ],
  "combo-box": [
    { id: "example", title: "검색과 선택" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "여러 악기 추가" },
    inputSection,
  ],
  "tag-group": [
    { id: "example", title: "태그 추가" },
    { id: "usage", title: "중복과 개수 제한" },
    { id: "navigation", title: "태그 수정과 삭제" },
    inputSection,
  ],
  "drop-zone": [
    { id: "example", title: "파일 선택" },
    { id: "usage", title: "여러 파일 추가" },
    { id: "navigation", title: "허용 조건과 오류" },
    inputSection,
  ],
  "color-picker": [
    { id: "example", title: "색상 선택" },
    { id: "usage", title: "색상 코드와 표본" },
    { id: "navigation", title: "불투명도와 적용" },
    inputSection,
  ],
  "rich-text-editor": [
    { id: "example", title: "마크다운 작성" },
    { id: "usage", title: "미리보기와 실행 취소" },
    { id: "navigation", title: "읽기 전용" },
    inputSection,
  ],
  calendar: [
    { id: "example", title: "날짜 선택" },
    { id: "usage", title: "기간 선택" },
    { id: "navigation", title: "선택할 수 없는 날짜" },
    inputSection,
  ],
  "date-picker": [
    { id: "example", title: "날짜 입력" },
    { id: "usage", title: "기간 선택" },
    { id: "navigation", title: "입력 범위와 오류" },
    inputSection,
  ],
  "time-field": [
    { id: "example", title: "오전과 오후" },
    { id: "usage", title: "24시간 표기" },
    { id: "navigation", title: "시간 범위와 간격" },
    inputSection,
  ],
  "number-value": [
    { id: "example", title: "자릿수와 단위" },
    { id: "usage", title: "숫자 세기" },
    { id: "navigation", title: "자리별 전환" },
    inputSection,
  ],
  kpi: [
    { id: "example", title: "기간 비교" },
    { id: "usage", title: "증감 기준" },
    { id: "navigation", title: "지표 묶음" },
    inputSection,
  ],
  table: [
    { id: "example", title: "열 정렬" },
    { id: "usage", title: "행 선택과 합계" },
    { id: "navigation", title: "기간별 내역" },
    inputSection,
  ],
  "data-grid": [
    { id: "example", title: "셀 편집" },
    { id: "usage", title: "선택과 정렬" },
    { id: "navigation", title: "입력 오류와 취소" },
    inputSection,
  ],
  "line-chart": [
    { id: "example", title: "일별 추이" },
    { id: "usage", title: "영역과 누적" },
    { id: "navigation", title: "막대와 선" },
    inputSection,
  ],
  "bar-chart": [
    { id: "example", title: "가로와 세로" },
    { id: "usage", title: "재고 변화" },
    { id: "navigation", title: "항목 정렬" },
    inputSection,
  ],
  "pie-chart": [
    { id: "example", title: "구성 비율" },
    { id: "usage", title: "조각 선택" },
    { id: "navigation", title: "목표 달성률" },
    inputSection,
  ],
  "radar-chart": [
    { id: "example", title: "항목별 점수" },
    { id: "usage", title: "개편 전후 비교" },
    { id: "navigation", title: "평가 기준" },
    inputSection,
  ],
  "github-contributions": [
    { id: "example", title: "최근 365일" },
    { id: "usage", title: "월별 활동" },
    { id: "navigation", title: "기록이 없는 날" },
    inputSection,
  ],
  map: [
    { id: "example", title: "지도에서 찾기" },
    { id: "usage", title: "장소 목록" },
    { id: "navigation", title: "지역별 장소" },
    inputSection,
  ],
  "chat-message": [
    { id: "example", title: "질문과 답변" },
    { id: "usage", title: "인용 답변" },
    { id: "navigation", title: "답변 비교" },
    inputSection,
  ],
  markdown: [
    { id: "example", title: "제목과 목록" },
    { id: "usage", title: "인용과 표" },
    { id: "navigation", title: "코드 블록" },
    inputSection,
  ],
  "streaming-text": [
    { id: "example", title: "문장 이어 쓰기" },
    { id: "usage", title: "표시 속도" },
    { id: "navigation", title: "여러 문단" },
    inputSection,
  ],
  "prompt-input": [
    { id: "example", title: "메시지 작성" },
    { id: "usage", title: "파일 첨부" },
    { id: "navigation", title: "응답 중지" },
    inputSection,
  ],
  "agent-progress": [
    { id: "example", title: "작업 단계" },
    { id: "usage", title: "실행 승인" },
    { id: "navigation", title: "다시 시도" },
    inputSection,
  ],
  "speech-input": [
    { id: "example", title: "음성 메모" },
    { id: "usage", title: "받아쓰기" },
    { id: "navigation", title: "마이크 연결" },
    inputSection,
  ],
  "audio-player": [
    { id: "example", title: "재생과 탐색" },
    { id: "usage", title: "재생 속도" },
    { id: "navigation", title: "내 오디오 듣기" },
    inputSection,
  ],
}

const feedbackIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "피드백")?.ids
)
const informationIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "정보 표현")?.ids
)

const toolIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "도구와 반응")?.ids
)

const formIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "폼과 편집")?.ids
)
const dateIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "날짜와 시간")?.ids
)
const dataIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "숫자와 표")?.ids
)
const chartIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "차트와 지도")?.ids
)
const mediaIds = new Set<ComponentId>(
  componentGroups.find(({ title }) => title === "대화와 미디어")?.ids
)

const groups = componentGroups.map(({ title, ids }) => ({
  title,
  items: ids.map((id) => ({
    ...catalog[id],
    lead: catalog[id].description,
    sections: sections[id],
  })),
}))

const usage = {
  button: {
    Examples: ButtonExamples,
    input:
      "Enter 또는 Space로 실행해요. 버튼을 누른 채 밖으로 이동해 손을 떼면 실행을 취소할 수 있어요.",
    guide: documents.feedback,
  },
  switch: {
    Examples: SwitchExamples,
    input:
      "Space를 누르거나 손잡이를 반대쪽으로 끌어 놓으면 상태가 바뀌어요. 정확히 가운데에서 놓으면 처음 상태를 유지해요.",
    guide: documents.state,
  },
  slider: {
    Examples: SliderExamples,
    input:
      "방향키로 한 단계씩 조절하고 Home과 End로 양 끝에 이동해요. 손잡이를 끄는 동안 Esc를 누르면 처음 값으로 돌아가요.",
    guide: documents.accessibility,
  },
  checkbox: {
    Examples: CheckboxExamples,
    input:
      "Tab으로 항목을 이동하고 Space로 선택하거나 해제해요. 체크 표시와 항목 이름은 어느 쪽을 눌러도 같은 동작을 해요.",
    guide: documents.state,
  },
  "radio-group": {
    Examples: RadioExamples,
    input:
      "Tab으로 그룹에 들어가고 방향키로 선택을 옮겨요. 선택한 항목을 다시 눌러도 선택은 유지돼요.",
    guide: documents.accessibility,
  },
  segment: {
    Examples: SegmentExamples,
    input:
      "방향키로 보기를 바꾸거나 선택 표시를 끌어 원하는 항목에 놓아요. 끄는 중에 Esc를 누르면 처음 선택으로 돌아가요.",
    guide: documents.glass,
  },
  input: {
    Examples: InputExamples,
    input:
      "Tab으로 입력란에 이동하고 방향키로 커서를 옮겨요. 글자를 지울 때는 Backspace를 누르거나 지우기 버튼을 눌러요.",
    guide: documents.feedback,
  },
  "text-area": {
    Examples: TextareaExamples,
    input:
      "Enter로 줄을 바꾸고 Tab으로 다음 항목에 이동해요. 크기 조절 손잡이가 보이면 마우스로 끌어 높이를 바꿀 수 있어요.",
    guide: documents.typography,
  },
  select: {
    Examples: SelectExamples,
    input:
      "Enter 또는 Space로 목록을 열어요. 방향키로 항목을 이동하고 Enter로 선택해요. Esc를 누르면 기존 선택을 유지한 채 목록을 닫아요.",
    guide: documents.accessibility,
  },
  "input-otp": {
    Examples: OTPExamples,
    input:
      "숫자를 한 자리씩 입력하거나 한 번에 붙여넣어요. 방향키로 수정할 자리로 이동하고 Backspace로 앞의 숫자를 지워요.",
    guide: documents.state,
  },
  tabs: {
    Examples: TabsExamples,
    input:
      "Tab으로 탭 목록에 들어가고 좌우 방향키로 이동해요. Home과 End로 처음과 마지막 탭을 선택해요.",
    guide: documents.state,
  },
  "bottom-tab": {
    Examples: BottomTabExamples,
    input:
      "좌우 방향키로 탭을 옮기거나 아이콘을 눌러요. 선택 표시를 끌다가 Esc를 누르면 이전 위치로 돌아가요.",
    guide: documents.glass,
  },
  breadcrumbs: {
    Examples: BreadcrumbsExamples,
    input:
      "Tab으로 상위 경로를 이동하고 Enter나 Space로 선택해요. 숨은 경로를 펼친 뒤 Esc를 누르면 말줄임표에 초점이 돌아와요.",
    guide: documents.accessibility,
  },
  pagination: {
    Examples: PaginationExamples,
    input:
      "Tab으로 번호나 이전·다음 버튼에 이동한 뒤 Enter나 Space로 선택해요. 이동할 수 없는 버튼은 건너뛰어요.",
    guide: documents.accessibility,
  },
  stepper: {
    Examples: StepperExamples,
    input:
      "완료한 단계를 누르면 해당 단계로 돌아가요. Tab으로 이동하고 Enter나 Space로 선택해요. 아직 이동할 수 없는 단계는 건너뛰어요.",
    guide: documents.state,
  },
  accordion: {
    Examples: AccordionExamples,
    input:
      "위아래 방향키로 제목을 옮기고 Enter나 Space로 열고 닫아요. Home과 End로 처음과 마지막 제목으로 이동해요.",
    guide: documents.motion,
  },
  command: {
    Examples: CommandExamples,
    input:
      "검색어를 입력하고 위아래 방향키로 명령을 고른 뒤 Enter로 실행해요. 터치로 명령을 바로 누를 수도 있어요.",
    guide: documents.accessibility,
  },
  toast: {
    Examples: ToastExamples,
    input: "잠깐 보여줄 결과는 손을 올리거나 초점을 두면 사라지지 않아요.",
    guide: documents.feedback,
  },
  alert: {
    Examples: AlertExamples,
    input:
      "안내는 제목과 설명으로 읽어요. 버튼이 있으면 Tab으로 이동하고 Enter나 Space로 실행해요.",
    guide: documents.feedback,
  },
  "progress-bar": {
    Examples: ProgressBarExamples,
    input:
      "작업이 얼마나 끝났는지 알려줘요. 진행률은 버튼으로 바꾸고 막대는 읽기만 해요.",
    guide: documents.feedback,
  },
  meter: {
    Examples: MeterExamples,
    input:
      "기준량과 현재 값을 함께 읽어요. 한도를 넘으면 초과량을 숫자로 알려줘요.",
    guide: documents.feedback,
  },
  skeleton: {
    Examples: SkeletonExamples,
    input:
      "Tab으로 버튼에 초점을 옮기고 Enter나 Space로 내용을 표시해요. 다시 누르면 로딩 상태로 돌아가요.",
    guide: documents.feedback,
  },
  "empty-state": {
    Examples: EmptyStateExamples,
    input:
      "버튼을 누르거나 Enter나 Space로 실행해요. 검색어를 지우면 입력창으로 초점이 돌아가요.",
    guide: documents.feedback,
  },
  modal: {
    Examples: ModalExamples,
    input:
      "Enter나 Space로 열고 Tab으로 다음 항목에 초점을 옮겨요. Esc로 닫으면 열었던 버튼으로 돌아가요.",
    guide: documents.accessibility,
  },
  sheet: {
    Examples: SheetExamples,
    input:
      "하단 시트는 아래로 쓸어 닫아요. 자료실 보기에서는 손잡이를 끌거나 위아래 방향키로 높이를 바꿔요. Esc로 닫아요.",
    guide: documents.accessibility,
  },
  dropdown: {
    Examples: DropdownExamples,
    input:
      "메뉴를 열고 방향키로 항목을 고른 뒤 Enter나 Space로 실행해요. 파일 이름을 길게 누르면 상황별 메뉴가 열려요.",
    guide: documents.accessibility,
  },
  popover: {
    Examples: PopoverExamples,
    input:
      "버튼을 누르거나 Enter로 열어요. Tab으로 옵션에 초점을 옮기고 Esc로 닫으면 버튼으로 돌아가요.",
    guide: documents.accessibility,
  },
  tooltip: {
    Examples: TooltipExamples,
    input:
      "아이콘에 포인터를 올리거나 Tab으로 초점을 옮겨 설명을 읽어요. 터치 화면에서는 길게 눌러요. Esc로 닫아요.",
    guide: documents.accessibility,
  },
  avatar: {
    Examples: AvatarExamples,
    input:
      "프로필 이미지나 이름을 누르면 참여자 정보를 볼 수 있어요. Tab으로 이동한 뒤 Enter로 열어요.",
    guide: documents.state,
  },
  badge: {
    Examples: BadgeExamples,
    input:
      "알림 수는 버튼을 누를 때 바뀌어요. Tab으로 ‘모두 읽음’에 초점을 맞추고 Enter를 눌러 보세요.",
    guide: documents.state,
  },
  card: {
    Examples: CardExamples,
    input:
      "Tab으로 카드 안의 버튼에 초점을 옮긴 뒤 Enter나 Space로 실행해요. 터치로는 원하는 항목을 눌러요.",
    guide: documents.accessibility,
  },
  "list-view": {
    Examples: ListViewExamples,
    input:
      "항목을 누르거나 키보드로 선택해요. 검색으로 목록이 좁아져도 선택한 항목은 유지돼요.",
    guide: documents.accessibility,
  },
  timeline: {
    Examples: TimelineExamples,
    input:
      "기록을 누르거나 Tab으로 이동해 Enter를 누르면 상세 내용을 살펴볼 수 있어요.",
    guide: documents.state,
  },
  carousel: {
    Examples: CarouselExamples,
    input:
      "좌우로 밀거나 방향키를 눌러 한 장씩 넘겨요. Home과 End는 처음과 마지막으로 이동하고, 끌다가 Esc를 누르면 제자리에 돌아와요.",
    guide: documents.motion,
  },
  "file-tree": {
    Examples: FileTreeExamples,
    input:
      "위아래 방향키로 항목을 이동하고 좌우 방향키로 폴더를 접거나 펼쳐요. Enter로 파일을 선택해요.",
    guide: documents.accessibility,
  },
  "toggle-button": {
    Examples: ToggleButtonExamples,
    input:
      "버튼을 누르거나 Enter나 Space로 선택을 바꿔요. 비활성 상태에서는 선택을 바꿀 수 없어요.",
    guide: documents.state,
  },
  "emoji-reaction-button": {
    Examples: EmojiReactionButtonExamples,
    input:
      "반응을 누르거나 Tab으로 이동해 Enter를 눌러요. 같은 반응을 다시 누르면 취소돼요.",
    guide: documents.state,
  },
  rating: {
    Examples: RatingExamples,
    input:
      "별의 왼쪽은 반 점, 오른쪽은 한 점까지 채워요. 방향키로 0.5점씩 바꾸고 Home으로 0.5점, End로 5점을 선택해요.",
    guide: documents.state,
  },
  toolbar: {
    Examples: ToolbarExamples,
    input:
      "Tab으로 도구 모음에 들어가고 방향키로 이동해요. 원하는 도구를 누르거나 Enter로 실행해요.",
    guide: documents.accessibility,
  },
  resizable: {
    Examples: ResizableExamples,
    input:
      "경계선을 끌거나 방향키를 눌러 크기를 바꿔요. 끌다가 Esc를 누르면 원래 크기로 돌아가요.",
    guide: documents.accessibility,
  },
  fieldset: {
    Examples: FieldsetExamples,
    input:
      "Tab으로 입력 항목 사이를 이동해요. 이름을 눌러 입력 칸에 초점을 맞추거나 선택을 바꿔요.",
    guide: documents.accessibility,
  },
  "search-field": {
    Examples: SearchFieldExamples,
    input:
      "Enter로 검색하고 Esc나 지우기 버튼으로 검색어를 비워요. 한글 조합이 끝나면 검색해요.",
    guide: documents.accessibility,
  },
  "number-field": {
    Examples: NumberFieldExamples,
    input:
      "위아래 방향키나 버튼으로 값을 조절해요. Enter로 확정하고 Esc로 마지막으로 확정한 값으로 돌아가요.",
    guide: documents.accessibility,
  },
  "combo-box": {
    Examples: ComboBoxExamples,
    input:
      "검색어를 입력하고 방향키로 후보를 이동해요. Enter로 선택하고 Esc로 목록을 닫아요.",
    guide: documents.accessibility,
  },
  "tag-group": {
    Examples: TagGroupExamples,
    input:
      "방향키로 태그를 이동하고 Enter로 편집해요. 이름을 입력한 뒤 Enter로 저장하고 Esc로 취소해요. ×에서 Enter를 누른 뒤 삭제를 확인해요.",
    guide: documents.accessibility,
  },
  "drop-zone": {
    Examples: DropZoneExamples,
    input:
      "Enter로 파일 선택 창을 열거나 파일을 끌어 놓아요. 제거 버튼을 누르면 확인 창이 열려요. Esc로 취소하거나 삭제를 선택해요.",
    guide: documents.accessibility,
  },
  "color-picker": {
    Examples: ColorPickerExamples,
    input:
      "현재 색을 눌러 선택기를 열어요. 방향키로 채도와 밝기를 조절하고, Tab으로 색조와 코드 입력으로 이동해요.",
    guide: documents.accessibility,
  },
  "rich-text-editor": {
    Examples: RichTextEditorExamples,
    input:
      "문장을 선택한 뒤 서식 버튼을 눌러요. Ctrl 또는 Command와 Z를 함께 누르면 실행을 취소해요. Shift를 함께 누르면 다시 실행해요.",
    guide: documents.accessibility,
  },
  calendar: {
    Examples: CalendarExamples,
    input:
      "방향키로 날짜를 옮기고 Enter나 Space로 선택해요. Page Up과 Page Down으로 월을, Shift를 함께 눌러 연도를 바꿔요.",
    guide: documents.accessibility,
  },
  "date-picker": {
    Examples: DatePickerExamples,
    input:
      "연도부터 숫자 여덟 자리를 입력하고 Enter로 확정해요. 달력 버튼을 누르면 날짜를 고를 수 있어요. Esc로 달력을 닫아요.",
    guide: documents.accessibility,
  },
  "time-field": {
    Examples: TimeFieldExamples,
    input:
      "시나 분을 눌러 숫자를 입력해요. 좌우 방향키로 자리를 옮기고 위아래 방향키로 값을 조절해요. Enter로 확정하고 Esc로 되돌려요.",
    guide: documents.accessibility,
  },
  "number-value": {
    Examples: NumberValueExamples,
    input:
      "Tab으로 버튼을 찾아 Enter나 Space로 숫자를 바꿔요. 동작 줄이기를 켜면 바뀐 값이 바로 보여요.",
    guide: documents.motion,
  },
  kpi: {
    Examples: KPIExamples,
    input:
      "기간을 바꾸면 현재 값과 이전 기간의 차이가 함께 바뀌어요. 화살표와 문구로 증가와 감소를 확인해요.",
    guide: documents.accessibility,
  },
  table: {
    Examples: TableExamples,
    input:
      "Tab으로 열 제목이나 체크박스에 이동해요. Enter 또는 Space로 정렬하고 Space로 행을 선택해요. 터치로는 행을 눌러도 선택할 수 있어요.",
    guide: documents.accessibility,
  },
  "data-grid": {
    Examples: DataGridExamples,
    input:
      "방향키로 셀을 옮기고 Enter로 편집해요. Enter로 값을 저장하고 Esc로 편집을 취소해요.",
    guide: documents.accessibility,
  },
  "line-chart": {
    Examples: LineChartExamples,
    input:
      "Tab으로 차트에 들어가 방향키로 날짜를 옮겨요. 날짜를 누르면 해당 날짜의 수치를 확인할 수 있어요. Esc를 누르면 표시가 사라져요.",
    guide: documents.accessibility,
  },
  "bar-chart": {
    Examples: BarChartExamples,
    input:
      "방향키로 막대 사이를 이동해요. 항목을 누르면 수치가 표시되고 Esc로 닫을 수 있어요.",
    guide: documents.accessibility,
  },
  "pie-chart": {
    Examples: PieChartExamples,
    input:
      "조각이나 항목 이름을 누르면 수치와 비율을 볼 수 있어요. Tab으로 들어가 방향키로 항목을 바꾸고 Esc로 선택을 해제해요.",
    guide: documents.accessibility,
  },
  "radar-chart": {
    Examples: RadarChartExamples,
    input:
      "항목 이름을 누르거나 방향키를 눌러 점수를 확인해요. Home과 End로 처음과 마지막 항목으로 이동하고 Esc로 점수 표시를 닫아요.",
    guide: documents.accessibility,
  },
  "github-contributions": {
    Examples: GitHubContributionsExamples,
    input:
      "날짜를 누르면 활동 건수를 확인해요. 좌우 방향키로 주를 옮기고 위아래 방향키로 하루씩 이동해요.",
    guide: documents.accessibility,
  },
  map: {
    Examples: MapExamples,
    input:
      "지도에서 표시를 누르거나 목록에서 장소를 선택해요. Tab으로 항목을 옮기고 Enter나 Space로 선택해요.",
    guide: documents.accessibility,
  },
  "chat-message": {
    Examples: ChatMessageExamples,
    input:
      "Tab으로 답변 아래의 버튼에 이동해요. Enter나 Space로 복사하고 평가하거나, 화살표 버튼으로 다른 답변을 확인해요.",
    guide: documents.accessibility,
  },
  markdown: {
    Examples: MarkdownExamples,
    input:
      "Tab으로 표와 코드 블록에 이동해요. 긴 내용은 좌우 방향키로 살펴보고, 복사 버튼으로 코드만 가져와요.",
    guide: documents.accessibility,
  },
  "streaming-text": {
    Examples: StreamingTextExamples,
    input:
      "다시 보기를 누르면 문장이 한 단어씩 나타나요. 중지와 계속을 같은 버튼에서 조작해요. 속도 선택에서는 방향키로 두 속도를 오가요.",
    guide: documents.accessibility,
  },
  "prompt-input": {
    Examples: PromptInputExamples,
    input:
      "Enter로 메시지를 보내고 Shift와 Enter를 함께 눌러 줄을 바꿔요. 파일을 첨부하거나 응답 중지 버튼을 눌러 답변 생성을 멈춰요.",
    guide: documents.accessibility,
  },
  "agent-progress": {
    Examples: AgentProgressExamples,
    input:
      "단계를 눌러 세부 내용을 펼치거나 접어요. 승인 요청을 확인하고, 실패한 단계는 다시 시도할 수 있어요.",
    guide: documents.accessibility,
  },
  "speech-input": {
    Examples: SpeechInputExamples,
    input:
      "‘샘플로 녹음’을 누르면 마이크 없이 체험할 수 있어요. 녹음 중이나 다시 듣는 동안 Esc로 취소해요. 직접 녹음하려면 마이크 연결 예시에서 사용 권한을 허용해요.",
    guide: documents.accessibility,
  },
  "audio-player": {
    Examples: AudioPlayerExamples,
    input:
      "재생 버튼을 누르고 재생 위치를 옮겨요. 탐색 막대에 초점을 두고 방향키로 이동하거나 재생 속도를 바꿔요.",
    guide: documents.accessibility,
  },
}

function normalize(text: string) {
  return text.normalize("NFC").toLowerCase().replace(/\s+/g, "")
}

function Gallery({ query = "" }: { query?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const term = normalize(query)
  const group = componentGroups.find(({ title }) => normalize(title) === term)
  const visible =
    group?.ids ??
    componentIds.filter((id) => {
      const { title, name, keywords, caption } = catalog[id]
      return (
        normalize([title, name, ...keywords].join(" ")).includes(term) ||
        normalize(caption).includes(term)
      )
    })

  function update(value: string) {
    const url = new URL(window.location.href)
    if (value) url.searchParams.set("q", value)
    else url.searchParams.delete("q")
    window.history.replaceState(null, "", url)
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.search}>
        <Search size={19} aria-hidden />
        <input
          ref={input}
          type="search"
          aria-label="컴포넌트 검색"
          placeholder="컴포넌트 검색"
          value={query}
          onChange={(event) => update(event.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => {
              input.current?.focus()
              update("")
            }}
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </div>
      {visible.length ? (
        <p className={styles.count} role="status">
          {term && `${visible.length}개를 찾았어요.`}
        </p>
      ) : (
        <SearchEmpty description="다른 컴포넌트 이름이나 검색어로 찾아보세요." />
      )}
      <ul className={styles.cards}>
        {visible.map((id) => (
          <li key={id}>
            <div
              className={styles.preview}
              inert
              aria-hidden="true"
              data-feedback={feedbackIds.has(id) || undefined}
              data-information={informationIds.has(id) || undefined}
              data-tools={toolIds.has(id) || undefined}
              data-forms={formIds.has(id) || undefined}
              data-dates={dateIds.has(id) || undefined}
              data-numbers={dataIds.has(id) || undefined}
              data-charts={chartIds.has(id) || undefined}
              data-media={mediaIds.has(id) || undefined}
            >
              <Demo id={id} />
            </div>
            <Link href={catalog[id].href}>
              <span>{catalog[id].title}</span>
              <ArrowRight size={18} aria-hidden />
              <span className={styles.caption}>{catalog[id].caption}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SearchableGallery() {
  const search = useSearchParams()
  return <Gallery query={search.get("q") ?? ""} />
}

function Detail({ id }: { id: ComponentId }) {
  const { Examples, input, guide } = usage[id]
  return (
    <div className={shared.article}>
      <Examples />
      <section>
        <h2 id={inputSection.id}>{inputSection.title}</h2>
        <p>{input}</p>
        <Link className={shared.link} href={guide.href}>
          {guide.title} 기준 살펴보기 <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </div>
  )
}

export function ComponentsPage({ id }: { id?: ComponentId }) {
  const page =
    id &&
    groups
      .flatMap(({ items }) => items)
      .find((item) => item.href === catalog[id].href)
  return (
    <DocumentShell<(typeof catalog)[ComponentId]["href"]>
      root={root}
      groups={groups}
      page={page}
    >
      {id ? (
        <Detail id={id} />
      ) : (
        <Suspense fallback={<Gallery />}>
          <SearchableGallery />
        </Suspense>
      )}
    </DocumentShell>
  )
}
