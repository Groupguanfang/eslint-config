import type { Rule } from 'eslint'
import fs from 'node:fs'
import path from 'node:path'

export const RULE_NAME = 'no-package-scripts'

export interface NoPackageScriptsOptions {
  allow?: string[]
}

const VITE_CONFIG_FILES = ['vite.config.ts']
const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
]

interface JsonNode {
  type: string
  loc?: {
    start: { line: number, column: number }
    end: { line: number, column: number }
  }
}

interface JsonLiteral extends JsonNode {
  type: 'JSONLiteral'
  value: unknown
}

interface JsonProperty extends JsonNode {
  type: 'JSONProperty'
  key: JsonNode
  value: JsonNode
}

interface JsonObjectExpression extends JsonNode {
  type: 'JSONObjectExpression'
  properties: JsonProperty[]
}

interface JsonProgram extends JsonNode {
  type: 'Program'
  body: Array<{
    type: string
    expression?: JsonObjectExpression
  }>
}

type PackageJson = Record<string, unknown>

function readJsonFile(filePath: string): PackageJson | undefined {
  try {
    const value: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
    return value as PackageJson
  }
  catch {
    return undefined
  }
}

function hasVitePlusDependency(packageJson: PackageJson): boolean {
  return DEPENDENCY_FIELDS.some((field) => {
    const dependencies = packageJson[field]
    return Boolean(dependencies && typeof dependencies === 'object' && 'vite-plus' in dependencies)
  })
}

function findUp(startDirectory: string, fileNames: readonly string[]): string | undefined {
  let directory = startDirectory
  while (true) {
    for (const fileName of fileNames) {
      const filePath = path.join(directory, fileName)
      if (fs.existsSync(filePath)) return filePath
    }

    const parent = path.dirname(directory)
    if (parent === directory) return undefined
    directory = parent
  }
}

function isVitePlusProject(packageJsonPath: string): boolean {
  const configPath = findUp(path.dirname(packageJsonPath), VITE_CONFIG_FILES)
  if (!configPath) return false

  if (hasVitePlusDependency(readJsonFile(packageJsonPath) ?? {})) return true

  let directory = path.dirname(configPath)
  while (true) {
    const packageJson = readJsonFile(path.join(directory, 'package.json'))
    if (packageJson && hasVitePlusDependency(packageJson)) return true
    if (fs.existsSync(path.join(directory, 'node_modules', 'vite-plus', 'package.json'))) return true

    const parent = path.dirname(directory)
    if (parent === directory) return false
    directory = parent
  }
}

function getScriptNames(scripts: JsonNode): string[] {
  if (scripts.type !== 'JSONObjectExpression') return []

  const names: string[] = []
  for (const property of (scripts as JsonObjectExpression).properties) {
    const key = property.key as JsonLiteral
    if (key.type === 'JSONLiteral') names.push(String(key.value))
  }

  return names
}

export default {
  name: RULE_NAME,
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow package.json scripts in Vite+ projects; move tasks to run.tasks in vite.config.ts.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: {
            type: 'array',
            items: { type: 'string' },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [
      {
        allow: ['prepare', 'postinstall'],
      },
    ],
    messages: {
      unexpectedScripts: 'package.json must not contain these "scripts" in a Vite+ project: {{scripts}}. Move them to run.tasks in vite.config.ts.',
      unexpectedEmptyScripts: 'package.json must not contain "scripts" in a Vite+ project. Remove the empty "scripts" field.',
    },
  },
  create(context: Rule.RuleContext) {
    if (path.basename(context.filename) !== 'package.json') return {}

    const filename = path.resolve(context.filename)
    if (!isVitePlusProject(filename)) return {}

    const allowedScripts = new Set(
      (context.options[0] as NoPackageScriptsOptions | undefined)?.allow ?? [],
    )

    return {
      Program(node) {
        const program = node as unknown as JsonProgram
        const expression = program.body[0]?.expression
        if (!expression || expression.type !== 'JSONObjectExpression') return

        const scripts = expression.properties.find((property) => {
          const key = property.key as JsonLiteral
          return key.type === 'JSONLiteral' && key.value === 'scripts'
        })
        if (!scripts?.key.loc) return

        const scriptNames = getScriptNames(scripts.value)
        const disallowedScripts = scriptNames.filter(name => !allowedScripts.has(name))
        if (disallowedScripts.length === 0) {
          if (scriptNames.length > 0) return

          context.report({
            loc: scripts.key.loc,
            messageId: 'unexpectedEmptyScripts',
          })
          return
        }

        context.report({
          loc: scripts.key.loc,
          messageId: 'unexpectedScripts',
          data: {
            scripts: disallowedScripts.join(', '),
          },
        })
      },
    }
  },
} satisfies Rule.RuleModule & { name: string }
