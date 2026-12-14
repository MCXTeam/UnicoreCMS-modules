export const TEAM_GLOBAL_ROW = 'global'
export const TEAM_PERMISSION_WRITE = 'mod.team.write'
export const TEAM_CATEGORY_NAME_MAX_LENGTH = 120
export const TEAM_NOTE_MAX_LENGTH = 400

export interface TeamMember {
  uuid: string
  username: string
  label: string
  color: string | null
  note: { text: string | null } | null
}

export interface TeamCategory {
  id: number
  name: string
  position: number | null
}

export interface MemberCategoryLink {
  categoryId: number
  sortIndex: number | null
}

export interface MemberCategorySettings {
  global: boolean
  globalIndex: number | null
  categories: MemberCategoryLink[]
}

export interface MemberNoteForm {
  uuid: string | null
  text: string | null
  global: boolean
  categories: number[]
  indexes: Record<string, number | null | undefined>
}

export interface MemberIndexRow {
  id: string | number
  name: string
}

export function emptyMemberSettings(): MemberCategorySettings {
  return { global: false, globalIndex: null, categories: [] }
}

export function blankMemberNote(member: Pick<TeamMember, 'uuid' | 'note'> | null = null): MemberNoteForm {
  return { uuid: member?.uuid ?? null, text: member?.note?.text ?? null, global: false, categories: [], indexes: {} }
}

export function memberHasCategories(settings: MemberCategorySettings | undefined): boolean {
  return Boolean(settings?.global) || Boolean(settings?.categories?.length)
}

export function memberCategoryNames(
  settings: MemberCategorySettings | undefined,
  categories: TeamCategory[],
  globalLabel: string,
): string[] {
  const ids = (settings?.categories || []).map((link) => link.categoryId)
  const names = categories.filter((category) => ids.includes(category.id)).map((category) => category.name)

  return settings?.global ? [globalLabel, ...names] : names
}

export function memberNoteFrom(member: Pick<TeamMember, 'uuid' | 'note'>, settings: MemberCategorySettings): MemberNoteForm {
  const links = settings.categories || []

  return {
    ...blankMemberNote(member),
    global: Boolean(settings.global),
    categories: links.map((link) => link.categoryId),
    indexes: Object.fromEntries([
      ...(settings.global && settings.globalIndex !== null ? [[TEAM_GLOBAL_ROW, settings.globalIndex]] : []),
      ...links.filter((link) => link.sortIndex !== null).map((link) => [link.categoryId, link.sortIndex]),
    ]),
  }
}

export function memberIndexRows(note: MemberNoteForm, categories: TeamCategory[], globalLabel: string): MemberIndexRow[] {
  const rows: MemberIndexRow[] = note.global ? [{ id: TEAM_GLOBAL_ROW, name: globalLabel }] : []

  return rows.concat(
    categories.filter((category) => note.categories.includes(category.id)).map((category) => ({ id: category.id, name: category.name })),
  )
}

export function memberCategoriesPayload(note: MemberNoteForm) {
  const index = (id: string | number) => {
    const value = note.indexes[id]

    return value === null || value === undefined || (value as unknown) === '' ? undefined : Number(value)
  }

  return {
    global: note.global,
    globalIndex: note.global ? index(TEAM_GLOBAL_ROW) : undefined,
    categories: note.categories.map((categoryId) => ({ categoryId, sortIndex: index(categoryId) })),
  }
}

export function categoryPayload(name: string, position: number | null | undefined) {
  return { name: name.trim(), ...(position === null || position === undefined ? {} : { position }) }
}
