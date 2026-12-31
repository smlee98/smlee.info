// Adapted from src/components/ui/list-box.tsx
export function filterItems(items: readonly string[], query: string) {
  const normalized = query.normalize("NFC").trim().toLocaleLowerCase()
  return items.filter((item) =>
    item.normalize("NFC").toLocaleLowerCase().includes(normalized)
  )
}

export function revealOption(list: HTMLElement, option: HTMLElement) {
  const box = list.getBoundingClientRect()
  const row = option.getBoundingClientRect()
  if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom + 4
  else if (row.top < box.top) list.scrollTop += row.top - box.top - 4
}
