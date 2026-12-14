<template>
  <UPanel :title="t('mod.demo.user_notes')">
    <p class="demo-notes__text">{{ t('mod.demo.user_notes_text', { username: user?.username || '' }) }}</p>
  </UPanel>
</template>

<script setup lang="ts">
defineProps<{ user?: { username?: string } }>()

const { t } = useI18n()
</script>

<style scoped>
.demo-notes__text {
  color: var(--u-ink-2);
  font-size: var(--u-t-md);
}
</style>
