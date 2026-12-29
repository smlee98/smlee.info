import "server-only"

import registry from "../../../../registry.json"
import { indexBlockUsage } from "./block-usage"

// Derive the reverse index once on the server, never send registry sources to clients.
const related = indexBlockUsage(registry.items)

export function getRelatedBlocks() {
  return related
}
