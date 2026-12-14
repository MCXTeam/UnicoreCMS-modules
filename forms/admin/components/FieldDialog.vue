<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog
      v-model:visible="visible"
      v-model="section"
      :sections="sections"
      :header="t(draft.id ? 'mod.forms.field_edit' : 'mod.forms.field_add')"
      size="md"
      closable
    >
      <template #before>
        <LocaleEditorBar
          v-if="draft.id"
          v-model="translations.locale"
          :locales="translations.locales"
          :status="translations.status"
          :isDefault="translations.isDefault"
          @copy="translations.copyFromDefault()"
        />
      </template>

      <template #main>
        <UField :label="t('mod.forms.field_type')" required v-slot="{ id }">
          <Select v-model="draft.type" :inputId="id" :options="typeOptions" optionLabel="label" optionValue="type" @change="onType">
            <template #value="{ value }">
              <span v-if="value" class="field-dialog__type"
                ><i :class="fieldType(value).icon" aria-hidden="true" />{{ t(fieldType(value).label) }}</span
              >
            </template>
            <template #option="{ option }">
              <span class="field-dialog__type"><i :class="option.icon" aria-hidden="true" />{{ option.label }}</span>
            </template>
          </Select>
        </UField>
        <UFormField
          v-model="draft.label"
          name="label"
          :label="t(info.input ? 'mod.forms.field_label' : 'mod.forms.field_text')"
          rules="required"
          v-slot="{ id, value, update, blur }"
        >
          <Textarea
            v-if="draft.type === 'paragraph'"
            :id="id"
            :modelValue="value"
            rows="3"
            autoResize
            @update:modelValue="update"
            @blur="blur"
          />
          <InputText v-else :id="id" :modelValue="value" autocomplete="off" @update:modelValue="onLabel($event, update)" @blur="blur" />
        </UFormField>
        <UField
          v-if="info.input"
          :label="t('mod.forms.field_key')"
          :hint="t('mod.forms.field_key_hint')"
          :error="keyError"
          required
          v-slot="{ id, invalid }"
        >
          <InputText v-model="draft.key" :id="id" :invalid="invalid" autocomplete="off" @update:modelValue="keyTouched = true" />
        </UField>
        <UField :label="t('mod.forms.field_hint')" :hint="t('mod.forms.field_hint_hint')" v-slot="{ id }">
          <InputText v-model="draft.hint" :id="id" autocomplete="off" />
        </UField>
        <UField v-if="info.input && !PLACEHOLDERLESS_TYPES.includes(draft.type)" :label="t('mod.forms.field_placeholder')" v-slot="{ id }">
          <InputText v-model="draft.placeholder" :id="id" autocomplete="off" />
        </UField>
        <UCheck v-if="info.input" v-model="draft.required" :label="t('mod.forms.field_required')" />
        <UCheck v-model="draft.half" :label="t('mod.forms.field_half')" />
      </template>

      <template #options>
        <TransitionGroup name="u-list" tag="div" class="field-dialog__options">
          <div v-for="(option, index) in draft.options" :key="option.uid" class="field-dialog__option">
            <InputText
              v-model="option.label"
              :placeholder="t('mod.forms.option_label')"
              :aria-label="t('mod.forms.option_label')"
              autocomplete="off"
              @update:modelValue="syncOptionValue(option)"
            />
            <InputText
              v-model="option.value"
              :placeholder="t('mod.forms.option_value')"
              :aria-label="t('mod.forms.option_value')"
              autocomplete="off"
              @update:modelValue="option.valueEdited = true"
            />
            <Button
              icon="pi pi-trash"
              severity="secondary"
              text
              :aria-label="t('admin.delete')"
              v-tooltip.top="t('admin.delete')"
              @click="draft.options.splice(index, 1)"
            />
          </div>
        </TransitionGroup>
        <Transition name="u-fade">
          <UCallout v-if="!draft.options.length" tone="warn">{{ t('mod.forms.options_empty') }}</UCallout>
        </Transition>
        <div>
          <Button :label="t('mod.forms.option_add')" icon="pi pi-plus" severity="secondary" outlined @click="addOption" />
        </div>
      </template>

      <template #rules>
        <div v-if="info.settings.length" class="field-dialog__grid">
          <UField
            v-for="key in info.settings"
            :key="key"
            :label="t(`mod.forms.setting_${key}`)"
            :hint="t(`mod.forms.setting_${key}_hint`)"
            v-slot="{ id }"
          >
            <InputText v-if="TEXT_SETTINGS.includes(key)" :modelValue="textSetting(key)" :id="id" autocomplete="off" @update:modelValue="setSetting(key, $event ?? '')" />
            <InputNumber v-else :modelValue="numberSetting(key)" :inputId="id" :min="0" @update:modelValue="setSetting(key, $event ?? undefined)" />
          </UField>
        </div>
        <section class="field-dialog__condition">
          <header>
            <h4 class="field-dialog__heading">{{ t('mod.forms.condition') }}</h4>
            <p class="field-dialog__note u-muted">{{ t('mod.forms.condition_hint') }}</p>
          </header>
          <div class="field-dialog__grid is-triple">
            <UField :label="t('mod.forms.condition_field')" v-slot="{ id }">
              <Select
                v-model="draft.visible_if.field"
                :inputId="id"
                :options="sources"
                optionLabel="label"
                optionValue="key"
                :placeholder="t('mod.forms.condition_always')"
                showClear
              />
            </UField>
            <UField :label="t('mod.forms.condition_op')" :disabled="!draft.visible_if.field" v-slot="{ id, disabled }">
              <Select
                v-model="draft.visible_if.op"
                :inputId="id"
                :options="operatorOptions"
                optionLabel="label"
                optionValue="value"
                :disabled="disabled"
              />
            </UField>
            <UField :label="t('mod.forms.condition_value')" :disabled="!draft.visible_if.field || !needsValue" v-slot="{ id, disabled }">
              <InputText v-model="draft.visible_if.value" :id="id" :disabled="disabled" autocomplete="off" />
            </UField>
          </div>
        </section>
      </template>

      <template #translation>
        <ContentTranslationFields :translations="translations" />
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid || !valid" :label="t('common.save')" icon="pi pi-check" @click="apply" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { CONDITION_OPERATORS, FIELD_KEY_PATTERN, FIELD_TYPES, fieldType, toKey } from '../../shared/constants'
import type { FieldOption, FieldSetting, FieldSettings } from '../../shared/constants'
import { FIELD_SECTION, FIELD_TRANSLATABLE, PLACEHOLDERLESS_TYPES, TEXT_SETTINGS, blankFieldDraft } from '../lib/constants'
import type { FieldEditorDraft, FormFieldDraft, FormFieldResult } from '../lib/types'

