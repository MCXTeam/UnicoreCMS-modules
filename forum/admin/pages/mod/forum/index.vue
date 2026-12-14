<template>
  <div class="forum-nodes">
    <UPageHeader :title="t('mod.forum.admin_nodes')" :count="loaded ? nodes.length : undefined">
      <template #actions>
        <UCan :perm="PERMISSION_MANAGE">
          <Button :label="t('mod.forum.admin_node_new')" icon="pi pi-plus" @click="dialog?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UCallout tone="info">{{ t('mod.forum.admin_write_hint') }}</UCallout>

    <UPanel flush>
      <DataTable :value="rows" :loading="loading" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-sitemap" :title="t('mod.forum.admin_empty')" />
        </template>
        <Column :header="t('mod.forum.admin_title')">
          <template #body="{ data }">
            <div class="forum-nodes__node" :style="{ '--depth': data.depth }">
              <i :class="data.icon || NODE_ICON_FALLBACK" class="forum-nodes__icon" aria-hidden="true" />
              <div class="forum-nodes__stack">
                <span class="forum-nodes__title">{{ data.title }}</span>
                <span class="forum-nodes__slug u-mono u-muted">/mod/forum/node/{{ data.slug }}</span>
              </div>
            </div>
          </template>
        </Column>
        <Column :header="t('mod.forum.admin_content')">
          <template #body="{ data }">
            <span class="u-num">{{ t('mod.forum.admin_counters', { topics: data.topics_count, posts: data.posts_count }) }}</span>
          </template>
        </Column>
        <Column :header="t('mod.forum.admin_state')">
          <template #body="{ data }">
            <div class="forum-nodes__state">
              <UPill v-if="data.hidden" tone="off" :label="t('mod.forum.admin_tag_hidden')" />
              <UPill v-if="data.locked" tone="wait" :label="t('mod.forum.admin_tag_locked')" />
              <UPill v-if="!data.hidden && !data.locked" tone="done" :label="t('mod.forum.admin_tag_open')" />
            </div>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ModForumNodeDialog ref="dialog" :rows="rows" :roles="roles" @saved="load()" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from 'unicore-api/admin'
import { PERMISSION_MANAGE } from '../../../../shared/constants'
import { flattenForumNodes, type ForumNode, type ForumRoleOption } from '../../../utils/nodes'

const NODES_URL = '/mod/forum/admin/nodes'
const NODE_ICON_FALLBACK = 'bx bx-chat'

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const confirm = useConfirmAction()

useHead({ title: computed(() => t('mod.forum.admin_nodes')) })

const dialog = ref<{ open: (node?: ForumNode | null) => void }>()
const nodes = ref<ForumNode[]>([])
const roles = ref<ForumRoleOption[]>([])
const loading = ref(true)
const loaded = ref(false)

const rows = computed(() => flattenForumNodes(nodes.value))

function actionsFor(node: ForumNode): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: PERMISSION_MANAGE,
      command: () => dialog.value?.open(node),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: PERMISSION_MANAGE,
      command: () => confirm.remove({ accept: () => remove(node) }),
    },
  ]
}

async function loadRoles() {
  const response = await $api.get('/admin/roles', { silent: true }).catch(() => null)
  const list = response?.data
  roles.value = Array.isArray(list) ? list : list?.data || []
}

async function load() {
  loading.value = true
  try {
    nodes.value = (await $api.get(NODES_URL)).data
    loaded.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    loading.value = false
  }
}

async function remove(node: ForumNode) {
  try {
    await $api.delete(`${NODES_URL}/${node.id}`)
    notify.success(t('mod.forum.admin_removed'))
    await load()
  } catch (error) {
    notify.error(error)
  }
}

onMounted(() => Promise.all([load(), loadRoles()]))
</script>

<style scoped>
.forum-nodes {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.forum-nodes__node {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding-inline-start: calc(var(--depth) * 24px);
}

.forum-nodes__icon {
  flex: none;
  width: 24px;
  font-size: var(--u-t-xl);
  line-height: 1;
  text-align: center;
  color: var(--u-ink-3);
}

.forum-nodes__stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.forum-nodes__title {
  font-weight: 550;
}

.forum-nodes__slug {
  font-size: var(--u-t-xs);
}

.forum-nodes__state {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
