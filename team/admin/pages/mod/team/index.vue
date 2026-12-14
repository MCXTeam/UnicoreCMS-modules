<template>
  <div class="team">
    <UPageHeader :title="t('mod.team.page_title')" :count="loaded ? members.length : undefined">
      <template #actions>
        <Button :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" outlined :loading="loading" @click="load()" />
      </template>
    </UPageHeader>

    <UCallout tone="info">{{ t('mod.team.source_hint') }}</UCallout>

    <UPanel flush>
      <DataTable :value="members" :loading="loading" dataKey="uuid">
        <template #empty>
          <UEmpty icon="pi pi-users" :title="t('mod.team.empty')" :text="t('mod.team.empty_hint')" />
        </template>
        <Column :header="t('mod.team.member_username')">
          <template #body="{ data }">
            <span class="team__name">{{ data.username }}</span>
          </template>
        </Column>
        <Column :header="t('mod.team.member_label')">
          <template #body="{ data }">
            <span :style="data.color ? { color: data.color } : undefined">{{ data.label }}</span>
          </template>
        </Column>
        <Column :header="t('mod.team.member_categories')">
          <template #body="{ data }">
            <div v-if="hasCategories(data.uuid)" class="team__pills">
              <UPill v-for="name in categoryNames(data.uuid)" :key="name" tone="info" :label="name" />
            </div>
            <span v-else class="u-muted">—</span>
          </template>
        </Column>
        <Column :header="t('mod.team.member_note')">
          <template #body="{ data }">
            <span v-if="data.note?.text" class="team__note">{{ data.note.text }}</span>
            <span v-else class="u-muted">—</span>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ModTeamCategoriesPanel :categories="categories" :loading="categoriesLoading" @changed="loadCategories()" @removed="load()" />

    <ModTeamMemberDialog
      ref="dialog"
      :categories="categories"
      :globalLabel="globalLabel"
      :loadSettings="loadSettings"
      @saved="load()"
    />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from 'unicore-api/admin'
import { TEAM_PERMISSION_WRITE, type TeamMember } from '../../../utils/roster'

const { t } = useI18n()

useHead({ title: computed(() => t('mod.team.page_title')) })

const { members, categories, globalLabel, loading, loaded, categoriesLoading, load, loadCategories, loadSettings, categoryNames, hasCategories } =
  useTeamRoster()

const dialog = ref<{ open: (member: TeamMember) => Promise<void> }>()

function actionsFor(member: TeamMember): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: TEAM_PERMISSION_WRITE,
      command: () => dialog.value?.open(member),
    },
  ]
}

onMounted(load)
</script>

<style scoped>
.team {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.team__name {
  font-weight: 550;
}

.team__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.team__note {
  overflow-wrap: anywhere;
}
</style>
