import { useEffect, type RefObject } from "react"

export function useSearchShortcuts(
  gallery: RefObject<HTMLDivElement | null>,
  onList: boolean,
  query: string
) {
  useEffect(() => {
    if (!onList) return
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented ||
        !(event.target instanceof HTMLElement)
      )
        return
      const root = gallery.current
      if (!root) return
      const field = root.querySelector<HTMLInputElement>(
        "[data-gallery-search]"
      )
      if (!field) return
      if (
        query &&
        (event.target === field || event.target.matches(".showcase-caption")) &&
        ["ArrowDown", "ArrowUp", "Escape", "Enter"].includes(event.key) &&
        !event.shiftKey &&
        root.contains(event.target)
      ) {
        const links = Array.from(
          root.querySelectorAll<HTMLAnchorElement>("a.showcase-caption")
        )
        const inField = event.target === field
        if (
          !links.length ||
          (inField && event.key === "Escape") ||
          (!inField && event.key === "Enter")
        )
          return
        event.preventDefault()
        if (event.key === "Enter") {
          links[0].click()
          return
        }
        const step = event.key === "ArrowDown" ? 1 : -1
        const index = inField
          ? step > 0
            ? 0
            : links.length - 1
          : links.indexOf(event.target as HTMLAnchorElement) + step
        const link = event.key === "Escape" ? undefined : links[index]
        if (!link) {
          root.scrollIntoView({ block: "start", behavior: "instant" })
          field.focus({ preventScroll: true })
        } else {
          link.focus({ preventScroll: true })
          link.scrollIntoView({ block: "nearest", behavior: "instant" })
        }
        return
      }
      if (
        event.key !== "/" ||
        event.target.closest(
          "input,textarea,select,[contenteditable],[role=textbox],[role=dialog],[role=combobox],[data-ui-demo]"
        ) ||
        document.querySelector("[aria-modal=true]")
      )
        return
      event.preventDefault()
      event.stopPropagation()
      field.focus({ preventScroll: true })
      field.select()
      if (
        field.getBoundingClientRect().top <
        (gallery.current
          ?.querySelector("[data-showcase-nav]")
          ?.getBoundingClientRect().top ?? 0)
      )
        gallery.current?.scrollIntoView({ block: "start", behavior: "instant" })
    }
    window.addEventListener("keydown", shortcut, true)
    return () => window.removeEventListener("keydown", shortcut, true)
  }, [gallery, onList, query])
}
