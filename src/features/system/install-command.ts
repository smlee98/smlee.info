const runners = {
  npm: "npx",
  yarn: "yarn dlx",
  pnpm: "pnpm dlx",
  bun: "bunx",
} as const
export type Manager = keyof typeof runners
export const managers = Object.keys(runners) as Manager[]

export function installCommand(command: string, manager: Manager) {
  return command.replace(/^npx /, runners[manager] + " ")
}
