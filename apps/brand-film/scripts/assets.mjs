import { copyFileSync, existsSync, mkdirSync } from "node:fs"
import sharp from "sharp"

mkdirSync("public", { recursive: true })
mkdirSync("renders", { recursive: true })
copyFileSync(
  "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  "public/pretendard.woff2"
)
const ui = sharp("../../public/images/projects/w-corp-genai-rag/01.webp")
for (const [name, left, top, width, height] of [
  ["input", 408, 441, 1100, 95],
  ["services", 430, 650, 1060, 187],
]) {
  await ui
    .clone()
    .extract({ left, top, width, height })
    .png()
    .toFile("public/" + name + ".png")
}
if (!existsSync("public/score.wav")) await import("./score.mjs")
