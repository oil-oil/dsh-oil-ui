import { createHash } from 'node:crypto'
import { lstat, readdir, readFile, realpath, stat } from 'node:fs/promises'
import path from 'node:path'
import { publicSkillFiles } from '../public-skill-files.mjs'

export const excludedSkillNames = new Set(['.git', '.DS_Store', '__pycache__'])
const comparisonGuide = 'docs/comparisons/oil-ui-vs-frontend-design-impeccable-ui-ux-pro-max.md'
export const documentationOnlySkillPaths = new Set(['assets/readme', 'README.en.md', 'README.ja.md', '.github'])
export const skillExclusionRules = Object.freeze([
  { name: '.github', reason: 'Repository maintenance and CI configuration are not part of the Skill runtime.' },
  { name: '.git', reason: 'Repository metadata is not part of the Skill runtime.' },
  { name: '.DS_Store', reason: 'macOS Finder metadata is not part of the Skill runtime.' },
  { name: '__pycache__', reason: 'Python bytecode cache is not part of the Skill runtime.' },
  { name: '*.pyc', reason: 'Compiled Python bytecode is a regenerable cache.' },
  { name: 'assets/readme', reason: 'README showcase images are not runtime resources.' },
  { name: 'README.en.md', reason: 'Duplicate English README; README.md is retained.' },
  { name: comparisonGuide, reason: 'The README comparison guide is not used by Skill instructions.' },
  { name: 'README.ja.md', reason: 'Japanese repository introduction; it is not linked by Skill instructions or needed at runtime.' },
])

const proOnlyPattern = /^(references\/(direction-concept|direction-workspace|cards)\.md|assets\/cards(?:\/|$))/

export function inside(root, candidate) {
  return candidate === root || candidate.startsWith(`${root}${path.sep}`)
}

export function toPosix(relativePath) {
  return relativePath.split(path.sep).join('/')
}

export function isExcludedSkillPath(relativePath, name, isDirectory) {
  if (excludedSkillNames.has(name) || documentationOnlySkillPaths.has(toPosix(relativePath))) return true
  return !isDirectory && (toPosix(relativePath) === comparisonGuide || name.endsWith('.pyc'))
}

export function assertNoProResources(paths) {
  const blocked = paths.filter(filePath => proOnlyPattern.test(filePath))
  if (blocked.length) throw new Error(`Pro-only resources cannot be bundled: ${blocked.join(', ')}`)
}

export function assertPublicSkillFiles(paths, version, label = 'Skill tree') {
  const expected = [...publicSkillFiles(version)].sort()
  if (new Set(expected).size !== expected.length) {
    throw new Error('The reviewed public Skill file list contains duplicates.')
  }
  const actual = [...paths].sort()
  if (new Set(actual).size !== actual.length) throw new Error(`${label} contains duplicate paths.`)
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    const expectedSet = new Set(expected)
    const actualSet = new Set(actual)
    const missing = expected.filter(filePath => !actualSet.has(filePath))
    const unexpected = actual.filter(filePath => !expectedSet.has(filePath))
    throw new Error([
      `${label} differs from the reviewed ${expected.length}-file public distribution.`,
      missing.length ? `Missing: ${missing.join(', ')}` : '',
      unexpected.length ? `Unexpected: ${unexpected.join(', ')}` : '',
    ].filter(Boolean).join(' '))
  }
  return actual
}

export async function sha256(filePath) {
  return createHash('sha256').update(await readFile(filePath)).digest('hex')
}

export async function assertInstallRepoMatches(root, expectedRepo) {
  const base = await realpath(root)
  let checker
  try { checker = await realpath(path.join(base, 'scripts/check_update.py')) }
  catch (error) { if (error.code === 'ENOENT') return; throw error }
  if (!inside(base, checker)) throw new Error('The public update checker escapes the supplied Skill root.')
  const source = await readFile(checker, 'utf8')
  // Both public checker generations used a simple string assignment (CLI or INSTALL_REPO).
  const assignments = source.match(/^\s*(?:INSTALL_REPO|CLI)\s*=.*$/gm) ?? []
  for (const assignment of assignments) {
    const pin = assignment.match(/=\s*['"](github:oil-oil\/oil-cli#[0-9a-f]{40})['"]\s*(?:#.*)?$/)?.[1]
    if (pin !== expectedRepo) throw new Error('oil-cli pin differs from public scripts/check_update.py; synchronize the reviewed pin before release.')
  }
}

export async function verifySkillEntries(root, entries, version) {
  const expected = new Map(entries.map(entry => [entry.path, entry]))
  const expectedPaths = assertPublicSkillFiles([...expected.keys()], version)
  assertNoProResources(expectedPaths)
  const actualPaths = []

  async function visit(directory, relativeDirectory = '') {
    for (const row of await readdir(directory, { withFileTypes: true })) {
      const relativePath = relativeDirectory ? path.join(relativeDirectory, row.name) : row.name
      const normalized = toPosix(relativePath)
      const absolutePath = path.join(directory, row.name)
      const info = await lstat(absolutePath)
      if (info.isSymbolicLink()) throw new Error(`The Skill tree contains a symlink at ${normalized}.`)
      if (info.isDirectory()) {
        await visit(absolutePath, relativePath)
        continue
      }
      if (!info.isFile()) throw new Error(`The Skill tree contains a non-file entry at ${normalized}.`)
      actualPaths.push(normalized)
      const source = expected.get(normalized)
      if (!source) throw new Error(`Unexpected file in the Skill tree: ${normalized}.`)
      const targetInfo = await stat(absolutePath)
      if (targetInfo.size !== source.size) throw new Error(`Size mismatch for ${normalized}.`)
      const expectedMode = typeof source.mode === 'string' ? Number.parseInt(source.mode, 8) : source.mode
      if (process.platform !== 'win32' && (targetInfo.mode & 0o777) !== expectedMode) {
        throw new Error(`Mode mismatch for ${normalized}.`)
      }
      if (typeof source.sha256 !== 'string' || await sha256(absolutePath) !== source.sha256) {
        throw new Error(`SHA-256 mismatch for ${normalized}.`)
      }
    }
  }

  await visit(root)
  actualPaths.sort()
  if (JSON.stringify(actualPaths) !== JSON.stringify(expectedPaths)) {
    const actual = new Set(actualPaths)
    const missing = expectedPaths.filter(filePath => !actual.has(filePath))
    throw new Error(`The Skill tree is missing expected files: ${missing.join(', ')}`)
  }
  return actualPaths
}

export async function verifySkillSnapshot(root, manifest) {
  if (!manifest || manifest.name !== 'oil-ui' || !Array.isArray(manifest.files)) {
    throw new Error('Invalid oil-ui Skill manifest.')
  }
  if (manifest.distribution !== 'original' || 'transformVersion' in manifest) {
    throw new Error('Skill manifest must describe an unchanged original distribution. Run npm run sync:skill.')
  }
  const reviewedCount = publicSkillFiles(manifest.version).length
  if (manifest.fileCount !== manifest.files.length || manifest.fileCount !== reviewedCount) {
    throw new Error(`Manifest fileCount must equal the reviewed ${reviewedCount}-file distribution.`)
  }
  const files = await verifySkillEntries(root, manifest.files, manifest.version)
  return { fileCount: files.length, files }
}
