const initials = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"

export function normalize(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s_-]/g, "")
}

function initialText(text: string) {
  return text.replace(
    /[가-힣]/g,
    (c) => initials[Math.floor((c.charCodeAt(0) - 0xac00) / 588)]
  )
}

const synonyms = [
  ["달력", "캘린더", "calendar"],
  ["날짜", "date"],
  ["시간", "time"],
  ["입력창", "인풋", "input"],
  ["체크박스", "확인란", "checkbox"],
  ["단추", "버튼", "button"],
  ["토글", "스위치", "switch", "toggle"],
  ["대화상자", "모달", "dialog", "modal"],
  ["알림", "notification", "toast"],
  ["검색", "search"],
  ["색상", "컬러", "color"],
  ["그래프", "chart", "차트"],
  ["페이지네이션", "페이지이동", "pagination"],
  ["아바타", "avatar"],
  ["도움말", "툴팁", "tooltip"],
  ["진행률", "progress"],
  ["로그인", "login", "signin"],
  ["비밀번호", "암호", "password"],
  ["회원가입", "signup"],
  ["지불", "결제", "payment", "billing"],
  ["대시보드", "분석", "analytics"],
  ["설정", "settings"],
  ["즐겨찾기", "북마크", "bookmark"],
  ["대화", "채팅", "chat"],
  ["테이블", "table"],
]
const aliases = new Map(
  synonyms.flatMap((words) => words.map((word) => [word, words] as const))
)

// A single insertion, deletion, substitution or adjacent transposition.
// Only applied to titles and identifiers if there were no literal matches.
function near(a: string, b: string) {
  if (a.length < 3 || a.length > 48 || Math.abs(a.length - b.length) > 1)
    return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length)
    return (
      a.slice(i + Number(a.length > b.length)) ===
      b.slice(i + Number(b.length > a.length))
    )
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  )
}
type Candidate = { title: string; slug: string; name?: string }
type Example = Candidate & { keywords: string }

export function searchMatches<T extends Candidate>(
  items: readonly T[],
  query: string,
  more: (item: T) => readonly (string | undefined)[],
  examples?: (slug: string) => readonly Example[]
): { item: T; exampleName?: string; exampleSlug?: string }[] {
  if (!query) return items.map((item) => ({ item }))
  const terms = aliases.get(query) ?? [query]
  const consonants = /^[ㄱ-ㅎ]{2,}$/.test(query)
  const identifiers = (item: Candidate) => [item.title, item.name, item.slug]
  const literal = (field: string) =>
    terms.some((term) => field.includes(term)) ||
    (consonants && initialText(field).includes(query))
  const collect = (matches: (value: string) => boolean, fuzzy: boolean) => {
    const results: { item: T; exampleName?: string; exampleSlug?: string }[] =
      []
    const hit = (field: string | undefined) =>
      !!field && matches(normalize(field))
    for (const item of items) {
      const fields = identifiers(item)
      const children = examples?.(item.slug) ?? []
      const exact = children.filter((child) =>
        [child.slug, child.name, child.title].some(
          (value) => value && normalize(value) === query
        )
      )
      // A complete search alias belongs to the representative even if a
      // child has a longer title containing it (e.g. 슬라이더 / 셀 슬라이더).
      const alias =
        !fuzzy &&
        more(item).some((field) =>
          field?.split(/\s+/).some((word) => normalize(word) === query)
        )
      if (!exact.length && (fields.some(hit) || alias)) {
        results.push({ item })
        continue
      }
      const direct = children.filter((child) => identifiers(child).some(hit))
      const named = exact.length
        ? exact
        : direct.length
          ? direct
          : !fuzzy && !more(item).some(hit)
            ? children.filter((child) => hit(child.keywords))
            : []
      if (named.length) {
        results.push({
          item,
          exampleName: named.map((x) => x.name).join(", "),
          exampleSlug: named[0].slug,
        })
      } else if (!fuzzy && more(item).some(hit)) results.push({ item })
    }
    return results
  }
  const matches = collect(literal, false)
  if (matches.length || consonants || query.length < 3) return matches
  return collect((value) => near(query, value), true)
}

export function searchItems<T extends Candidate>(
  items: readonly T[],
  query: string,
  more: (item: T) => readonly (string | undefined)[],
  examples?: (slug: string) => readonly Example[]
): readonly T[] {
  if (!query) return items
  return searchMatches(items, query, more, examples).map(({ item }) => item)
}

export function highlightRange(label: string, query: string) {
  if (!query) return
  const letters = normalize(label)
  const text = /^[ㄱ-ㅎ]{2,}$/.test(query) ? initialText(letters) : letters
  const term = [query, ...(aliases.get(query) ?? [])].find((term) =>
    text.includes(term)
  )
  if (!term) return near(query, letters) ? [0, label.length] : undefined
  const start = text.indexOf(term)
  const offsets = Array.from(label.matchAll(/[^\s_-]/g), (m) => m.index)
  return [offsets[start], offsets[start + term.length - 1] + 1]
}
