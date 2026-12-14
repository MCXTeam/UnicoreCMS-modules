<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="SECTIONS" :header="header" size="md" closable>
      <template #main>
        <UFormField
          v-model="form.title"
          name="title"
          :label="t('mod.forum.admin_title')"
          :rules="`required|max:${NODE_TITLE_MAX_LENGTH}`"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" autocomplete="off" autofocus @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField
          v-model="form.slug"
          name="slug"
          :label="t('mod.forum.admin_slug')"
          :hint="t('mod.forum.admin_slug_hint')"
          :rules="{ required: true, max: NODE_SLUG_MAX_LENGTH, regex: NODE_SLUG_PATTERN }"
          v-slot="{ id, value, update, blur }"
        >
          <InputGroup>
            <InputGroupAddon class="u-mono">/mod/forum/node/</InputGroupAddon>
            <InputText :id="id" :modelValue="value" class="u-mono" autocomplete="off" @update:modelValue="update" @blur="blur" />
          </InputGroup>
        </UFormField>
        <UFormField
          v-model="form.description"
          name="description"
          :label="t('mod.forum.admin_description')"
          :rules="`max:${NODE_DESCRIPTION_MAX_LENGTH}`"
          v-slot="{ id, value, update, blur }"
        >
          <Textarea :id="id" :modelValue="value" rows="2" autoResize @update:modelValue="update" @blur="blur" />
        </UFormField>
        <div class="forum-node-dialog__pair">
          <UField :label="t('mod.forum.admin_icon')">
            <IconPicker v-model="form.icon" :fallback="NODE_ICON_FALLBACK" />
          </UField>
          <UField :label="t('mod.forum.admin_position')" v-slot="{ id }">
            <InputNumber v-model="form.position" :inputId="id" :min="0" :max="NODE_POSITION_MAX" :useGrouping="false" />
          </UField>
        </div>
        <UField :label="t('mod.forum.admin_parent')" v-slot="{ id }">
          <Select
            v-model="form.parent_id"
            :inputId="id"
            :options="parentOptions"
            :placeholder="t('mod.forum.admin_parent_root')"
            optionLabel="title"
            optionValue="id"
            showClear
            appendTo="body"
          />
        </UField>
      </template>

      <template #access>
        <div class="forum-node-dialog__pair">
          <UFormField
            v-model="form.read_permission"
            name="read_permission"
            :label="t('mod.forum.admin_read_permission')"
            :rules="`max:${NODE_PERMISSION_MAX_LENGTH}`"
            v-slot="{ id, value, update, blur }"
          >
            <InputText :id="id" :modelValue="value" class="u-mono" :placeholder="PERMISSION_READ" @update:modelValue="update" @blur="blur" />
          </UFormField>
          <UFormField
            v-model="form.write_permission"
            name="write_permission"
            :label="t('mod.forum.admin_write_permission')"
            :rules="`max:${NODE_PERMISSION_MAX_LENGTH}`"
            v-slot="{ id, value, update, blur }"
          >
            <InputText :id="id" :modelValue="value" class="u-mono" :placeholder="PERMISSION_WRITE" @update:modelValue="update" @blur="blur" />
          </UFormField>
        </div>
        <p class="forum-node-dialog__note u-muted">{{ t('mod.forum.admin_permission_hint') }}</p>
        <UField :label="t('mod.forum.admin_moderator_roles')" :hint="t('mod.forum.admin_moderator_roles_hint')" v-slot="{ id }">
          <MultiSelect
            v-model="form.moderator_roles"
            :inputId="id"
            :options="roles"
            optionLabel="name"
            optionValue="id"
            display="chip"
            filter
            appendTo="body"
          />
        </UField>
        <UField v-slot="{ id }">
          <div class="forum-node-dialog__check">
            <Checkbox v-model="form.locked" :inputId="id" binary />
            <label :for="id">{{ t('mod.forum.admin_locked') }}</label>
          </div>
        </UField>
        <UField v-slot="{ id }">
          <div class="forum-node-dialog__check">
            <Checkbox v-model="form.hidden" :inputId="id" binary />
            <label :for="id">{{ t('mod.forum.admin_hidden') }}</label>
          </div>
        </UField>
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
  NODE_DESCRIPTION_MAX_LENGTH,
  NODE_PERMISSION_MAX_LENGTH,
  NODE_POSITION_MAX,
  NODE_SLUG_MAX_LENGTH,
  NODE_SLUG_PATTERN,
  NODE_TITLE_MAX_LENGTH,
  PERMISSION_READ,
  PERMISSION_WRITE,
} from '../../shared/constants'
import {
  blankForumNode,
  forumNodeForm,
  forumNodePayload,
  forumParentOptions,
  type ForumNode,
  type ForumNodeForm,
  type ForumNodeRow,
  type ForumRoleOption,
} from '../utils/nodes'

const NODES_URL = '/mod/forum/admin/nodes'
const NODE_ICON_FALLBACK = 'bx bx-chat'

const SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'access', label: 'mod.forum.admin_section_access', icon: 'pi pi-key' },
]

const props = defineProps<{ rows: ForumNodeRow[]; roles: ForumRoleOption[] }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const { saving, run } = useSaveAction()

const visible = ref(false)
const section = ref('main')
const editing = ref<ForumNode | null>(null)
const form = ref<ForumNodeForm>(blankForumNode())

const header = computed(() => t(editing.value ? 'mod.forum.admin_node_edit' : 'mod.forum.admin_node_new'))
const parentOptions = computed(() => forumParentOptions(props.rows, editing.value?.id ?? null))

function open(node: ForumNode | null = null) {
  editing.value = node
  form.value = node ? forumNodeForm(node) : blankForumNode()
  section.value = 'main'
  visible.value = true
}

async function save() {
  const payload = forumNodePayload(form.value)
  const done = await run(() => (editing.value ? $api.patch(`${NODES_URL}/${editing.value.id}`, payload) : $api.post(NODES_URL, payload)), {
    success: 'mod.forum.admin_saved',
  })

  if (!done) return

  visible.value = false
  emit('saved')
}

defineExpose({ open })
</script>

<style scoped>
.forum-node-dialog__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.forum-node-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.forum-node-dialog__note {
  margin: -8px 0 0;
  font-size: var(--u-t-xs);
  line-height: 1.4;
}

@media (max-width: 640px) {
  .forum-node-dialog__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
