<template>
  <UPanel flush :title="t('mod.team.categories')" :subtitle="t('mod.team.categories_hint')">
    <UCan :perm="TEAM_PERMISSION_WRITE">
      <UToolbar>
        <form class="categories-panel__add" @submit.prevent="add">
          <InputText
            v-model="draft.name"
            class="categories-panel__name"
            :placeholder="t('mod.team.category_name')"
            :aria-label="t('mod.team.category_name')"
            :maxlength="TEAM_CATEGORY_NAME_MAX_LENGTH"
          />
          <InputNumber
            v-model="draft.position"
            class="categories-panel__position"
            :placeholder="t('mod.team.category_position')"
            :ariaLabel="t('mod.team.category_position')"
            :min="0"
            :useGrouping="false"
          />
          <Button
            type="submit"
            :label="t('mod.team.category_add')"
            icon="pi pi-plus"
            :loading="adding"
            :disabled="!draft.name.trim()"
          />
        </form>
      </UToolbar>
    </UCan>
    <DataTable :value="rows" :loading="loading" dataKey="id">
      <template #empty>
        <UEmpty icon="pi pi-tags" :title="t('mod.team.categories_empty')" />
      </template>
      <Column :header="t('mod.team.category_position')" headerStyle="width: 160px">
        <template #body="{ data }">
          <InputNumber
            :modelValue="data.position"
            class="categories-panel__position"
            :ariaLabel="t('mod.team.category_position')"
            :min="0"
            :useGrouping="false"
            :disabled="!canWrite"
            @update:modelValue="(value) => (data.position = value)"
            @blur="commitAfterInput(data)"
          />
        </template>
      </Column>
      <Column :header="t('mod.team.category_name')">
        <template #body="{ data }">
          <InputText
            :modelValue="data.name"
            class="categories-panel__name"
            :aria-label="t('mod.team.category_name')"
            :maxlength="TEAM_CATEGORY_NAME_MAX_LENGTH"
            :disabled="!canWrite"
            @update:modelValue="(value) => (data.name = value)"
            @change="commit(data)"
          />
        </template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
        </template>
      </Column>
    </DataTable>
    <template #footer>
      <p class="categories-panel__note u-muted">{{ t('mod.team.categories_display_hint') }}</p>
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from 'unicore-api/admin'
import { TEAM_CATEGORY_NAME_MAX_LENGTH, TEAM_PERMISSION_WRITE, categoryPayload, type TeamCategory } from '../utils/roster'

const props = defineProps<{ categories: TeamCategory[]; loading: boolean }>()
const emit = defineEmits<{ changed: []; removed: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const confirm = useConfirmAction()
const { can } = usePermissions()
const { saving: adding, run } = useSaveAction()

const canWrite = computed(() => can(TEAM_PERMISSION_WRITE))
const draft = reactive<{ name: string; position: number | null }>({ name: '', position: null })
const rows = ref<TeamCategory[]>([])

watch(
  () => props.categories,
  (categories) => (rows.value = categories.map((category) => ({ ...category }))),
  { immediate: true },
)

function actionsFor(category: TeamCategory): RowAction[] {
  return [
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: TEAM_PERMISSION_WRITE,
      command: () => confirm.remove({ accept: () => remove(category) }),
    },
  ]
}

async function add() {
  const name = draft.name.trim()
  if (!name) return

  const done = await run(() => $api.post('/mod/team/categories', categoryPayload(name, draft.position)), { failure: 'admin.invalid_data' })

  if (!done) return

  draft.name = ''
  draft.position = null
  emit('changed')
}

async function commit(category: TeamCategory) {
  const source = props.categories.find((item) => item.id === category.id)
  const name = String(category.name || '').trim()

  if (!source || !name || (name === source.name && category.position === source.position)) {
    if (source && !name) category.name = source.name
    return
  }

  try {
    await $api.patch(`/mod/team/categories/${category.id}`, categoryPayload(name, category.position))
    emit('changed')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  }
}

function commitAfterInput(category: TeamCategory) {
  nextTick(() => commit(category))
}

async function remove(category: TeamCategory) {
  try {
    await $api.delete(`/mod/team/categories/${category.id}`)
    emit('removed')
  } catch (error) {
    notify.error(error)
  }
}
</script>

<style scoped>
.categories-panel__add {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.categories-panel__name {
  width: 240px;
  max-width: 100%;
}

.categories-panel__position {
  width: 144px;
}

.categories-panel__note {
  margin: 0;
  font-size: var(--u-t-sm);
}
</style>
