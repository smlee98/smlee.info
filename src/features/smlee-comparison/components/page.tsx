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
import { CopyButtonExamples } from "./copy-button-examples"
import { DataGridExamples } from "./data-grid-examples"
import { DatePickerExamples } from "./date-picker-examples"
import { Demo } from "./demo"
import {
  criteriaSection,
  DetailCriteria,
  DetailProps,
  propsSection,
} from "./detail-guide"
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
import { PasswordFieldExamples } from "./password-field-examples"
import { BreadcrumbsExamples, PaginationExamples } from "./path-examples"
import { PieChartExamples, RadarChartExamples } from "./polar-examples"
import { RatingExamples } from "./rating-examples"
import {
  EmojiReactionButtonExamples,
  ToggleButtonExamples,
} from "./reaction-examples"
import { SliderExamples, SwitchExamples } from "./settings-examples"
import { SpinnerExamples } from "./spinner-examples"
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
const guideSections = [criteriaSection, inputSection, propsSection]
const disabledSection = { id: "disabled", title: "비활성 상태" }
const readOnlySection = { id: "disabled", title: "읽기 전용과 비활성" }
const sections = {
  button: [
    { id: "basic", title: "기본 사용법" },
    { id: "example", title: "스타일과 색상" },
    { id: "link", title: "링크" },
    { id: "size", title: "크기" },
    { id: "usage", title: "버튼 조합" },
    { id: "group", title: "작업 버튼 묶음" },
    { id: "split", title: "분할 버튼" },
  ],
  "copy-button": [
    { id: "example", title: "링크 복사" },
    { id: "usage", title: "코드 복사" },
    { id: "navigation", title: "답변 복사" },
  ],
  switch: [
    { id: "example", title: "기본 사용법" },
    { id: "usage", title: "설명 추가하기" },
    disabledSection,
  ],
  slider: [
    { id: "example", title: "음량 조절" },
    { id: "usage", title: "단계별 조절" },
    disabledSection,
  ],
  checkbox: [
    { id: "example", title: "여러 항목 선택" },
    { id: "usage", title: "전체 선택과 일부 선택" },
    disabledSection,
  ],
  "radio-group": [
    { id: "example", title: "하나만 선택" },
    { id: "usage", title: "설명 추가하기" },
    disabledSection,
  ],
  segment: [
    { id: "example", title: "보기 전환" },
    { id: "usage", title: "선택지 구성" },
    disabledSection,
  ],
  input: [
    { id: "example", title: "한 줄 입력" },
    { id: "usage", title: "입력값 확인" },
    readOnlySection,
  ],
  "password-field": [
    { id: "example", title: "비밀번호 표시" },
    { id: "usage", title: "새 비밀번호 입력" },
    { id: "navigation", title: "읽기 전용과 비활성" },
  ],
  "text-area": [
    { id: "example", title: "여러 줄 입력" },
    { id: "usage", title: "글자 수 제한" },
    readOnlySection,
  ],
  select: [
    { id: "example", title: "목록에서 선택" },
    { id: "usage", title: "선택에 따른 변화" },
    disabledSection,
  ],
  "input-otp": [
    { id: "example", title: "인증번호 입력" },
    { id: "usage", title: "자리 수와 오류" },
    disabledSection,
  ],
  tabs: [
    { id: "example", title: "밑줄형" },
    { id: "usage", title: "채움형" },
    { id: "disabled", title: "비활성 탭" },
  ],
  "bottom-tab": [
    { id: "example", title: "아이콘과 이름" },
    { id: "usage", title: "아이콘만 표시" },
    { id: "motion", title: "선택 표시 움직임" },
  ],
  breadcrumbs: [
    { id: "example", title: "현재 위치" },
    { id: "usage", title: "긴 경로 줄이기" },
    { id: "navigation", title: "상위 경로로 이동" },
  ],
  pagination: [
    { id: "example", title: "페이지 이동" },
    { id: "usage", title: "페이지 생략" },
    { id: "disabled", title: "처음과 마지막 페이지" },
  ],
  stepper: [
    { id: "example", title: "단계별 진행" },
    { id: "usage", title: "이전 단계 수정" },
    { id: "disabled", title: "이동할 수 없는 단계" },
  ],
  accordion: [
    { id: "example", title: "한 항목씩 펼치기" },
    { id: "usage", title: "여러 항목 펼치기" },
    { id: "disabled", title: "비활성 항목" },
  ],
  command: [
    { id: "example", title: "명령 찾기" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "명령 팔레트" },
  ],
  toast: [
    { id: "example", title: "작업 결과" },
    { id: "usage", title: "실행 취소" },
    { id: "navigation", title: "표시 시간과 닫기" },
  ],
  alert: [
    { id: "example", title: "안내와 상태" },
    { id: "usage", title: "Action" },
    { id: "navigation", title: "긴 안내문" },
  ],
  "progress-bar": [
    { id: "example", title: "진행률 표시" },
    { id: "usage", title: "끝을 알 수 없는 작업" },
    { id: "navigation", title: "완료와 다시 시작" },
  ],
  meter: [
    { id: "example", title: "사용량과 남은 용량" },
    { id: "usage", title: "기준에 따른 구간" },
    { id: "navigation", title: "한도를 넘었을 때" },
  ],
  spinner: [
    { id: "example", title: "모양과 크기" },
    { id: "usage", title: "입력 중 자동 저장" },
    { id: "navigation", title: "결과만 새로고침" },
  ],
  skeleton: [
    { id: "example", title: "이미지와 글" },
    { id: "usage", title: "목록 불러오기" },
    { id: "navigation", title: "동작 줄이기" },
  ],
  "empty-state": [
    { id: "example", title: "첫 글 저장하기" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "조건 해제하기" },
  ],
  modal: [
    { id: "example", title: "기본 확인" },
    { id: "usage", title: "내용 편집" },
    { id: "navigation", title: "삭제 확인" },
  ],
  sheet: [
    { id: "example", title: "하단 시트" },
    { id: "usage", title: "높이 조절" },
    { id: "navigation", title: "옆에서 열기" },
  ],
  dropdown: [
    { id: "example", title: "작업 메뉴" },
    { id: "usage", title: "정렬 기준" },
    { id: "navigation", title: "상황별 메뉴" },
  ],
  popover: [
    { id: "example", title: "추가 정보" },
    { id: "usage", title: "옵션 변경" },
    { id: "navigation", title: "미리보기" },
  ],
  tooltip: [
    { id: "example", title: "아이콘 설명" },
    { id: "usage", title: "표시 위치" },
  ],
  avatar: [
    { id: "example", title: "프로필 이미지" },
    { id: "usage", title: "이미지가 없을 때" },
    { id: "navigation", title: "참여자 모음" },
  ],
  badge: [
    { id: "example", title: "상태 표시" },
    { id: "usage", title: "알림 개수" },
    { id: "navigation", title: "표시 한도" },
  ],
  card: [
    { id: "example", title: "기본 카드" },
    { id: "usage", title: "문서 미리보기" },
    { id: "navigation", title: "카드 선택" },
  ],
  "list-view": [
    { id: "example", title: "한 항목 선택" },
    { id: "usage", title: "여러 항목 선택" },
    { id: "navigation", title: "검색과 선택 유지" },
  ],
  timeline: [
    { id: "example", title: "시간 순서" },
    { id: "usage", title: "세부 기록" },
    { id: "navigation", title: "진행 상태" },
  ],
  carousel: [
    { id: "example", title: "풍경 넘기기" },
    { id: "usage", title: "미리보기로 이동" },
    { id: "navigation", title: "글로 읽기" },
  ],
  "file-tree": [
    { id: "example", title: "폴더 탐색" },
    { id: "usage", title: "파일 선택" },
    { id: "navigation", title: "빈 폴더와 접근 제한" },
  ],
  "toggle-button": [
    { id: "example", title: "선택과 해제" },
    { id: "filter", title: "필터 선택과 해제" },
    { id: "navigation", title: "비활성 상태" },
  ],
  "emoji-reaction-button": [
    { id: "example", title: "반응 남기기" },
    { id: "usage", title: "반응 추가" },
    { id: "navigation", title: "반응 취소" },
  ],
  rating: [
    { id: "example", title: "별점 선택" },
    { id: "usage", title: "평균 별점" },
    { id: "navigation", title: "다시 평가하기" },
  ],
  toolbar: [
    { id: "example", title: "글자 서식" },
    { id: "usage", title: "문단 정렬" },
    { id: "navigation", title: "실행 취소와 다시 실행" },
  ],
  resizable: [
    { id: "example", title: "가로 분할" },
    { id: "usage", title: "세로 분할" },
    { id: "navigation", title: "기본 크기로 복원" },
  ],
  fieldset: [
    { id: "example", title: "입력 항목 묶기" },
    { id: "usage", title: "도움말과 오류" },
    { id: "navigation", title: "그룹 비활성화" },
  ],
  "search-field": [
    { id: "example", title: "입력하며 검색하기" },
    { id: "usage", title: "검색어 지우기" },
    { id: "navigation", title: "검색 결과가 없을 때" },
  ],
  "number-field": [
    { id: "example", title: "수량 조절" },
    { id: "usage", title: "숫자 직접 입력" },
    { id: "navigation", title: "소수점 단위" },
  ],
  "combo-box": [
    { id: "example", title: "검색과 선택" },
    { id: "usage", title: "검색 결과가 없을 때" },
    { id: "navigation", title: "여러 악기 추가" },
  ],
  "tag-group": [
    { id: "example", title: "태그 추가" },
    { id: "usage", title: "중복과 개수 제한" },
    { id: "navigation", title: "태그 수정과 삭제" },
  ],
  "drop-zone": [
    { id: "example", title: "파일 선택" },
    { id: "usage", title: "여러 파일 추가" },
    { id: "navigation", title: "허용 조건과 오류" },
  ],
  "color-picker": [
    { id: "example", title: "색상 선택" },
    { id: "usage", title: "색상 코드와 표본" },
    { id: "navigation", title: "불투명도와 적용" },
  ],
  "rich-text-editor": [
    { id: "example", title: "마크다운 작성" },
    { id: "usage", title: "미리보기와 실행 취소" },
    { id: "navigation", title: "읽기 전용" },
  ],
  calendar: [
    { id: "example", title: "날짜 선택" },
    { id: "usage", title: "기간 선택" },
    { id: "navigation", title: "선택할 수 없는 날짜" },
  ],
  "date-picker": [
    { id: "example", title: "날짜 입력" },
    { id: "usage", title: "기간 선택" },
    { id: "navigation", title: "입력 범위와 오류" },
  ],
  "time-field": [
    { id: "example", title: "오전과 오후" },
    { id: "usage", title: "24시간 표기" },
    { id: "navigation", title: "시간 범위와 간격" },
  ],
  "number-value": [
    { id: "example", title: "자릿수와 단위" },
    { id: "usage", title: "숫자 세기" },
    { id: "navigation", title: "자리별 전환" },
  ],
  kpi: [
    { id: "example", title: "기간 비교" },
    { id: "usage", title: "증감 기준" },
    { id: "navigation", title: "지표 묶음" },
    { id: "sparkline", title: "작은 추이선" },
  ],
  table: [
    { id: "example", title: "열 정렬" },
    { id: "usage", title: "행 선택과 합계" },
    { id: "navigation", title: "기간별 내역" },
  ],
  "data-grid": [
    { id: "example", title: "셀 편집" },
    { id: "usage", title: "선택과 정렬" },
    { id: "navigation", title: "입력 오류와 취소" },
  ],
  "line-chart": [
    { id: "example", title: "일별 추이" },
    { id: "usage", title: "영역과 누적" },
    { id: "navigation", title: "막대와 선" },
  ],
  "bar-chart": [
    { id: "example", title: "가로와 세로" },
    { id: "usage", title: "재고 변화" },
    { id: "navigation", title: "항목 정렬" },
  ],
  "pie-chart": [
    { id: "example", title: "구성 비율" },
    { id: "usage", title: "조각 선택" },
    { id: "navigation", title: "목표 달성률" },
  ],
  "radar-chart": [
    { id: "example", title: "항목별 점수" },
    { id: "usage", title: "개편 전후 비교" },
    { id: "navigation", title: "평가 기준" },
  ],
  "github-contributions": [
    { id: "example", title: "최근 365일" },
    { id: "usage", title: "월별 활동" },
    { id: "navigation", title: "기록이 없는 날" },
  ],
  map: [
    { id: "example", title: "지도에서 찾기" },
    { id: "usage", title: "장소 목록" },
    { id: "navigation", title: "지역별 장소" },
  ],
  "chat-message": [
    { id: "example", title: "질문과 답변" },
    { id: "usage", title: "인용 답변" },
    { id: "navigation", title: "답변 비교" },
    { id: "sources", title: "답변의 출처" },
  ],
  markdown: [
    { id: "example", title: "제목과 목록" },
    { id: "usage", title: "인용과 표" },
    { id: "navigation", title: "코드 블록" },
  ],
  "streaming-text": [
    { id: "example", title: "문장 이어 쓰기" },
    { id: "usage", title: "표시 속도" },
    { id: "navigation", title: "여러 문단" },
  ],
  "prompt-input": [
    { id: "example", title: "메시지 작성" },
    { id: "usage", title: "파일 첨부" },
    { id: "navigation", title: "응답 중지" },
    { id: "follow-up", title: "후속 질문" },
  ],
  "agent-progress": [
    { id: "example", title: "작업 단계" },
    { id: "usage", title: "실행 승인" },
    { id: "navigation", title: "다시 시도" },
  ],
  "speech-input": [
    { id: "example", title: "음성 메모" },
    { id: "usage", title: "받아쓰기" },
    { id: "navigation", title: "마이크 연결" },
  ],
  "audio-player": [
    { id: "example", title: "재생과 탐색" },
    { id: "usage", title: "재생 속도" },
    { id: "navigation", title: "내 오디오 듣기" },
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
    sections: [...sections[id], ...guideSections],
  })),
}))

