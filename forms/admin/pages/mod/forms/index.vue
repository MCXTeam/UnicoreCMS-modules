<template>
  <div class="forms">
    <UPageHeader :title="t('mod.forms.title')" :count="loaded ? forms.length : undefined">
      <template #actions>
        <UCan :perm="FORMS_PERMISSION.write">
          <Button :label="t('mod.forms.create')" icon="pi pi-plus" @click="creating = true" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <DataTable :value="forms" :loading="loading" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-file-edit" :title="t('mod.forms.list_empty')" :text="t('mod.forms.list_empty_hint')" />
        </template>
        <Column :header="t('admin.name')">
          <template #body="{ data }">
            <NuxtLink :to="`${FORMS_ROUTE.list}/${data.id}`" class="forms__entity">
              <span class="forms__title">{{ data.title }}</span>
              <span class="forms__slug u-mono u-muted">{{ SITE_FORM_PATH }}{{ data.slug }}</span>
            </NuxtLink>
          </template>
        </Column>
        <Column :header="t('mod.forms.state')">
          <template #body="{ data }">
            <div class="forms__state">
              <UStatus :tone="data.enabled ? 'done' : 'off'" :label="t(data.enabled ? 'mod.forms.on' : 'mod.forms.off')" />
              <UPill v-if="data.in_nav" tone="info" :label="t('mod.forms.in_nav_short')" />
            </div>
          </template>
        </Column>
        <Column :header="t('mod.forms.submissions')">
          <template #body="{ data }">
            <NuxtLink :to="`${FORMS_ROUTE.inbox}?form=${data.id}`" class="forms__submissions">
              <span class="u-num">{{ data.total }}</span>
              <UPill v-if="data.fresh" tone="wait" class="u-num" :label="`+${data.fresh}`" />
            </NuxtLink>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ModFormsCreateDialog v-model:visible="creating" :presets="presets" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from 'unicore-api/admin'
import { FORMS_PERMISSION, FORMS_ROUTE, SITE_FORM_PATH } from '../../../lib/constants'
import type { FormListItem, FormPreset } from '../../../lib/types'

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const confirm = useConfirmAction()
const router = useRouter()

useHead({ title: computed(() => t('mod.forms.title')) })

const forms = ref<FormListItem[]>([])
const presets = ref<FormPreset[]>([])
const loading = ref(true)
const loaded = ref(false)
const creating = ref(false)

async function load() {
  loading.value = true
  try {
    const [list, available] = await Promise.all([$api.get('/mod/forms/manage'), $api.get('/mod/forms/manage/presets')])
    forms.value = list.data
    presets.value = available.data
    loaded.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    loading.value = false
  }
}

async function remove(form: FormListItem) {
  try {
    await $api.delete(`/mod/forms/manage/${form.id}`)
    notify.success(t('mod.forms.removed'))
    await load()
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  }
}

const actionsFor = (form: FormListItem): RowAction[] => [
  { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', command: () => router.push(`${FORMS_ROUTE.list}/${form.id}`) },
  {
    key: 'delete',
    label: t('admin.delete'),
    icon: 'pi pi-trash',
    danger: true,
    perm: FORMS_PERMISSION.write,
    command: () => confirm.remove({ message: t('mod.forms.remove_confirm', { name: form.title }), accept: () => remove(form) }),
  },
]

onMounted(load)
</script>

<style scoped>
.forms {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.forms__entity {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  color: var(--u-ink);
  text-decoration: none;
}

.forms__title {
  font-weight: 600;
  transition: color var(--u-dur) var(--u-ease);
}

.forms__entity:hover .forms__title {
  color: var(--u-accent-text);
}

.forms__slug {
  font-size: var(--u-t-xs);
}

.forms__state,
.forms__submissions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.forms__submissions {
  color: var(--u-ink);
  text-decoration: none;
}
</style>