interface OptionRow extends FieldOption {
  uid: number
  valueEdited: boolean
}

type EditorDraft = Omit<FieldEditorDraft, 'options'> & { options: OptionRow[] }

const props = defineProps<{ field: FormFieldDraft | null; fields: FormFieldDraft[] }>()
const emit = defineEmits<{ save: [field: FormFieldResult] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const translations = useContentTranslations('mod.forms.field', FIELD_TRANSLATABLE)
const { saving, run } = useSaveAction()
const defaultLocale = useDefaultLocale()

const draft = ref<EditorDraft>({ ...blankFieldDraft(), options: [] })

const textSetting = (key: FieldSetting) => String(draft.value.settings[key] ?? '')
const numberSetting = (key: FieldSetting) => {
  const value = draft.value.settings[key]
  return typeof value === 'number' ? value : null
}
const setSetting = (key: FieldSetting, value: string | number | undefined) => {
  draft.value.settings = { ...draft.value.settings, [key]: value } as FieldSettings
}
const section = ref<string>(FIELD_SECTION.main)
const keyTouched = ref(false)
let optionCounter = 0

const info = computed(() => fieldType(draft.value.type))
const typeOptions = computed(() => FIELD_TYPES.map((item) => ({ ...item, label: t(item.label) })))
const operatorOptions = computed(() => CONDITION_OPERATORS.map((item) => ({ ...item, label: t(item.label) })))

const sections = computed(() => {
  const original = translations.isDefault
  return [
    { key: FIELD_SECTION.main, label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !original },
    { key: FIELD_SECTION.options, label: 'mod.forms.tab_options', icon: 'pi pi-list', hidden: !original || !info.value.options },
    { key: FIELD_SECTION.rules, label: 'mod.forms.tab_rules', icon: 'pi pi-filter', hidden: !original || !info.value.input },
    { key: FIELD_SECTION.translation, label: 'admin.section_translation', icon: 'pi pi-language', hidden: original },
  ]
})

const sources = computed(() =>
  props.fields
    .filter((item) => item.key !== draft.value.key && fieldType(item.type).input)
    .map((item) => ({ key: item.key, label: item.label })),
)

const needsValue = computed(() => CONDITION_OPERATORS.find((item) => item.value === draft.value.visible_if.op)?.value_needed !== false)

const keyError = computed(() => {
  if (!info.value.input || !draft.value.key) return null
  if (!FIELD_KEY_PATTERN.test(draft.value.key)) return t('mod.forms.error_key')
  const twin = props.fields.find((item) => item.key === draft.value.key && item.uid !== props.field?.uid)
  return twin ? t('mod.forms.error_key_taken') : null
})

const valid = computed(() => {
  if (!draft.value.label || keyError.value) return false
  if (info.value.input && !draft.value.key) return false
  return !info.value.options || (draft.value.options.length > 0 && draft.value.options.every((option) => option.label && option.value))
})

const nextOptionUid = () => (optionCounter += 1)

const rowsOf = (options: FieldOption[] | null | undefined): OptionRow[] =>
  (options || []).map((option) => ({ ...option, uid: nextOptionUid(), valueEdited: Boolean(option.value) }))

watch(visible, async (open) => {
  if (!open) return
  const source = props.field
  draft.value = {
    ...blankFieldDraft(),
    ...source,
    hint: source?.hint ?? '',
    placeholder: source?.placeholder ?? '',
    options: rowsOf(source?.options),
    settings: { ...source?.settings },
    visible_if: { ...blankFieldDraft().visible_if, ...source?.visible_if },
  }
  keyTouched.value = Boolean(source?.key)
  section.value = FIELD_SECTION.main
  translations.locale = defaultLocale.value
  translations.attach(draft.value)
  await translations.load(draft.value.id || null)
})

function onType() {
  if (!info.value.options) draft.value.options = []
  else if (!draft.value.options.length) addOption()
  if (!info.value.input) draft.value.required = false
}

function onLabel(label: string | undefined, update: (value: string | undefined) => void) {
  update(label)
  if (!keyTouched.value) draft.value.key = toKey(label ?? '')
}

function syncOptionValue(option: OptionRow) {
  if (!option.valueEdited) option.value = toKey(option.label)
}

function addOption() {
  draft.value.options.push({ uid: nextOptionUid(), value: '', label: '', valueEdited: false })
}

const apply = () =>
  run(
    async () => {
      const current = draft.value
      if (current.id) await translations.save(current.id)
      emit('save', {
        ...current,
        hint: current.hint || null,
        placeholder: current.placeholder || null,
        options: info.value.options ? current.options.map(({ uid, valueEdited, ...option }) => option) : null,
        settings: Object.keys(current.settings).length ? current.settings : null,
        visible_if: current.visible_if.field ? { ...current.visible_if, field: current.visible_if.field } : null,
      })
      visible.value = false
    },
    { failure: 'admin.invalid_data' },
  )
</script>

<style scoped>
.field-dialog__type {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.field-dialog__options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-dialog__option {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: 8px;
}

.field-dialog__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field-dialog__grid.is-triple {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.field-dialog__condition {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid var(--u-line);
}

.field-dialog__heading {
  font-size: var(--u-t-md);
  font-weight: 600;
}

.field-dialog__note {
  margin-top: 2px;
  font-size: var(--u-t-sm);
}

@media (max-width: 640px) {
  .field-dialog__grid,
  .field-dialog__grid.is-triple {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
