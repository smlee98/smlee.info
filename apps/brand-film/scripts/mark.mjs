import { globSync, mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { bundle } from "@remotion/bundler"
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer"

const browserExecutable =
  process.env.CHROME_PATH ??
  globSync(
    (process.env.LOCALAPPDATA ?? "").replaceAll("\\", "/") +
      "/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell.exe"
  ).at(-1)
const chromiumOptions = { gl: process.env.FILM_GL ?? "angle" }
const puppeteerInstance = await openBrowser("chrome", {
  browserExecutable,
  chromiumOptions,
})
try {
  const serveUrl = await bundle({ entryPoint: resolve("src/mark.tsx") })
  const options = {
    serveUrl,
    puppeteerInstance,
    chromiumOptions,
    browserExecutable,
  }
  const comps = await getCompositions(serveUrl, options)
  mkdirSync("public", { recursive: true })
  mkdirSync("renders/v3", { recursive: true })
  for (const [id, output] of [
    ["LogoUpper", "public/upper.png"],
    ["LogoLower", "public/lower.png"],
    ["LogoWhole", "renders/v3/mark-whole.png"],
  ]) {
    const composition = comps.find((comp) => comp.id === id)
    if (!composition) throw new Error("Missing composition: " + id)
    await renderStill({
      ...options,
      composition,
      output,
      imageFormat: "png",
      frame: 0,
    })
    console.log(output)
  }
} finally {
  await puppeteerInstance.close({ silent: true })
}
