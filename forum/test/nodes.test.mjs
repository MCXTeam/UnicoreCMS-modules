import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(resolve(here, '../../../UnicoreCMS/workspaces/server/package.json'))
const ts = require('typescript')

function load(file, modules = {}) {
  const source = readFileSync(resolve(here, file), 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  const exports = {}
  runInNewContext(compiled, { exports, require: (name) => modules[name] })
  return exports
}

const constants = load('../shared/constants.ts')
const nodes = load('../admin/utils/nodes.ts', { '../../shared/constants': constants })

const node = (id, parent_id, title) => ({ id, parent_id, title, slug: title.toLowerCase() })
const tree = [node(1, null, 'A'), node(2, 1, 'A1'), node(3, 2, 'A1a'), node(4, 1, 'A2'), node(5, null, 'B'), node(6, 5, 'B1')]

describe('forum node tree', () => {
  it('flattens depth first with depth', () => {
    const rows = nodes.flattenForumNodes(tree)
    assert.deepEqual(Array.from(rows, (row) => [row.id, row.depth]), [[1, 0], [2, 1], [3, 2], [4, 1], [5, 0], [6, 1]])
  })

  it('offers every node as parent for a new node, with indent', () => {
    const options = nodes.forumParentOptions(nodes.flattenForumNodes(tree), null)
    assert.equal(options.length, 6)
    assert.equal(options[2].title, '— — A1a')
  })

  it('excludes the edited node and its descendants from parents', () => {
    const options = nodes.forumParentOptions(nodes.flattenForumNodes(tree), 2)
    assert.deepEqual(Array.from(options, (option) => option.id), [1, 4, 5, 6])
  })

  it('excludes only the last leaf when it closes the list', () => {
    const options = nodes.forumParentOptions(nodes.flattenForumNodes(tree), 6)
    assert.deepEqual(Array.from(options, (option) => option.id), [1, 2, 3, 4, 5])
  })
})

describe('forum node form', () => {
  it('trims fields and drops empty optional values', () => {
    const form = { ...nodes.blankForumNode(), slug: ' news ', title: ' News ', description: '  ', read_permission: ' ', parent_id: null, position: null }
    const payload = nodes.forumNodePayload(form)
    assert.equal(payload.slug, 'news')
    assert.equal(payload.title, 'News')
    assert.equal(payload.description, undefined)
    assert.equal(payload.read_permission, undefined)
    assert.equal(payload.parent_id, undefined)
    assert.equal(payload.position, constants.NODE_POSITION_DEFAULT)
  })

  it('restores a form from a stored node', () => {
    const form = nodes.forumNodeForm({ ...node(2, 1, 'A1'), description: null, position: 0, locked: 1, moderator_roles: null })
    assert.equal(form.description, '')
    assert.equal(form.position, 0)
    assert.equal(form.locked, true)
    assert.deepEqual(Array.from(form.moderator_roles), [])
  })

  it('accepts only lowercase latin slugs', () => {
    assert.ok(constants.NODE_SLUG_PATTERN.test('news-2'))
    assert.ok(!constants.NODE_SLUG_PATTERN.test('-news'))
    assert.ok(!constants.NODE_SLUG_PATTERN.test('News'))
  })
})
