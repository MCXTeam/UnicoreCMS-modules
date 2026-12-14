<template>
  <UPanel>
    <UFormGrid>
      <UCheck
        class="is-wide"
        v-model="form.auth_only"
        :label="t('mod.forms.auth_only')"
        :hint="t('mod.forms.auth_only_hint')"
      />
      <UField :label="t('mod.forms.permission')" :hint="t('mod.forms.permission_hint')" v-slot="{ id }">
        <AutoComplete v-model="form.permission" :inputId="id" :suggestions="suggestions" completeOnFocus @complete="searchPermission" />
      </UField>
      <UField :label="t('mod.forms.max_total')" :hint="t('mod.forms.max_total_hint')" v-slot="{ id }">
        <InputNumber v-model="form.max_total" :inputId="id" :min="0" />
      </UField>
      <UField :label="t('mod.forms.cooldown')" :hint="t('mod.forms.cooldown_hint')" :disabled="form.once" v-slot="{ id, disabled }">
        <InputNumber v-model="form.cooldown_hours" :inputId="id" :min="0" :disabled="disabled" />
      </UField>
      <UCheck class="forms-access__once" v-model="form.once" :label="t('mod.forms.once')" :hint="t('mod.forms.once_hint')" />
      <UField :label="t('mod.forms.open_from')" v-slot="{ id }">
        <DatePicker v-model="form.open_from" :inputId="id" showTime hourFormat="24" showButtonBar showIcon iconDisplay="input" />
      </UField>
      <UField :label="t('mod.forms.open_to')" v-slot="{ id }">
        <DatePicker v-model="form.open_to" :inputId="id" showTime hourFormat="24" showButtonBar showIcon iconDisplay="input" />
      </UField>
      <UField class="is-wide" :label="t('mod.forms.closed_text')" :hint="t('mod.forms.closed_text_hint')" v-slot="{ id }">
        <InputText v-model="form.closed_text" :id="id" autocomplete="off" />
      </UField>
    </UFormGrid>
  </UPanel>
</template>

<script setup lang="ts">
import type { AutoCompleteCompleteEvent } from 'primevue/autocomplete'
import { MAX_PERMISSION_SUGGESTIONS } from '../lib/constants'
import type { FormDetail } from '../lib/types'

const props = defineProps<{ permissions: string[] }>()
const form = defineModel<FormDetail>('form', { required: true })

const { t } = useI18n()
const suggestions = ref<string[]>([])

function searchPermission(event: AutoCompleteCompleteEvent) {
  const query = String(event.query || '').toLowerCase()
  suggestions.value = props.permissions.filter((item) => item.toLowerCase().includes(query)).slice(0, MAX_PERMISSION_SUGGESTIONS)
}
</script>

<style scoped>
.forms-access__once {
  align-self: start;
  min-height: 36px;
  margin-top: 24px;
}

@container (max-width: 420px) {
  .forms-access__once {
    margin-top: 0;
  }
}
</style>
