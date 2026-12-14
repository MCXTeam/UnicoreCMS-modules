<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="t('mod.team.member_note')" size="md" closable>
      <template #before>
        <LocaleEditorBar
          v-model="translations.locale"
          :locales="translations.locales"
          :status="translations.status"
          :isDefault="translations.isDefault"
          @copy="translations.copyFromDefault()"
        />
      </template>

      <template #main>
        <UFormField
          v-model="note.text"
          name="text"
          :label="t('mod.team.member_note')"
          :hint="t('mod.team.member_note_hint')"
          :rules="`max:${TEAM_NOTE_MAX_LENGTH}`"
          v-slot="{ id, value, update, blur }"
        >
          <Textarea :id="id" :modelValue="value" rows="3" autoResize @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :hint="t('mod.team.member_global_hint')" v-slot="{ id }">
          <div class="member-dialog__check">
            <Checkbox v-model="note.global" :inputId="id" binary />
            <label :for="id">{{ t('mod.team.member_global') }}</label>
          </div>
        </UField>
        <Transition name="u-rise">
          <UField v-if="categories.length" :label="t('mod.team.member_categories')" v-slot="{ id }">
            <MultiSelect
              v-model="note.categories"
              :inputId="id"
              :options="categories"
              optionLabel="name"
              optionValue="id"
              placeholder="—"
              :maxSelectedLabels="3"
              display="chip"
              appendTo="body"
            />
          </UField>
        </Transition>
        <Transition name="u-rise">
          <UField v-if="indexRows.length" :label="t('mod.team.member_index')" :hint="t('mod.team.member_index_hint')">
            <TransitionGroup name="u-list" tag="div" class="member-dialog__indexes">
              <div v-for="row in indexRows" :key="row.id" class="member-dialog__index">
                <span class="member-dialog__index-name">{{ row.name }}</span>
                <InputNumber
                  :modelValue="note.indexes[row.id]"
                  :min="0"
                  :useGrouping="false"
                  :placeholder="t('mod.team.member_index_auto')"
                  :ariaLabel="row.name"
                  @update:modelValue="(value) => (note.indexes[row.id] = value)"
                />
              </div>
            </TransitionGroup>
          </UField>
        </Transition>
      </template>

      <template #translations>
        <ContentTranslationFields :translations="translations" />
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import {
  TEAM_NOTE_MAX_LENGTH,
  blankMemberNote,
  memberCategoriesPayload,
  memberIndexRows,
  memberNoteFrom,
  type MemberCategorySettings,
  type MemberNoteForm,
  type TeamCategory,
  type TeamMember,
} from '../utils/roster'

const NOTE_FIELDS = [{ path: 'text', label: 'mod.team.member_note', type: 'textarea' as const }]

const props = defineProps<{
  categories: TeamCategory[]
  globalLabel: string
  loadSettings: (uuid: string) => Promise<MemberCategorySettings>
}>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('mod.team.note', NOTE_FIELDS)
const { saving, run } = useSaveAction()

const visible = ref(false)
const section = ref('main')
const note = ref<MemberNoteForm>(blankMemberNote())

const sections = computed(() => [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !translations.isDefault },
  { key: 'translations', label: 'admin.section_translation', icon: 'pi pi-language', hidden: translations.isDefault },
])

const indexRows = computed(() => memberIndexRows(note.value, props.categories, props.globalLabel))

async function open(member: TeamMember) {
  note.value = blankMemberNote(member)
  translations.attach(note.value)

  try {
    const [settings] = await Promise.all([props.loadSettings(member.uuid), translations.load(member.uuid)])

    note.value = memberNoteFrom(member, settings)
    translations.attach(note.value)
  } catch (error) {
    notify.error(error)
    return
  }

  section.value = 'main'
  visible.value = true
}

async function save() {
  const { uuid } = note.value
  const done = await run(
    async () => {
      await $api.patch(`/mod/team/members/${uuid}`, { text: note.value.text || undefined })
      await $api.put(`/mod/team/members/${uuid}/categories`, memberCategoriesPayload(note.value))
      await translations.save(uuid as string)
    },
    { success: 'mod.team.note_saved', failure: 'admin.invalid_data' },
  )

  if (!done) return

  visible.value = false
  emit('saved')
}

defineExpose({ open })
</script>

<style scoped>
.member-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.member-dialog__indexes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.member-dialog__index {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 144px;
  gap: 12px;
  align-items: center;
}

.member-dialog__index-name {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
