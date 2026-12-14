<template>
  <Dialog v-model:visible="visible" class="u-dialog-md" modal :header="submission?.form?.title" @show="focusFirstField">
    <div v-if="submission" ref="body" class="submission">
      <UKeyValue :items="metaItems" />

      <div class="submission__answers">
        <UKeyValue :items="answerItems">
          <template v-for="(answer, index) in submission.answers" #[`value-${index}`]>
            <a v-if="answer.type === 'file'" :href="String(answer.value)" target="_blank" rel="noopener" class="submission__file">
              <i class="pi pi-paperclip" aria-hidden="true" />{{ t('mod.forms.attached') }}
            </a>
            <template v-else>{{ readable(answer.value) }}</template>
          </template>
        </UKeyValue>
      </div>

      <UField :label="t('admin.status')" :perm="FORMS_PERMISSION.review" v-slot="{ id, disabled }">
        <Select v-model="review.status" :inputId="id" :options="statusOptions" optionLabel="label" optionValue="value" :disabled="disabled">
          <template #value="{ value }">
            <UStatus v-if="value" :tone="submissionStatus(value).tone" :label="t(submissionStatus(value).label)" />
          </template>
          <template #option="{ option }">
            <UStatus :tone="option.tone" :label="option.label" />
          </template>
        </Select>
      </UField>

      <UField
        :label="t('mod.forms.review_comment')"
        :hint="t('mod.forms.review_comment_hint')"
        :perm="FORMS_PERMISSION.review"
        v-slot="{ id, disabled }"
      >
        <Textarea v-model="review.comment" :id="id" rows="3" autoResize :disabled="disabled" />
      </UField>
    </div>

    <template #footer>
      <UCan :perm="FORMS_PERMISSION.review">
        <Button
          class="submission__remove"
          :disabled="saving"
          :label="t('admin.delete')"
          icon="pi pi-trash"
          severity="danger"
          text
          @click="remove"
        />
      </UCan>
      <Button
        :disabled="saving"
        :label="t(canReview ? 'common.cancel' : 'common.close')"
        severity="secondary"
        text
        @click="visible = false"
      />
      <UCan :perm="FORMS_PERMISSION.review">
        <Button :loading="saving" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </UCan>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { KeyValueItem } from 'unicore-api/admin'
import type { AnswerValue } from '../../shared/constants'
import { DEFAULT_SUBMISSION_STATUS, SUBMISSION_STATUSES, submissionStatus } from '../../shared/constants'
import { FOCUSABLE_FIELD, FORMS_PERMISSION } from '../lib/constants'
import type { SubmissionRow } from '../lib/types'

const props = defineProps<{ submission: SubmissionRow | null }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const { dateTime } = useFormat()
const { can } = usePermissions()
const notify = useNotify()
const confirm = useConfirmAction()
const { saving, run } = useSaveAction()

const body = ref<HTMLElement>()
const review = reactive({ status: DEFAULT_SUBMISSION_STATUS, comment: '' })

const canReview = computed(() => can(FORMS_PERMISSION.review))
const statusOptions = computed(() => SUBMISSION_STATUSES.map((item) => ({ ...item, label: t(item.label) })))

const metaItems = computed<KeyValueItem[]>(() => [
  { label: t('mod.forms.author'), value: props.submission?.username || t('mod.forms.guest') },
  { label: t('mod.forms.received'), value: dateTime(props.submission?.created_at) },
])

const answerItems = computed<KeyValueItem[]>(() =>
  (props.submission?.answers ?? []).map((answer) => ({ label: answer.label, value: null })),
)

const focusFirstField = () => body.value?.querySelector<HTMLElement>(FOCUSABLE_FIELD)?.focus()

function readable(value: AnswerValue) {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'boolean') return t(value ? 'mod.forms.yes' : 'mod.forms.no')
  return String(value ?? '')
}

watch(
  () => [visible.value, props.submission] as const,
  ([open, submission]) => {
    if (!open || !submission) return
    review.status = submission.status
    review.comment = submission.comment || ''
  },
)

async function save() {
  const saved = await run(
    async () => {
      await $api.patch(`/mod/forms/manage/submissions/${props.submission?.id}`, {
        status: review.status,
        comment: review.comment || undefined,
      })
    },
    { success: 'mod.forms.review_saved', failure: 'admin.invalid_data' },
  )
  if (!saved) return
  visible.value = false
  emit('changed')
}

async function removeSubmission() {
  try {
    await $api.delete(`/mod/forms/manage/submissions/${props.submission?.id}`)
    visible.value = false
    emit('changed')
  } catch (error) {
    notify.error(error)
  }
}

const remove = () => confirm.remove({ accept: removeSubmission })
</script>

<style scoped>
.submission {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submission__answers {
  padding: 14px;
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
}

.submission__file {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--u-accent-text);
}

.submission__remove {
  margin-right: auto;
}
</style>
