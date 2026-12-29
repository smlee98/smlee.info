import { palette } from "@/config/studio"
import type catalog from "@/features/system/data/catalog.json"
import type { Block } from "@/features/system/data/showcase"

import type { Values } from "./options"

export type Item = Pick<
  (typeof catalog)[number],
  "name" | "slug" | "group" | "keywords"
> & { title?: string; frame?: string; block?: Block; kind?: string }

export type Edits = Record<string, Values>

export const swatches = Object.keys(palette)

export type PreviewProps = {
  item: Item
  detail?: boolean
  eager?: boolean
  values: Values
  change: (v: Values) => void
}
