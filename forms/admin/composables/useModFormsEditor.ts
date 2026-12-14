import { FORM_TRANSLATABLE } from '../lib/constants'
import { formPayload, hydrateForm } from '../lib/form'
import type { FormDetail, WebhookOption } from '../lib/types'

export function useModFormsEditor(id: () => string) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const catalog = usePermissionCatalog()
  const translations = useContentTranslations('mod.forms.form', FORM_TRANSLATABLE)
  const { saving, run } = useSaveAction()

  const form = ref<FormDetail | null>(null)
  const webhooks = ref<WebhookOption[]>([])
  const failed = ref(false)
  let generation = 0

  const permissionKeys = computed(() => catalog.permissions.value.map((entry) => entry.key))

  async function loadWebhooks(): Promise<WebhookOption[]> {
    try {
      return (await $api.get('/mod/forms/manage/webhooks')).data
    } catch (error) {
      notify.error(error)
      return []
    }
  }

  async function load() {
    const current = ++generation
    try {
      const [detail, hooks] = await Promise.all([
        $api.get(`/mod/forms/manage/${id()}`).then((response) => response.data),
        loadWebhooks(),
        catalog.load(),
      ])
      if (current !== generation) return
      const hydrated = hydrateForm(detail)
      translations.attach(hydrated)
      await translations.load(hydrated.id)
      if (current !== generation) return
      form.value = hydrated
      webhooks.value = hooks
      failed.value = false
    } catch (error) {
      if (current !== generation) return
      failed.value = !form.value
      notify.error(error)
    }
  }

  async function save() {
    const current = form.value
    if (!current) return
    const saved = await run(
      async () => {
        await $api.patch(`/mod/forms/manage/${current.id}`, formPayload(current))
        await translations.save(current.id)
      },
      { success: 'admin.saved', failure: 'admin.invalid_data' },
    )
    if (saved) await load()
  }

  return { form, webhooks, permissionKeys, translations, failed, saving, load, save }
}
