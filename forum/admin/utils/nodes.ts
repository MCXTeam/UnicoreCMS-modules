import { NODE_POSITION_DEFAULT } from '../../shared/constants'

export interface ForumNode {
  id: number
  parent_id: number | null
  slug: string
  title: string
  description: string | null
  icon: string | null
  position: number | null
  locked: boolean
  hidden: boolean
  read_permission: string | null
  write_permission: string | null
  moderator_roles: string[] | null
  topics_count: number
  posts_count: number
}

export interface ForumNodeRow extends ForumNode {
  depth: number
}

export interface ForumNodeForm {
  slug: string
  title: string
  description: string
  icon: string
  parent_id: number | null
  position: number | null
  locked: boolean
  hidden: boolean
  read_permission: string
  write_permission: string
  moderator_roles: string[]
}

export interface ForumRoleOption {
  id: string
  name: string
}

export interface ForumParentOption {
  id: number
  title: string
}

const PARENT_INDENT = '— '

export function flattenForumNodes(nodes: ForumNode[]): ForumNodeRow[] {
  const walk = (parent: number | null, depth: number): ForumNodeRow[] =>
    nodes
      .filter((node) => (node.parent_id || null) === parent)
      .flatMap((node) => [{ ...node, depth }, ...walk(node.id, depth + 1)])

  return walk(null, 0)
}

export function forumParentOptions(rows: ForumNodeRow[], editingId: number | null): ForumParentOption[] {
  const editingIndex = rows.findIndex((row) => row.id === editingId)
  let subtreeEnd = editingIndex + 1

  while (editingIndex >= 0 && subtreeEnd < rows.length && rows[subtreeEnd].depth > rows[editingIndex].depth) subtreeEnd++

  return rows
    .filter((_row, index) => editingIndex < 0 || index < editingIndex || index >= subtreeEnd)
    .map((row) => ({ id: row.id, title: `${PARENT_INDENT.repeat(row.depth)}${row.title}` }))
}

export function blankForumNode(): ForumNodeForm {
  return {
    slug: '',
    title: '',
    description: '',
    icon: '',
    parent_id: null,
    position: NODE_POSITION_DEFAULT,
    locked: false,
    hidden: false,
    read_permission: '',
    write_permission: '',
    moderator_roles: [],
  }
}

export function forumNodeForm(node: ForumNode): ForumNodeForm {
  return {
    slug: node.slug,
    title: node.title,
    description: node.description || '',
    icon: node.icon || '',
    parent_id: node.parent_id || null,
    position: node.position ?? NODE_POSITION_DEFAULT,
    locked: Boolean(node.locked),
    hidden: Boolean(node.hidden),
    read_permission: node.read_permission || '',
    write_permission: node.write_permission || '',
    moderator_roles: node.moderator_roles || [],
  }
}

export function forumNodePayload(form: ForumNodeForm) {
  return {
    slug: form.slug.trim(),
    title: form.title.trim(),
    description: form.description?.trim() || undefined,
    icon: form.icon?.trim() || undefined,
    parent_id: form.parent_id || undefined,
    position: form.position ?? NODE_POSITION_DEFAULT,
    locked: form.locked,
    hidden: form.hidden,
    read_permission: form.read_permission?.trim() || undefined,
    write_permission: form.write_permission?.trim() || undefined,
    moderator_roles: form.moderator_roles || [],
  }
}
