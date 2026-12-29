// The App Router can reuse the canonical URL of an earlier visit to a static
// page. Remember only the cross-page query the visitor actually requested.
// Never persist it, and let traversal restore its own history entry.
let target: URL | null = null
type Listener = (started: boolean) => void
const listeners = new Set<Listener>()

export function subscribeToGalleryRequest(notify: Listener) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function requestFor(pathname: string) {
  return target?.pathname === pathname ? target : null
}

export function rememberGalleryRequest(next: URL | null) {
  // Even a non-gallery destination supersedes a queued search or caption.
  target = next
  for (const notify of listeners) notify(true)
}

export function consumeGalleryRequest(request: URL) {
  if (target !== request) return
  target = null
  for (const notify of listeners) notify(false)
}
