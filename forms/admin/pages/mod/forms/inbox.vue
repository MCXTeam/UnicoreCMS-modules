<template>
  <div class="inbox">
    <UPageHeader :title="t('mod.forms.inbox')" :count="loaded ? total : undefined" />

    <UPanel flush>
      <UToolbar>
        <Select
          v-model="filters.form"
          class="inbox__filter"
          :options="forms"
          optionLabel="title"
          optionValue="id"
          :placeholder="t('mod.forms.filter_form')"
          :aria-label="t('mod.forms.filter_form')"
          showClear
          @change="applyFilters"
        />
        <Select
          v-model="filters.status"
          class="inbox__filter"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('mod.forms.filter_status')"
          :aria-label="t('mod.forms.filter_status')"
          showClear
          @change="applyFilters"
        />
      </UToolbar>
      <DataTable
        :value="items"
        :loading="loading"
        dataKey="id"
        lazy
        paginator
        :rows="pageSize"
        :totalRecords="total"
        :first="first"
        @page="onPage"
      >
        <template #empty>
          <UEmpty
            icon="pi pi-inbox"
            :title="t(filtered ? 'mod.forms.inbox_nothing_found' : 'mod.forms.inbox_empty')"
            :text="t(filtered ? 'mod.forms.inbox_nothing_found_hint' : 'mod.forms.inbox_empty_hint')"
          />
        </template>
        <Column :header="t('mod.forms.received')">
          <template #body="{ data }">
            <span class="u-num">{{ dateTime(data.created_at) }}</span>
          </template>
        </Column>
        <Column :header="t('mod.forms.form')">
          <template #body="{ data }">
            <span class="inbox__form">{{ data.form?.title }}</span>
          </template>
        </Column>
        <Column :header="t('mod.forms.author')">
          <template #body="{ data }">
            <div class="inbox__author">
              <span v-if="data.username">{{ data.username }}</span>
              <span v-else class="u-muted">{{ t('mod.forms.guest') }}</span>
              <span v-if="!data.user_uuid && data.email" class="u-muted inbox__email">{{ data.email }}</span>
            </div>
          </template>
        </Column>
        <Column :header="t('admin.status')">
          <template #body="{ data }">
            <UStatus :tone="submissionStatus(data.status).tone" :label="t(submissionStatus(data.status).label)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ModFormsSubmissionDialog v-model:visible="reviewing" :submission="current" @changed="load" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from 'unicore-api/admin'
import { SUBMISSION_STATUSES, submissionStatus } from '../../../../shared/constants'
import { useModFormsInbox } from '../../../composables/useModFormsInbox'
import type { SubmissionRow } from '../../../lib/types'

const { t } = useI18n()
const route = useRoute()
const { dateTime } = useFormat()

useHead({ title: computed(() => t('mod.forms.inbox')) })

const formQuery = Number(route.query.form) || null
const { items, forms, total, first, filters, filtered, loading, loaded, pageSize, load, applyFilters, onPage } = useModFormsInbox(formQuery)

const current = ref<SubmissionRow | null>(null)
const reviewing = ref(false)

const statusOptions = computed(() => SUBMISSION_STATUSES.map((item) => ({ ...item, label: t(item.label) })))

function open(submission: SubmissionRow) {
  current.value = submission
  reviewing.value = true
}

const actionsFor = (submission: SubmissionRow): RowAction[] => [
  { key: 'open', inline: true, label: t('admin.open'), icon: 'pi pi-eye', command: () => open(submission) },
]

onMounted(load)
</script>

<style scoped>
.inbox {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.inbox__filter {
  flex: 0 1 220px;
  min-width: 0;
}

.inbox__form {
  font-weight: 600;
}

.inbox__author {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.inbox__email {
  font-size: var(--u-t-xs);
}
</style>
