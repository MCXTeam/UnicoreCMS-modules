<template>
  <UPanel>
    <div class="forms-notify">
      <UField
        :label="t('mod.forms.notify_webhooks')"
        :hint="webhooks.length ? t('mod.forms.notify_webhooks_hint') : t('mod.forms.notify_empty')"
        v-slot="{ id }"
      >
        <MultiSelect
          v-model="form.notify_webhooks"
          :inputId="id"
          :options="webhookOptions"
          optionLabel="label"
          optionValue="id"
          :placeholder="t('mod.forms.notify_none')"
          display="chip"
        />
      </UField>
      <UCheck v-model="form.notify_author" :label="t('mod.forms.notify_author')" :hint="t('mod.forms.notify_author_hint')" />
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import type { FormDetail, WebhookOption } from '../lib/types'

const props = defineProps<{ webhooks: WebhookOption[] }>()
const form = defineModel<FormDetail>('form', { required: true })

const { t } = useI18n()

const webhookOptions = computed(() =>
  props.webhooks.map((webhook) => ({ id: webhook.id, label: `${webhook.name} · ${t(`admin.webhook_request_${webhook.channel}`)}` })),
)
</script>

<style scoped>
.forms-notify {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 560px;
}
</style>
