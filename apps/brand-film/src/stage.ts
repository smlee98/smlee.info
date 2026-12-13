import type { Ctx } from "./draw"
import { agentScene, signature, type Parts } from "./identity"
import { knowledge, pause } from "./knowledge"
import { automationScene, frontendScene, opening } from "./opening"
import { scenes } from "./timeline.json"

const shots = [
  opening,
  automationScene,
  frontendScene,
  knowledge,
  pause,
  agentScene,
]
export function paint(c: Ctx, t: number, assets: Parts) {
  c.save()
  const index = scenes.findIndex((s) => t < s.endSecExclusive)
  shots[index]?.(c, t)
  if (t >= scenes[5].beats[5].startSec) signature(c, t, assets)
  c.restore()
}
