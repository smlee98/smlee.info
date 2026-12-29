// MDX titles use spaces between words, preserving acronyms such as GitHub.
export function documentName(title: string) {
  return title.replaceAll(" ", "")
}
