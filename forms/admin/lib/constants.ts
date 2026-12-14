import type { FieldSetting } from '../../shared/constants'
import type { FieldEditorDraft } from './types'

interface TranslatableSpec {
  path: string
  label: string
  type: 'text' | 'textarea'
}

export const FORM_TRANSLATABLE: TranslatableSpec[] = [
  { path: 'title', label: 'admin.name', type: 'text' },
  { path: 'description', label: 'admin.description', type: 'textarea' },
  { path: 'success_text', label: 'mod.forms.success_text', type: 'textarea' },
  { path: 'submit_label', label: 'mod.forms.submit_label', type: 'text' },
  { path: 'closed_text', label: 'mod.forms.closed_text', type: 'text' },
]

export const FIELD_TRANSLATABLE: TranslatableSpec[] = [
  { path: 'label', label: 'mod.forms.field_label', type: 'text' },
  { path: 'hint', label: 'mod.forms.field_hint', type: 'text' },
  { path: 'placeholder', label: 'mod.forms.field_placeholder', type: 'text' },
  { path: 'options.*.label', label: 'mod.forms.option_label', type: 'text' },
]

export const FORM_TAB = {
  fields: 'fields',
  main: 'main',
  access: 'access',
  notify: 'notify',
  translations: 'translations',
} as const

export const FIELD_SECTION = {
  main: 'main',
  options: 'options',
  rules: 'rules',
  translation: 'translation',
} as const

export const PLACEHOLDERLESS_TYPES = ['checkbox', 'switch', 'rating', 'slider', 'file', 'date']

export const TEXT_SETTINGS: FieldSetting[] = ['pattern', 'accept']

export const NAV_ORDER_RANGE = { min: 0, max: 999, fallback: 100 }

export const ICON_PLACEHOLDER = 'bx bx-edit-alt'

export const SITE_FORM_PATH = '/mod/forms/'

export const MAX_PERMISSION_SUGGESTIONS = 20

export const INBOX_PAGE_SIZE = 25

export const FOCUSABLE_FIELD = 'input:not([disabled]), textarea:not([disabled]), [tabindex="0"]'

export const FORMS_ROUTE = {
  list: '/mod/forms',
  inbox: '/mod/forms/inbox',
} as const

export const FORMS_PERMISSION = {
  write: 'mod.forms.write',
  review: 'mod.forms.review',
} as const

export const blankFieldDraft = (): FieldEditorDraft => ({
  id: null,
  key: '',
  type: 'text',
  label: '',
  hint: '',
  placeholder: '',
  required: false,
  half: false,
  options: [],
  settings: {},
  visible_if: { field: null, op: 'filled', value: '' },
})
