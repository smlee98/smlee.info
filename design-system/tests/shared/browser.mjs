import { chromium } from "playwright-core"

const defaultBrowser =
  process.platform === "win32"
    ? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
    : undefined

export function launchBrowser(executablePath) {
  return chromium.launch({
    executablePath: executablePath || process.env.CHROME_PATH || defaultBrowser,
  })
}
