import refs from "./references.json"
import spec from "./specifications.json"

export type Specification = (typeof spec)[keyof typeof spec]
export function getSpec(id: string): Specification | undefined {
  return Object.hasOwn(spec, id) ? spec[id as keyof typeof spec] : undefined
}
export function related(id: string): string[] {
  return getSpec(id)?.related ?? refs[id as keyof typeof refs] ?? []
}