const usage = {
  button: {
    Examples: ButtonExamples,
    input:
      "Enter 또는 Space로 실행해요. 분할 버튼에서는 화살표로 메뉴를 열고, 방향키로 작업을 고른 뒤 Enter로 실행해요. Esc로 메뉴를 닫아요.",
    guide: documents.feedback,
  },
  "copy-button": {
    Examples: CopyButtonExamples,
    input:
      "Tab으로 복사 버튼에 이동한 뒤 Enter나 Space를 눌러요. 복사가 차단되면 선택된 내용을 Ctrl+C 또는 ⌘C로 복사해요.",
    guide: documents.feedback,
  },
  switch: {
    Examples: SwitchExamples,
    input:
      "Space로 켜거나 꺼요. 손잡이를 끌다가 정확히 가운데에서 놓으면 처음 상태를 유지해요.",
    guide: documents.state,
  },
  slider: {
    Examples: SliderExamples,
    input:
      "방향키로 한 단계씩 조절하고 Home과 End로 양 끝에 이동해요. 손잡이를 끌다가 Esc를 누르면 처음 값으로 돌아가요.",
    guide: documents.accessibility,
  },
  checkbox: {
    Examples: CheckboxExamples,
    input: "Tab으로 항목 사이를 이동하고 Space로 선택하거나 해제해요.",
    guide: documents.state,
  },
  "radio-group": {
    Examples: RadioExamples,
    input: "방향키로 선택을 옮겨요. 선택한 항목을 다시 눌러도 선택은 유지돼요.",
    guide: documents.accessibility,
  },
  segment: {
    Examples: SegmentExamples,
    input:
      "방향키로 보기를 바꿔요. 선택 표시를 끌다가 Esc를 누르면 처음 선택으로 돌아가요.",
    guide: documents.glass,
  },
  input: {
    Examples: InputExamples,
    input:
      "Tab으로 지우기 버튼에 초점을 옮긴 뒤 Enter나 Space를 누르면 내용이 지워지고 입력칸으로 초점이 돌아가요.",
    guide: documents.feedback,
  },
  "password-field": {
    Examples: PasswordFieldExamples,
    input:
      "눈 모양 버튼을 누르거나 Tab으로 이동해 Enter나 Space를 눌러요. 비밀번호를 보거나 가려도 입력한 내용과 커서 위치는 유지돼요.",
    guide: documents.validation,
  },
  "text-area": {
    Examples: TextareaExamples,
    input:
      "Enter로 줄을 바꾸고 Tab으로 다음 항목에 이동해요. 크기 조절 손잡이가 보이면 끌어서 높이를 바꿀 수 있어요.",
    guide: documents.typography,
  },
  select: {
    Examples: SelectExamples,
    input:
      "Enter나 Space로 목록을 열고 방향키로 항목을 옮겨요. Enter로 선택해요. Esc로 닫으면 이전 선택이 유지돼요.",
    guide: documents.accessibility,
  },
  "input-otp": {
    Examples: OTPExamples,
    input: "방향키로 수정할 자리로 이동하고 Backspace로 앞의 숫자를 지워요.",
    guide: documents.state,
  },
  tabs: {
    Examples: TabsExamples,
    input:
      "좌우 방향키로 탭을 바꾸고 Home과 End로 처음과 마지막 탭을 선택해요.",
    guide: documents.state,
  },
  "bottom-tab": {
    Examples: BottomTabExamples,
    input: "Tab으로 하단 탭에 초점을 옮기고 좌우 방향키로 화면을 바꿔요.",
    guide: documents.glass,
  },
  breadcrumbs: {
    Examples: BreadcrumbsExamples,
    input:
      "Tab으로 상위 경로에 초점을 옮기고 Enter나 Space로 이동해요. 펼친 경로를 Esc로 닫으면 말줄임표에 초점이 돌아와요.",
    guide: documents.accessibility,
  },
  pagination: {
    Examples: PaginationExamples,
    input:
      "Tab으로 페이지 번호나 화살표에 초점을 옮겨요. 비활성 버튼은 건너뛰고 Enter나 Space로 이동해요.",
    guide: documents.accessibility,
  },
  stepper: {
    Examples: StepperExamples,
    input:
      "Tab으로 완료한 단계에 초점을 옮기고 Enter나 Space로 돌아가요. 아직 이동할 수 없는 단계는 건너뛰어요.",
    guide: documents.state,
  },
  accordion: {
    Examples: AccordionExamples,
    input:
      "위아래 방향키로 제목 사이를 이동해요. Home과 End로 처음과 마지막 제목에 이동하고 Enter나 Space로 열고 닫아요.",
    guide: documents.motion,
  },
  command: {
    Examples: CommandExamples,
    input: "위아래 방향키로 명령을 고르고 Enter로 실행해요.",
    guide: documents.accessibility,
  },
  toast: {
    Examples: ToastExamples,
    input:
      "알림을 띄운 버튼에서 Tab을 누르면 알림 안의 버튼으로 초점이 이동해요. Esc로 알림을 닫아요.",
    guide: documents.feedback,
  },
  alert: {
    Examples: AlertExamples,
    input:
      "안내에 버튼이 있으면 Tab으로 초점을 옮기고 Enter나 Space로 실행해요.",
    guide: documents.feedback,
  },
  "progress-bar": {
    Examples: ProgressBarExamples,
    input: "막대는 읽기 전용이에요. 진행률은 예시의 버튼으로 바꿔요.",
    guide: documents.feedback,
  },
  meter: {
    Examples: MeterExamples,
    input: "사용량을 바꾸는 버튼에 초점을 맞추고 Enter나 Space를 눌러요.",
    guide: documents.feedback,
  },
  spinner: {
    Examples: SpinnerExamples,
    input:
      "대기 표시에는 초점이 가지 않아요. Tab으로 입력칸이나 새로고침 버튼에 이동해요. 기기에서 동작 줄이기를 켜면 회전과 점의 움직임이 멈춰요.",
    guide: documents.motion,
  },
  skeleton: {
    Examples: SkeletonExamples,
    input:
      "‘내용 보기’와 ‘다시 불러오기’ 버튼을 Enter나 Space로 눌러 두 화면을 오가요.",
    guide: documents.feedback,
  },
  "empty-state": {
    Examples: EmptyStateExamples,
    input: "‘검색어 지우기’를 누르면 입력창으로 초점이 돌아와요.",
    guide: documents.feedback,
  },
  modal: {
    Examples: ModalExamples,
    input:
      "Enter나 Space로 열고 Tab으로 항목 사이를 이동해요. Esc로 닫으면 여는 버튼으로 초점이 돌아와요.",
    guide: documents.accessibility,
  },
  sheet: {
    Examples: SheetExamples,
    input:
      "높이를 바꿀 수 있는 시트에서는 손잡이를 끌거나 위아래 방향키를 써요. Esc로 닫아요.",
    guide: documents.accessibility,
  },
  dropdown: {
    Examples: DropdownExamples,
    input: "메뉴에서 방향키로 항목을 고르고 Enter나 Space로 실행해요.",
    guide: documents.accessibility,
  },
  popover: {
    Examples: PopoverExamples,
    input:
      "Enter로 열고 Tab으로 옵션 사이를 이동해요. Esc로 닫으면 열었던 버튼으로 초점이 돌아와요.",
    guide: documents.accessibility,
  },
  tooltip: {
    Examples: TooltipExamples,
    input: "Tab으로 아이콘에 초점을 옮기면 설명이 나타나요. Esc로 닫아요.",
    guide: documents.accessibility,
  },
  avatar: {
    Examples: AvatarExamples,
    input: "Tab으로 프로필에 초점을 맞추고 Enter로 참여자 정보를 열어요.",
    guide: documents.state,
  },
  badge: {
    Examples: BadgeExamples,
    input: "Tab으로 ‘모두 읽음’에 초점을 맞추고 Enter를 눌러 보세요.",
    guide: documents.state,
  },
  card: {
    Examples: CardExamples,
    input: "Tab으로 카드 안의 버튼에 초점을 옮기고 Enter나 Space로 실행해요.",
    guide: documents.accessibility,
  },
  "list-view": {
    Examples: ListViewExamples,
    input:
      "단일 선택은 위아래 방향키로 바꿔요. 여러 항목을 고를 때는 방향키로 이동하고 Space로 선택해요. 검색창에서 Esc를 누르면 검색어가 지워져요.",
    guide: documents.accessibility,
  },
  timeline: {
    Examples: TimelineExamples,
    input: "Tab으로 기록에 초점을 옮기고 Enter로 상세 내용을 열어요.",
    guide: documents.state,
  },
  carousel: {
    Examples: CarouselExamples,
    input:
      "좌우 방향키로 한 장씩 넘기고 Home과 End로 처음과 마지막에 이동해요. 화면을 끌다가 Esc를 누르면 이전 위치로 돌아가요.",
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
    input: "버튼에 초점을 두고 Enter나 Space를 눌러 선택을 바꿔요.",
    guide: documents.state,
  },
  "emoji-reaction-button": {
    Examples: EmojiReactionButtonExamples,
    input:
      "Tab으로 반응에 초점을 옮기고 Enter로 선택해요. 같은 반응을 다시 누르면 취소돼요.",
    guide: documents.state,
  },
  rating: {
    Examples: RatingExamples,
    input: "방향키로 0.5점씩 조절해요. Home으로 0.5점, End로 5점을 선택해요.",
    guide: documents.state,
  },
  toolbar: {
    Examples: ToolbarExamples,
    input:
      "방향키로 도구 사이를 이동하고 Enter로 실행해요. Esc를 누르면 본문으로 초점이 돌아가요.",
    guide: documents.accessibility,
  },
  resizable: {
    Examples: ResizableExamples,
    input:
      "경계선에 초점을 맞추고 방향키로 크기를 바꿔요. 끌다가 Esc를 누르면 이전 크기로 돌아가요. Enter를 누르면 두 영역을 똑같이 나눠요.",
    guide: documents.accessibility,
  },
  fieldset: {
    Examples: FieldsetExamples,
    input:
      "Tab으로 입력 항목 사이를 이동해요. 이름을 누르면 입력칸에 초점이 맞춰지거나 선택이 바뀌어요.",
    guide: documents.accessibility,
  },
  "search-field": {
    Examples: SearchFieldExamples,
    input:
      "입력할 때마다 검색하거나 Enter로 검색해요. 검색창에서 Esc를 누르면 검색어가 지워져요.",
    guide: documents.accessibility,
  },
  "number-field": {
    Examples: NumberFieldExamples,
    input:
      "위아래 방향키로 값을 조절해요. Enter로 확정하고 Esc로 마지막에 확정한 값으로 돌아가요.",
    guide: documents.accessibility,
  },
  "combo-box": {
    Examples: ComboBoxExamples,
    input:
      "방향키로 후보 사이를 이동하고 Enter로 선택해요. Esc로 목록을 닫아요.",
    guide: documents.accessibility,
  },
  "tag-group": {
    Examples: TagGroupExamples,
    input:
      "방향키로 태그에 초점을 옮기고 Enter로 편집을 시작해요. Enter로 저장하고 Esc로 취소해요. ×에서 Enter를 누르면 삭제 확인 창이 열려요.",
    guide: documents.accessibility,
  },
  "drop-zone": {
    Examples: DropZoneExamples,
    input:
      "파일 선택 버튼에서 Enter를 누르면 파일 선택 창이 열려요. 삭제 확인 창에서는 Esc로 취소할 수 있어요.",
    guide: documents.accessibility,
  },
  "color-picker": {
    Examples: ColorPickerExamples,
    input:
      "좌우 방향키로 채도를, 위아래 방향키로 밝기를 바꿔요. Tab으로 색조와 코드 입력란에 초점을 옮겨요.",
    guide: documents.accessibility,
  },
  "rich-text-editor": {
    Examples: RichTextEditorExamples,
    input:
      "Ctrl 또는 Command와 Z를 함께 눌러 실행을 취소해요. Shift도 함께 누르면 다시 실행해요.",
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
      "연도부터 숫자 여덟 자리를 입력하고 Enter로 확정해요. Esc로 입력을 취소하거나 달력을 닫아요.",
    guide: documents.accessibility,
  },
  "time-field": {
    Examples: TimeFieldExamples,
    input:
      "좌우 방향키로 시와 분을 오가고 위아래 방향키로 값을 조절해요. Enter로 확정하고 Esc로 되돌려요.",
    guide: documents.accessibility,
  },
  "number-value": {
    Examples: NumberValueExamples,
    input:
      "버튼에 초점을 두고 Enter나 Space로 숫자를 바꿔요. 동작 줄이기를 켜면 새 값이 바로 보여요.",
    guide: documents.motion,
  },
  kpi: {
    Examples: KPIExamples,
    input:
      "Tab으로 조회 기간에 초점을 맞추고 좌우 방향키로 주간과 월간을 오가요. 추이선에서는 방향키로 날짜를 옮기고 Esc로 최근 값에 돌아와요.",
    guide: documents.accessibility,
  },
  table: {
    Examples: TableExamples,
    input:
      "Tab으로 열 제목이나 체크박스에 초점을 옮겨요. Enter나 Space로 정렬하고 Space로 행을 선택해요.",
    guide: documents.accessibility,
  },
  "data-grid": {
    Examples: DataGridExamples,
    input:
      "방향키로 셀을 옮기고 Enter로 편집을 시작해요. 입력 후 Enter를 다시 누르면 저장되고 Esc를 누르면 취소돼요.",
    guide: documents.accessibility,
  },
  "line-chart": {
    Examples: LineChartExamples,
    input:
      "Tab으로 차트에 초점을 맞추고 방향키로 날짜별 수치를 살펴봐요. Esc로 수치 표시를 닫아요.",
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
      "조각이나 항목 이름을 누르면 수치와 비율이 보여요. 방향키로 항목을 바꾸고 Esc로 선택을 해제해요.",
    guide: documents.accessibility,
  },
  "radar-chart": {
    Examples: RadarChartExamples,
    input:
      "항목 이름을 누르거나 방향키로 점수를 확인해요. Home과 End로 처음과 마지막 항목에 이동하고 Esc로 점수 표시를 닫아요.",
    guide: documents.accessibility,
  },
  "github-contributions": {
    Examples: GitHubContributionsExamples,
    input: "좌우 방향키로 한 주씩, 위아래 방향키로 하루씩 이동해요.",
    guide: documents.accessibility,
  },
  map: {
    Examples: MapExamples,
    input: "Tab으로 장소에 초점을 옮긴 뒤 Enter나 Space로 선택해요.",
    guide: documents.accessibility,
  },
  "chat-message": {
    Examples: ChatMessageExamples,
    input:
      "Tab으로 답변 아래의 버튼에 초점을 옮겨요. Enter나 Space로 복사하거나 평가해요. ‘이전 답변’과 ‘다음 답변’으로 답변을 바꿔요. 출처 번호를 눌러 원문 정보를 보고 Esc로 닫아요.",
    guide: documents.accessibility,
  },
  markdown: {
    Examples: MarkdownExamples,
    input:
      "Tab으로 표나 코드 블록에 초점을 옮기고 좌우 방향키로 긴 내용을 살펴봐요.",
    guide: documents.accessibility,
  },
  "streaming-text": {
    Examples: StreamingTextExamples,
    input:
      "속도 선택에 초점을 옮기고 방향키로 속도를 바꿔요. 답변이 나타나는 동안 버튼에 초점을 두고 Esc를 누르면 멈춰요.",
    guide: documents.accessibility,
  },
  "prompt-input": {
    Examples: PromptInputExamples,
    input:
      "Enter로 메시지를 보내고 Shift와 Enter를 함께 눌러 줄을 바꿔요. 추천 질문을 누르면 내용을 고친 뒤 보낼 수 있어요.",
    guide: documents.accessibility,
  },
  "agent-progress": {
    Examples: AgentProgressExamples,
    input:
      "Tab으로 단계 이름에 초점을 옮기고 Enter나 Space로 세부 내용을 펼치거나 접어요.",
    guide: documents.accessibility,
  },
  "speech-input": {
    Examples: SpeechInputExamples,
    input:
      "녹음 중이거나 다시 듣는 동안 Esc로 취소해요. 직접 녹음하려면 마이크 연결 예시에서 사용 권한을 허용해요.",
    guide: documents.accessibility,
  },
  "audio-player": {
    Examples: AudioPlayerExamples,
    input:
      "재생 위치에 초점을 맞추고 좌우 방향키로 1초씩 이동해요. Home과 End로 처음과 끝에 이동해요.",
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
      <DetailCriteria id={id} />
      <section>
        <h2 id={inputSection.id}>{inputSection.title}</h2>
        <p>{input}</p>
        <Link className={shared.link} href={guide.href}>
          {guide.title} 기준 살펴보기 <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
      <DetailProps id={id} />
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
