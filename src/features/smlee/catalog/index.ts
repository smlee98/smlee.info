import rows from "./entries.json"
import samples from "./samples.json"

export const sections = {
  component: "컴포넌트",
  block: "블록",
  screen: "화면",
  foundation: "디자인 기준",
  check: "검증 시나리오",
  sample: "연결 예제",
} as const
export type Kind = keyof typeof sections
export type Entry = Omit<(typeof rows)[number], "kind" | "examples"> & {
  kind: Kind
  examples: string[]
}
export const entries = rows as Entry[]
export const lookup = new Map(entries.map((r) => [r.slug, r]))
export function getEntry(slug: string) {
  const entry = lookup.get(slug)
  if (!entry) throw new Error("등록되지 않은 항목 " + slug)
  return entry
}
export const components = entries.filter((r) => r.kind === "component")
export const blocks = entries.filter((r) => r.kind === "block")
export const screens = entries.filter((r) => r.kind === "screen")
export const topics = entries.filter((r) => r.kind === "foundation")
export const scenarios = entries.filter((r) => r.kind === "check")
export const templates = [
  "scenario-dashboard",
  "kanban",
  "scenario-assistant",
].map(getEntry)
export const normalize = (text: string) =>
  text
    .toLocaleLowerCase("ko-KR")
    .normalize("NFC")
    .replace(/[\s\-_./]/g, "")
export function sampleUrl(id: string) {
  const match = samples.find((row) => row.id === id || row.alias === id)
  return match
    ? getEntry(match.scenario).path + "#sample-" + match.id
    : "/components"
}
export const navigation = {
  component: "/components",
  block: "/components/blocks",
  screen: "/components/blocks",
  foundation: "/foundation",
  check: "/foundation",
  sample: "/components",
}
const aliases = new Map<string, string[]>()
for (const row of samples)
  aliases.set(row.slug, [
    ...(aliases.get(row.slug) ?? []),
    row.id,
    row.alias ?? "",
  ])
const words = new Map(
  entries.map((r) => [
    r.slug,
    normalize(
      [
        r.title,
        r.slug,
        r.keywords,
        r.summary,
        r.group,
        ...(aliases.get(r.slug) ?? []),
      ].join(" ")
    ),
  ])
)
export function results(list: Entry[], query: string, group: string) {
  const parts = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const isMatch = (slug: string) =>
    parts.every((q) => words.get(slug)?.includes(q))
  return list
    .filter((r) => !group || group === r.group)
    .flatMap((r) => {
      if (isMatch(r.slug)) return [r]
      const child = r.examples.find(isMatch)
      return child ? [getEntry(child)] : []
    })
}
