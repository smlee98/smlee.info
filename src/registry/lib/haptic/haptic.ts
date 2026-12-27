/**
 * Trigger haptic feedback on mobile devices.
 * Uses Vibration API on Android/modern browsers, and iOS checkbox trick on iOS.
 *
 * @param pattern - Vibration duration (ms) or pattern.
 * Custom patterns only work on Android devices. iOS uses fixed feedback.
 * See [Vibration API](https://developer.mozilla.org/docs/Web/API/Vibration_API)
 *
 * @returns Whether a feedback request was accepted, not whether the device vibrated.
 * @example
 * import { haptic } from "@/lib/haptic"
 *
 * <Button onClick={() => haptic()}>Haptic</Button>
 */
export function haptic(pattern: number | number[] = 50) {
  try {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: coarse)").matches
    )
      return false

    if (typeof navigator.vibrate === "function") {
      return navigator.vibrate(pattern)
    }

    // iOS haptic trick via checkbox switch element
    const label = document.createElement("label")
    label.ariaHidden = "true"
    label.style.display = "none"

    const input = document.createElement("input")
    if (!("switch" in input)) return false
    input.type = "checkbox"
    input.setAttribute("switch", "")
    label.appendChild(input)

    try {
      document.body.appendChild(label)
      label.click()
      return true
    } finally {
      label.remove()
    }
  } catch {
    return false
  }
}
