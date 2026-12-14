<template>
  <UPanel>
    <UFormGrid>
      <UFormField v-model="form.title" name="title" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
        <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
      </UFormField>
      <UField :label="t('mod.forms.slug')" :hint="t('mod.forms.slug_hint')" v-slot="{ id }">
        <InputGroup>
          <InputGroupAddon class="u-mono">{{ SITE_FORM_PATH }}</InputGroupAddon>
          <InputText v-model="form.slug" :id="id" autocomplete="off" />
        </InputGroup>
      </UField>
      <UField class="is-wide" :label="t('admin.description')" v-slot="{ id }">
        <Textarea v-model="form.description" :id="id" rows="3" autoResize />
      </UField>
      <UField :label="t('mod.forms.icon')" :hint="t('mod.forms.icon_hint')" v-slot="{ id }">
        <InputText v-model="form.icon" :id="id" :placeholder="ICON_PLACEHOLDER" autocomplete="off" />
      </UField>
      <UField :label="t('mod.forms.submit_label')" v-slot="{ id }">
        <InputText v-model="form.submit_label" :id="id" :placeholder="t('mod.forms.submit')" autocomplete="off" />
      </UField>
      <UField class="is-wide" :label="t('mod.forms.success_text')" :hint="t('mod.forms.success_text_hint')" v-slot="{ id }">
        <Textarea v-model="form.success_text" :id="id" rows="2" autoResize />
      </UField>
      <div class="is-wide forms-main__checks">
        <UCheck v-model="form.enabled" :label="t('mod.forms.enabled')" />
        <UCheck v-model="form.in_nav" :label="t('mod.forms.in_nav')" :hint="t('mod.forms.in_nav_hint')" />
      </div>
      <UField :label="t('mod.forms.nav_order')" v-slot="{ id }">
        <InputNumber v-model="form.nav_order" :inputId="id" :min="NAV_ORDER_RANGE.min" :max="NAV_ORDER_RANGE.max" />
      </UField>
    </UFormGrid>
  </UPanel>
</template>

<script setup lang="ts">
import { ICON_PLACEHOLDER, NAV_ORDER_RANGE, SITE_FORM_PATH } from '../lib/constants'
import type { FormDetail } from '../lib/types'

const form = defineModel<FormDetail>('form', { required: true })

const { t } = useI18n()
</script>

<style scoped>
.forms-main__checks {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
}
</style>
