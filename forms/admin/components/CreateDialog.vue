<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog v-model:visible="visible" class="u-dialog-md" modal :header="t('mod.forms.create')" @show="focusFirstField">
      <div ref="fields" class="forms-create">
        <UField
          :label="t('mod.forms.preset')"
          :hint="t(selectedPreset.id ? selectedPreset.summary : 'mod.forms.preset_blank_summary')"
          v-slot="{ id }"
        >
          <Select :modelValue="selectedPreset" :inputId="id" :options="presetCards" :optionLabel="presetLabel" @update:modelValue="pick">
            <template #value="{ value }">
              <span class="forms-create__preset"><i :class="value.admin_icon" aria-hidden="true" />{{ presetLabel(value) }}</span>
            </template>
            <template #option="{ option }">
              <span class="forms-create__preset"><i :class="option.admin_icon" aria-hidden="true" />{{ presetLabel(option) }}</span>
            </template>
          </Select>
        </UField>
        <UFormField v-model="draft.title" name="title" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText
            :id="id"
            :modelValue="value"
            :placeholder="t('mod.forms.title_placeholder')"
            autocomplete="off"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UField :label="t('mod.forms.slug')" :hint="t('mod.forms.slug_hint')" v-slot="{ id }">
          <InputGroup>
            <InputGroupAddon class="u-mono">{{ SITE_FORM_PATH }}</InputGroupAddon>
            <InputText v-model="draft.slug" :id="id" autocomplete="off" />
          </InputGroup>
        </UField>
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('mod.forms.create')" icon="pi pi-check" @click="create" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { FOCUSABLE_FIELD, SITE_FORM_PATH } from '../lib/constants'
import type { FormPreset } from '../lib/types'

const BLANK_PRESET: FormPreset = {
  id: null,
  admin_icon: 'pi pi-file',
  name: 'mod.forms.preset_blank',
  summary: 'mod.forms.preset_blank_summary',
  slug: '',
  title: '',
}

const props = defineProps<{ presets: FormPreset[] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const router = useRouter()
const { saving, run } = useSaveAction()

const fields = ref<HTMLElement>()
const draft = reactive({ preset: null as string | null, title: '', slug: '' })

const presetCards = computed(() => [BLANK_PRESET, ...props.presets])
const selectedPreset = computed(() => presetCards.value.find((preset) => preset.id === draft.preset) ?? BLANK_PRESET)

const presetLabel = (preset: FormPreset) => t(preset.name)
const focusFirstField = () => fields.value?.querySelector<HTMLElement>(FOCUSABLE_FIELD)?.focus()

function pick(preset: FormPreset) {
  draft.preset = preset.id
  if (!preset.id) return
  draft.title = preset.title
  draft.slug = preset.slug
}

watch(visible, (open) => {
  if (!open) return
  Object.assign(draft, { preset: null, title: '', slug: '' })
})

async function create() {
  let createdId: number | null = null
  const saved = await run(
    async () => {
      createdId = (
        await $api.post('/mod/forms/manage', { preset: draft.preset || undefined, title: draft.title, slug: draft.slug || undefined })
      ).data.id
    },
    { failure: 'admin.invalid_data' },
  )
  if (!saved) return
  visible.value = false
  await router.push(`/mod/forms/${createdId}`)
}
</script>

<style scoped>
.forms-create {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.forms-create__preset {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
