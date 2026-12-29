import { resolve } from "node:path"
import ts from "typescript"

import type { PublicApi, Usage } from "../features/system/installation/usage"

const common = new Set([
  "className",
  "ref",
  "children",
  "onClick",
  "disabled",
  "type",
])
const formControls = new Set([
  "Input",
  "FloatingField",
  "Textarea",
  "InputGroupInput",
  "NumberField",
  "NativeSelect",
  "Checkbox",
  "Switch",
  "InputOTP",
  "DateField",
  "DatePicker",
  "TimeField",
  "Meter",
])
const formProps = new Set([
  "readOnly",
  "placeholder",
  "required",
  "value",
  "defaultValue",
  "checked",
  "defaultChecked",
  "onChange",
  "name",
  "min",
  "max",
  "step",
  "multiple",
  "size",
])

function defaults(node: ts.Declaration | undefined) {
  const result = new Map<string, string>()
  if (!node) return result
  const fn = ts.isVariableDeclaration(node) ? node.initializer : node
  if (
    !fn ||
    !(
      ts.isFunctionDeclaration(fn) ||
      ts.isArrowFunction(fn) ||
      ts.isFunctionExpression(fn)
    )
  )
    return result
  const param = fn.parameters[0]?.name
  if (!param || !ts.isObjectBindingPattern(param)) return result
  for (const { name, propertyName, initializer } of param.elements) {
    if (!initializer || !ts.isIdentifier(name)) continue
    if (
      ts.isStringLiteral(initializer) ||
      ts.isNumericLiteral(initializer) ||
      initializer.kind === ts.SyntaxKind.TrueKeyword ||
      initializer.kind === ts.SyntaxKind.FalseKeyword ||
      initializer.kind === ts.SyntaxKind.NullKeyword
    ) {
      result.set((propertyName ?? name).getText(), initializer.getText())
    }
  }
  return result
}

/** Resolve the named export, not an example's JSX attributes. Keep React's
 * inherited DOM/event surface out of the catalog and preserve the UI overloads. */
export function createPublicApi(
  modules: readonly string[],
  examples: readonly Usage[] = []
) {
  // Keep the same API on every page, including DOM props used by another example.
  const used = new Map<string, Set<string>>()
  for (const { name, path, props } of examples) {
    const key = path + "#" + name
    const fields = used.get(key) ?? new Set<string>()
    for (const field of props) {
      if (!/^(aria-|data-|key$)/.test(field)) fields.add(field)
    }
    used.set(key, fields)
  }
  const fileName = (path: string) => resolve("src", path.slice(2) + ".tsx")
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile)
  if (config.error) throw Error("Cannot read tsconfig.json")
  const { options } = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    process.cwd()
  )
  const program = ts.createProgram([...new Set(modules.map(fileName))], options)
  const checker = program.getTypeChecker()
  const cache = new Map<string, PublicApi>()
  return ({ name, path }: Usage): PublicApi => {
    const key = path + "#" + name
    const saved = cache.get(key)
    if (saved) return saved
    const source = program.getSourceFile(fileName(path))
    const moduleSymbol = source && checker.getSymbolAtLocation(source)
    const member =
      moduleSymbol &&
      checker.getExportsOfModule(moduleSymbol).find((s) => s.name === name)
    if (!member || !source) throw Error("Missing UI export: " + key)
    const symbol =
      member.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(member)
        : member
    const exported = checker.getTypeOfSymbolAtLocation(symbol, source)
    const signatures = exported.getCallSignatures()
    const params = signatures.flatMap((sig) => sig.parameters.slice(0, 1))
    const initial = defaults(symbol.valueDeclaration)
    const fields: PublicApi["fields"] = []
    const flags =
      ts.TypeFormatFlags.NoTruncation |
      ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope
    const props = params.flatMap((param) => {
      const type = checker.getTypeOfSymbolAtLocation(param, source)
      return type.isUnion() ? type.types : [type]
    })
    const byName = new Map<string, ts.Symbol[]>()
    for (const type of props) {
      for (const prop of type.getProperties()) {
        const label = prop.getName()
        const specific = prop.declarations?.some((d) => {
          const file = d.getSourceFile()
          return (
            !file.isDeclarationFile ||
            !/[/\\](?:@types[/\\]react|typescript[/\\]lib)[/\\]/.test(
              file.fileName
            )
          )
        })
        if (
          !specific &&
          !used.get(key)?.has(label) &&
          !common.has(label) &&
          !initial.has(label) &&
          !(formControls.has(name) && formProps.has(label))
        )
          continue
        const list = byName.get(label) ?? []
        list.push(prop)
        byName.set(label, list)
      }
    }
    for (const [label, list] of byName) {
      const optional = list.some((prop) => prop.flags & ts.SymbolFlags.Optional)
      const types = new Set(
        list.map((prop) => {
          const actual = checker.getTypeOfSymbolAtLocation(prop, source)
          const text = checker.typeToString(actual, source, flags)
          return optional ? text.replace(/ \| undefined$/, "") : text
        })
      )
      const type = [...types].join(" | ")
      if (type === "never") continue
      const value = initial.get(label)
      fields.push({
        name: label,
        type,
        optional,
        ...(value !== undefined && { defaultValue: value }),
        ...(list.length < props.length && { conditional: true }),
      })
    }
    // Lead with the inputs a caller must supply and leave generic DOM hooks last.
    const rank = (field: PublicApi["fields"][number]) =>
      !field.optional
        ? 0
        : field.defaultValue !== undefined
          ? 1
          : common.has(field.name)
            ? 3
            : 2
    fields.sort((a, b) => rank(a) - rank(b))
    const api = { name, path, fields }
    cache.set(key, api)
    return api
  }
}
