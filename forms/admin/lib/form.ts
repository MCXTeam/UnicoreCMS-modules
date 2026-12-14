import { toSlug } from '../../shared/constants'
import { NAV_ORDER_RANGE } from './constants'
import type { FormDetail, FormFieldDraft } from './types'

type ServerForm = Omit<FormDetail, 'open_from' | 'open_to' | 'fields'> & {
  open_from: string | null
  open_to: string | null
  fields?: Omit<FormFieldDraft, 'uid'>[]
}

const toDate = (value: string | null) => (value ? new Date(value) : null)

const savedFieldUid = (id: number | null) => `saved-${id}`

export const hydrateForm = (server: ServerForm): FormDetail => ({
  ...server,
  open_from: toDate(server.open_from),
  open_to: toDate(server.open_to),
  notify_webhooks: server.notify_webhooks || [],
  fields: (server.fields || []).map((field) => ({ ...field, uid: savedFieldUid(field.id) })),
})

export const formPayload = (form: FormDetail) => ({
  title: form.title,
  slug: toSlug(form.slug),
  description: form.description || undefined,
  icon: form.icon || undefined,
  enabled: form.enabled,
  in_nav: form.in_nav,
  nav_order: form.nav_order || NAV_ORDER_RANGE.fallback,
  auth_only: form.auth_only,
  permission: form.permission || undefined,
  once: form.once,
  cooldown_hours: form.cooldown_hours || 0,
  max_total: form.max_total || 0,
  open_from: form.open_from || undefined,
  open_to: form.open_to || undefined,
  closed_text: form.closed_text || undefined,
  success_text: form.success_text || undefined,
  submit_label: form.submit_label || undefined,
  notify_webhooks: form.notify_webhooks,
  notify_author: form.notify_author,
  fields: form.fields.map(({ uid, form: relation, ...field }) => ({ ...field, id: field.id || undefined })),
})
