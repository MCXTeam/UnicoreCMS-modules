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

const source = readFileSync(resolve(here, '../admin/utils/roster.ts'), 'utf8')
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
const roster = {}
runInNewContext(compiled, { exports: roster })

const categories = [
  { id: 1, name: 'Moderation', position: 0 },
  { id: 2, name: 'Dev', position: 1 },
  { id: 3, name: 'Unused', position: 2 },
]
const member = { uuid: 'u1', note: { text: 'Hi' } }

describe('member categories', () => {
  it('lists global label first, then categories in table order', () => {
    const settings = { global: true, globalIndex: null, categories: [{ categoryId: 2, sortIndex: null }, { categoryId: 1, sortIndex: null }] }
    assert.deepEqual(Array.from(roster.memberCategoryNames(settings, categories, 'Everywhere')), ['Everywhere', 'Moderation', 'Dev'])
  })

  it('treats missing settings as no categories', () => {
    assert.equal(roster.memberHasCategories(undefined), false)
    assert.equal(roster.memberHasCategories(roster.emptyMemberSettings()), false)
    assert.equal(roster.memberHasCategories({ global: true, globalIndex: null, categories: [] }), true)
    assert.deepEqual(Array.from(roster.memberCategoryNames(undefined, categories, 'x')), [])
  })
})

describe('member note form', () => {
  const settings = { global: true, globalIndex: 4, categories: [{ categoryId: 1, sortIndex: 0 }, { categoryId: 2, sortIndex: null }] }

  it('restores indexes only where they are set', () => {
    const note = roster.memberNoteFrom(member, settings)
    assert.equal(note.text, 'Hi')
    assert.deepEqual(Array.from(note.categories), [1, 2])
    assert.deepEqual({ ...note.indexes }, { global: 4, 1: 0 })
  })

  it('builds index rows for global and selected categories', () => {
    const note = roster.memberNoteFrom(member, settings)
    assert.deepEqual(Array.from(roster.memberIndexRows(note, categories, 'Everywhere'), (row) => row.id), ['global', 1, 2])
    note.global = false
    assert.deepEqual(Array.from(roster.memberIndexRows(note, categories, 'Everywhere'), (row) => row.id), [1, 2])
  })

  it('sends empty indexes as undefined and the global index only when global', () => {
    const note = roster.memberNoteFrom(member, settings)
    note.indexes[2] = ''
    note.indexes[1] = 0
    let payload = roster.memberCategoriesPayload(note)
    assert.equal(payload.globalIndex, 4)
    assert.deepEqual(Array.from(payload.categories, (item) => [item.categoryId, item.sortIndex]), [[1, 0], [2, undefined]])
    note.global = false
    payload = roster.memberCategoriesPayload(note)
    assert.equal(payload.global, false)
    assert.equal(payload.globalIndex, undefined)
  })
})

describe('category payload', () => {
  it('trims the name and omits an empty position', () => {
    assert.deepEqual({ ...roster.categoryPayload(' Dev ', null) }, { name: 'Dev' })
    assert.deepEqual({ ...roster.categoryPayload('Dev', 0) }, { name: 'Dev', position: 0 })
  })
})
