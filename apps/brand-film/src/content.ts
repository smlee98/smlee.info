import { getEmploymentPeriodDetails } from "../../../src/utils/employment-period"

const exactDates = { start: "2020-03-02", end: "2026-08-21" }
const period = getEmploymentPeriodDetails(
  { exactDates },
  new Date("2026-12-13T00:00:00Z")
)

// Position in the 1920×1080 design space. Delay is relative to the shot,
// not the previous line: the second thought can wait for a physical cue.
export type Phrase = {
  text: string
  x: number | "center"
  y: number
  size: number
  weight?: number
  color?: string
  delay?: number
}
type Title = { from: number; until: number; lines: Phrase[] }

const blue = "#1975f6"
const soft = "#54667e"
const name = "이승민"
const job = "Frontend Engineer"

export const titles: Title[] = [
  {
    from: 1.86,
    until: 3.94,
    lines: [
      { text: "한 번 더", x: 173, y: 355, size: 144 },
      { text: "누르는 일.", x: 173, y: 519, size: 144, delay: 0.24 },
    ],
  },
  {
    from: 3.94,
    until: 5.82,
    lines: [{ text: "매일이라면?", x: 142, y: 438, size: 158, color: blue }],
  },
  {
    from: 6.14,
    until: 7.7,
    lines: [
      { text: name, x: 1040, y: 379, size: 165 },
      {
        text: job,
        x: 1046,
        y: 592,
        size: 58,
        weight: 560,
        delay: 0.18,
        color: soft,
      },
    ],
  },
  {
    from: 7.92,
    until: 11.11,
    lines: [
      {
        text: exactDates.start.slice(0, 4),
        x: "center",
        y: 79,
        size: 191,
        color: blue,
        weight: 780,
      },
      {
        text: "반복 업무를 자동화하는 일에서",
        x: "center",
        y: 321,
        size: 82,
        delay: 0.37,
      },
    ],
  },
  {
    from: 11.11,
    until: 13.83,
    lines: [
      { text: "매일 쓰는 화면을", x: 145, y: 352, size: 103 },
      {
        text: "만드는 일로.",
        x: 145,
        y: 483,
        size: 110,
        color: blue,
        delay: 0.24,
      },
      {
        text:
          "그리드원  " +
          period.start +
          " — " +
          period.end +
          "  ·  " +
          period.duration,
        x: 152,
        y: 675,
        size: 38,
        weight: 540,
        color: soft,
        delay: 0.4,
      },
    ],
  },
  {
    from: 14.05,
    until: 17.65,
    lines: [
      { text: "답은 찾았는데,", x: 123, y: 394, size: 96, weight: 650 },
      {
        text: "근거는 어디 있지?",
        x: 123,
        y: 525,
        size: 96,
        delay: 0.86,
        color: blue,
      },
    ],
  },
  {
    from: 20.39,
    until: 25.42,
    lines: [
      {
        text: "K-water GPT",
        x: 1024,
        y: 344,
        size: 45,
        weight: 610,
        color: "#84c2ff",
      },
      {
        text: "답을 읽던 자리에서",
        x: 1018,
        y: 442,
        size: 96,
        color: "#ffffff",
        delay: 0.26,
      },
      {
        text: "원문도 바로 열어요.",
        x: 1018,
        y: 562,
        size: 96,
        color: "#93d3ff",
        delay: 1.94,
      },
    ],
  },
  {
    from: 26.27,
    until: 31.54,
    lines: [
      { text: "마우스 없이도", x: 160, y: 348, size: 111 },
      {
        text: "고를 수 있게.",
        x: 160,
        y: 483,
        size: 111,
        delay: 0.62,
        color: blue,
      },
      {
        text: "krdscn/ui  ·  설치 가능한 UI 43종",
        x: 167,
        y: 690,
        size: 42,
        delay: 2.26,
        color: soft,
        weight: 570,
      },
    ],
  },
  {
    from: 32.04,
    until: 35.97,
    lines: [
      {
        text: "좋은 기본값은 배려를",
        x: "center",
        y: 579,
        size: 99,
        weight: 670,
      },
      {
        text: "노력에서 구조로 바꾼다.",
        x: "center",
        y: 701,
        size: 99,
        weight: 720,
        delay: 0.64,
        color: blue,
      },
    ],
  },
  {
    from: 36.88,
    until: 41,
    lines: [
      { text: name, x: 967, y: 325, size: 166, weight: 760 },
      {
        text: job,
        x: 976,
        y: 528,
        size: 58,
        weight: 550,
        color: soft,
        delay: 0.21,
      },
      {
        text: "smlee.info",
        x: 977,
        y: 681,
        size: 48,
        weight: 670,
        color: blue,
        delay: 0.36,
      },
    ],
  },
]
