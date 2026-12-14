<template>
  <UPanel flush>
    <UToolbar>
      <p class="forms-fields__hint u-muted">{{ t('mod.forms.fields_hint') }}</p>
      <template #end>
        <UCan :perm="FORMS_PERMISSION.write">
          <Button :label="t('mod.forms.field_add')" icon="pi pi-plus" @click="addField" />
        </UCan>
      </template>
    </UToolbar>
    <DataTable :value="fields" dataKey="uid" @rowReorder="reorder">
      <template #empty>
        <UEmpty icon="pi pi-list" :title="t('mod.forms.fields_empty')" :text="t('mod.forms.fields_empty_hint')" />
      </template>
      <Column v-if="canWrite" rowReorder headerStyle="width: 44px" />
      <Column :header="t('mod.forms.field_type')">
        <template #body="{ data }">
          <span class="forms-fields__type">
            <i :class="fieldType(data.type).icon" aria-hidden="true" />
            {{ t(fieldType(data.type).label) }}
          </span>
        </template>
      </Column>
      <Column :header="t('mod.forms.field_label')">
        <template #body="{ data }">
          <div class="forms-fields__label">
            <span class="forms-fields__name">{{ data.label }}</span>
            <span v-if="fieldType(data.type).input" class="u-mono u-muted forms-fields__key">{{ data.key }}</span>
          </div>
        </template>
      </Column>
      <Column :header="t('mod.forms.field_marks')">
        <template #body="{ data }">
          <div class="forms-fields__marks">
            <UPill v-if="data.required" tone="wait" :label="t('mod.forms.mark_required')" />
            <UPill v-if="data.half" tone="off" :label="t('mod.forms.mark_half')" />
            <UPill v-if="data.visible_if" tone="info" :label="t('mod.forms.mark_condition')" />
          </div>
        </template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
        </template>
      </Column>
    </DataTable>

    <ModFormsFieldDialog v-model:visible="dialogOpen" :field="editing" :fields="fields" @save="applyField" />
  </UPanel>
</template>

<script setup lang="ts">
import type { DataTableRowReorderEvent } from 'primevue/datatable'
import type { RowAction } from 'unicore-api/admin'
import { fieldType } from '../../shared/constants'
import { FORMS_PERMISSION } from '../lib/constants'
import type { FormFieldDraft, FormFieldResult } from '../lib/types'

const fields = defineModel<FormFieldDraft[]>('fields', { required: true })

const { t } = useI18n()
const { can } = usePermissions()

const editing = ref<FormFieldDraft | null>(null)
const dialogOpen = ref(false)
let draftCounter = 0

const canWrite = computed(() => can(FORMS_PERMISSION.write))

function openDialog(field: FormFieldDraft | null) {
  editing.value = field
  dialogOpen.value = true
}

const addField = () => openDialog(null)

const reorder = (event: DataTableRowReorderEvent) => {
  fields.value = event.value
}

const dropField = (field: FormFieldDraft) => {
  fields.value = fields.value.filter((item) => item.uid !== field.uid)
}

function applyField(result: FormFieldResult) {
  const index = editing.value ? fields.value.findIndex((item) => item.uid === editing.value?.uid) : -1
  if (index >= 0) fields.value = fields.value.map((item, position) => (position === index ? { ...result, uid: item.uid } : item))
  else fields.value = [...fields.value, { ...result, uid: `draft-${(draftCounter += 1)}` }]
  editing.value = null
}

const actionsFor = (field: FormFieldDraft): RowAction[] => [
  {
    key: 'edit',
    inline: true,
    label: t('admin.edit'),
    icon: 'pi pi-pencil',
    perm: FORMS_PERMISSION.write,
    command: () => openDialog(field),
  },
  {
    key: 'delete',
    label: t('admin.delete'),
    icon: 'pi pi-trash',
    danger: true,
    perm: FORMS_PERMISSION.write,
    command: () => dropField(field),
  },
]
</script>

<style scoped>
.forms-fields__hint {
  flex: 1 1 280px;
  min-width: 0;
  font-size: var(--u-t-sm);
}

.forms-fields__type {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.forms-fields__type i {
  color: var(--u-ink-3);
}

.forms-fields__label {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.forms-fields__name {
  font-weight: 600;
}

.forms-fields__key {
  font-size: var(--u-t-xs);
}

.forms-fields__marks {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
