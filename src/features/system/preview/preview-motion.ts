// Gallery-only: never simulate an input or update the example's state.
const hints = new Set([
  "switch",
  "tabs",
  "number-roll",
  "carousel",
  "scroll-shadow",
  "holo-card",
])
const manual = new Set([
  "text-typing",
  "text-reveal",
  "streaming-text",
  "marquee",
  "check-result",
  "progress-bar",
  "spinner",
  "skeleton",
  "loader",
  "chat-loader",
  "text-shimmer",
  "audio-player",
  "voice-visualizer",
  "waveform",
])

export function previewMode(slug: string, playback: string) {
  if (playback === "static") return "static"
  if (playback === "while-active" || manual.has(slug)) return "manual"
  return hints.has(slug) ? "hint" : "interactive"
}

const candidate = '[data-preview-mode="hint"]'

export function observeHints(
  root: HTMLElement,
  seen: Set<string>,
  reduce: boolean
) {
  const candidates = root.querySelectorAll<HTMLElement>(candidate)
  if (!candidates.length) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const arrivals = new Set<HTMLElement>()
  let active: HTMLElement | undefined
  let timer: number | undefined
  const ready = new MutationObserver(schedule)

  function stop() {
    window.clearTimeout(timer)
    ready.disconnect()
    active?.removeAttribute("data-previewing")
    active = undefined
  }

  function enabled() {
    return !document.hidden && !reduced.matches && !reduce
  }

  function start() {
    if (
      !enabled() ||
      root.matches(":focus-within") ||
      document.querySelector('[aria-modal="true"], [data-preview-playing]')
    )
      return
    for (const card of arrivals) {
      const slug = card.dataset.demo
      if (!slug || seen.has(slug) || card.matches(":hover")) continue
      if (card.querySelector("[data-preview-loading]")) {
        ready.observe(card, { childList: true, subtree: true })
        continue
      }
      ready.disconnect()
      seen.add(slug)
      arrivals.clear()
      active = card
      card.setAttribute("data-previewing", "")
      timer = window.setTimeout(stop, 1100)
      return
    }
  }

  function schedule() {
    stop()
    if (arrivals.size && enabled()) timer = window.setTimeout(start, 420)
  }

  // One cue per arrival, not a queue that plays the entire viewport.
  const visibility = new IntersectionObserver(
    (batch) => {
      for (const entry of batch) {
        const card = entry.target as HTMLElement
        if (
          entry.intersectionRatio >= 0.7 &&
          card.dataset.demo &&
          !seen.has(card.dataset.demo)
        )
          arrivals.add(card)
        else arrivals.delete(card)
      }
      schedule()
    },
    { threshold: 0.7, rootMargin: "-120px 0px 0px" }
  )
  candidates.forEach((card) => visibility.observe(card))

  function takeOver(event: Event) {
    if (!(event.target instanceof Element)) return
    const card = event.target.closest<HTMLElement>(candidate)
    if (
      event.type === "pointerover" &&
      !card &&
      !event.target.closest('[data-slot="demo-controls"]')
    )
      return
    if (card?.dataset.demo && root.contains(card)) {
      seen.add(card.dataset.demo)
      arrivals.delete(card)
    }
    stop()
  }

  const events = new AbortController()
  const options = { signal: events.signal, capture: true }
  root.addEventListener("pointerover", takeOver, options)
  document.addEventListener("pointerdown", takeOver, options)
  document.addEventListener("focusin", takeOver, options)
  document.addEventListener("keydown", takeOver, options)
  document.addEventListener("scroll", schedule, { signal: events.signal })
  document.addEventListener("visibilitychange", schedule, options)
  reduced.addEventListener("change", schedule, options)
  return () => {
    stop()
    events.abort()
    visibility.disconnect()
  }
}
