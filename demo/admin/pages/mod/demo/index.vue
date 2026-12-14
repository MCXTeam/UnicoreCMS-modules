<template>
  <div class="demo">
    <UPageHeader :title="t('mod.demo.notes')" :count="loaded ? notes.length : undefined" />

    <UPanel flush>
      <DataTable :value="notes" :loading="loading" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-book" :title="t('common.no_results')" />
        </template>
        <Column field="id" header="ID" headerStyle="width: 96px">
          <template #body="{ data }">
            <span class="u-num u-mono">{{ data.id }}</span>
          </template>
        </Column>
        <Column field="text" :header="t('admin.content')" />
      </DataTable>
    </UPanel>
  </div>
</template>

<script setup lang="ts">
interface DemoNote {
  id: number
  text: string
}

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

useHead({ title: computed(() => t('mod.demo.notes')) })

const notes = ref<DemoNote[]>([])
const loading = ref(true)
const loaded = ref(false)

async function load() {
  loading.value = true
  try {
    notes.value = (await $api.get('/mod/demo/notes')).data.notes
    loaded.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
