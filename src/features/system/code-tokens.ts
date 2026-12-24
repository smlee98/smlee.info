import { createHighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import tsx from "shiki/langs/tsx.mjs"
import dark from "shiki/themes/github-dark.mjs"
import light from "shiki/themes/github-light.mjs"

// This module is only requested as the code panel approaches the viewport.
const engine = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  langs: [tsx],
  themes: [light, dark],
})
export async function tokenize(code: string) {
  const highlighter = await engine
  return highlighter.codeToTokens(code, {
    lang: "tsx",
    themes: { light: "github-light", dark: "github-dark" },
  }).tokens
}
