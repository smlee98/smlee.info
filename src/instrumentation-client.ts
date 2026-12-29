import { rememberGalleryRequest } from "@/features/system/navigation/gallery-request"

export function onRouterTransitionStart(
  href: string,
  type: "push" | "replace" | "traverse"
) {
  const next = new URL(href, location.href)
  rememberGalleryRequest(
    type !== "traverse" &&
      next.origin === location.origin &&
      next.pathname !== location.pathname &&
      /^\/components(?:\/|$)/.test(next.pathname)
      ? next
      : null
  )
}
