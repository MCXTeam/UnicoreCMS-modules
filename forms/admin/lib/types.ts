import type { AnswerValue, FieldCondition, FieldOption, FieldSettings } from '../../shared/constants'

export interface FormPreset {
  id: string | null
  name: string
  summary: string
  slug: string
  title: string
  admin_icon: string
}

export interface FormListItem {
  id: number
  title: string
  slug: string
  enabled: boolean
  in_nav: boolean
  total: number
  fresh: number
}

export interface FormFieldDraft {
  id: number | null
  uid: string
  key: string
  type: string
  label: string
  hint: string | null
  placeholder: string | null
  required: boolean
  half: boolean
  options: FieldOption[] | null
  settings: FieldSettings | null
  visible_if: FieldCondition | null
  position?: number
  form?: unknown
}

export type FormFieldResult = Omit<FormFieldDraft, 'uid' | 'position' | 'form'>

export interface FieldEditorDraft {
  id: number | null
  key: string
  type: string
  label: string
  hint: string
  placeholder: string
  required: boolean
  half: boolean
  options: FieldOption[]
  settings: FieldSettings
  visible_if: { field: string | null; op: string; value: string }
}

export interface FormDetail {
  id: number
  title: string
  slug: string
  description: string | null
  icon: string | null
  enabled: boolean
  in_nav: boolean
  nav_order: number
  auth_only: boolean
  permission: string | null
  once: boolean
  cooldown_hours: number
  max_total: number
  open_from: Date | null
  open_to: Date | null
  closed_text: string | null
  success_text: string | null
  submit_label: string | null
  notify_webhooks: string[]
  notify_author: boolean
  fields: FormFieldDraft[]
}

export interface WebhookOption {
  id: string
  name: string
  channel: string
}

export interface SubmissionAnswer {
  key: string
  label: string
  type: string
  value: AnswerValue
}

export interface SubmissionRow {
  id: number
  created_at: string
  status: string
  comment: string | null
  username: string | null
  email: string | null
  user_uuid: string | null
  form: { id: number; title: string } | null
  answers: SubmissionAnswer[]
}

export interface SubmissionPage {
  items: SubmissionRow[]
  total: number
}
