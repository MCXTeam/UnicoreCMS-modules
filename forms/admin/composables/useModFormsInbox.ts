import { INBOX_PAGE_SIZE } from '../lib/constants'
import type { FormListItem, SubmissionPage, SubmissionRow } from '../lib/types'

interface InboxFilters {
  form: number | null
  status: string | null
}

export function useModFormsInbox(initialForm: number | null) {
  const { $api } = useNuxtApp()
  const notify = useNotify()

  const items = ref<SubmissionRow[]>([])
  const forms = ref<FormListItem[]>([])
  const total = ref(0)
  const page = ref(1)
  const loading = ref(false)
  const loaded = ref(false)
  const filters = reactive<InboxFilters>({ form: initialForm, status: null })
  let generation = 0

  const first = computed(() => (page.value - 1) * INBOX_PAGE_SIZE)
  const filtered = computed(() => Boolean(filters.form || filters.status))

  async function loadForms() {
    if (forms.value.length) return
    forms.value = (await $api.get('/mod/forms/manage')).data
  }

  async function load() {
    const current = ++generation
    loading.value = true
    try {
      const [result] = await Promise.all([
        $api.get<SubmissionPage>('/mod/forms/manage/submissions', {
          params: { form: filters.form || undefined, status: filters.status || undefined, page: page.value },
        }),
        loadForms(),
      ])
      if (current !== generation) return
      items.value = result.data.items
      total.value = result.data.total
      loaded.value = true
    } catch (error) {
      if (current === generation) notify.error(error)
    } finally {
      if (current === generation) loading.value = false
    }
  }

  function applyFilters() {
    page.value = 1
    return load()
  }

  function onPage(event: { page: number }) {
    page.value = event.page + 1
    return load()
  }

  return { items, forms, total, first, filters, filtered, loading, loaded, pageSize: INBOX_PAGE_SIZE, load, applyFilters, onPage }
}
