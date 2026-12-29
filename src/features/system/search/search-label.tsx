import { highlightRange } from "./search"

export function SearchLabel({ text, query }: { text: string; query: string }) {
  const range = highlightRange(text, query)
  if (!range) return text
  const [start, end] = range
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-(--ui-action)/15 text-inherit">
        {text.slice(start, end)}
      </mark>
      {text.slice(end)}
    </>
  )
}
