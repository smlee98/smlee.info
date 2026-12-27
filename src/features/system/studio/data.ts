import { analyticsPeriods, analyticsSummary } from "../blocks/analytics"
import { comparePeriods } from "../blocks/comparison"

export const metrics = { signups: "가입", visits: "방문" } as const
export type Indicator = keyof typeof metrics
export type Period = "week" | "recent"

// Each observation belongs to the same sample cohort as the weekly analytics block.
const prior = [
  [730, 28],
  [1020, 46],
  [840, 34],
  [980, 49],
  [920, 44],
  [1160, 54],
  [1090, 52],
].map(([visits, signups], i) => ({
  date: "2026-12-" + (10 + i),
  visits,
  signups,
}))

const days = analyticsPeriods[0].points.map((point) => ({
  date: point.date!,
  label: point.label,
  signups: point.signups,
  visits: point.visits,
  trials: point.trials,
}))
const population = [...prior, ...days]
export const defaultDay = days[days.length - 1].date
export const shortDate = (date: string) => date.slice(5).replace("-", ".")
export const dayName = (date: string) =>
  Number(date.slice(5, 7)) + "월 " + Number(date.slice(8)) + "일"

export function dailyTrend(period: Period, metric: Indicator) {
  const count = period === "week" ? 7 : 3
  const points = days.slice(-count)
  const prev = population.slice(-count * 2, -count)
  const range = (list: typeof prev) => ({
    from: new Date(list[0].date + "T12:00:00"),
    to: new Date(list[list.length - 1].date + "T12:00:00"),
  })
  const pairs = comparePeriods(
    Object.fromEntries(population.map((p) => [p.date, p[metric]])),
    range(points),
    range(prev)
  )
  const { total, peak, missing } = analyticsSummary(points, metric)
  const previous = pairs.every((row) => row.previous !== null)
    ? pairs.reduce((n, row) => n + (row.previous ?? 0), 0)
    : null
  return {
    points,
    previous,
    peak,
    total,
    missing,
    start: prev[0].date,
    end: prev[prev.length - 1].date,
    ratio: changeRatio(total, previous, missing),
    goal: period === "week" ? 400 : 180,
  }
}
export function changeRatio(
  total: number | null,
  previous: number | null,
  missing = 0
) {
  return total === null || missing || previous === null || previous <= 0
    ? null
    : (total - previous) / previous
}

export const owners = ["한유진", "김서아", "박하린", "미정"] as const
export const reviewId = "welcome"
export const reference = [
  {
    title: "가입 정책",
    location: "2.1 · 이메일 인증",
    before: "계정을 만들 때 이메일을 확인해요.",
    passage:
      "가입한 주소로 보낸 메일에서 ‘이메일 인증’을 선택하면 가입이 끝나요.",
    after: "팀원 초대는 가입을 마친 뒤에 할 수 있어요.",
  },
  {
    title: "고객 지원 안내",
    location: "3.2 · 인증 메일 재발송",
    before: "메일이 늦어지면 스팸함부터 확인해요.",
    passage:
      "인증 화면에서 ‘메일 다시 받기’를 누르면 같은 주소로 새 메일을 보내요.",
    after: "가장 최근에 받은 메일만 사용할 수 있어요.",
  },
]
export const original = [
  "회원가입을 완료하려면 이메일 인증 절차를 진행하시기 바랍니다.",
  "미수신 시 인증 메일 재발송이 가능합니다.",
]
export const firstDraft = [
  "가입한 주소로 보낸 메일에서 ‘이메일 인증’을 눌러 주세요.",
  "메일이 오지 않으면 인증 화면에서 ‘메일 다시 받기’를 눌러 주세요.",
]
export const prompts = [
  { label: "더 간결하게", prompt: "두 문장을 더 짧고 명확하게 정리해 줘." },
  {
    label: "처음 쓰는 분께",
    prompt: "처음 가입하는 분께 인증 순서를 자세히 설명해 줘.",
  },
]
export function compose(question: string) {
  return /자세|순서|처음/.test(question)
    ? [
        "가입할 때 쓴 주소로 메일을 보냈어요. 메일에서 ‘이메일 인증’을 누르면 가입이 끝나요.",
        "메일이 안 보이나요? 스팸함을 확인한 뒤 인증 화면에서 ‘메일 다시 받기’를 눌러 주세요.",
      ]
    : [
        "메일에서 ‘이메일 인증’을 눌러 가입을 마쳐 주세요.",
        "메일이 없다면 인증 화면에서 ‘메일 다시 받기’를 눌러 주세요.",
      ]
}
