import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync } from "node:fs"

mkdirSync("public", { recursive: true })
mkdirSync("renders/v3", { recursive: true })
copyFileSync(
  "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  "public/pretendard.woff2"
)
if (
  !["upper", "lower"].every((name) => existsSync("public/" + name + ".png"))
) {
  execFileSync(process.execPath, ["scripts/mark.mjs"], { stdio: "inherit" })
}
