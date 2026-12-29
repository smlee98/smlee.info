import type { Ctx } from "../draw"
import { signature } from "../identity"
import { scenes } from "../timeline.json"
import { agentScene } from "./agent"
import type { Artwork } from "./art"
import { knowledge, pause } from "./knowledge"
import { automationScene, frontendScene, opening } from "./opening"

const shots = [
  opening,
  automationScene,
  frontendScene,
  knowledge,
  pause,
  agentScene,
]
export function paint(c: Ctx, t: number, assets: Artwork) {
  c.save()
  const index = scenes.findIndex((s) => t < s.endSecExclusive)
  shots[index]?.(c, t, assets)
  if (t >= scenes[5].beats[5].startSec) signature(c, t, assets)
  c.restore()
}
