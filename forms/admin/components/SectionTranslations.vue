<template>
  <UPanel>
    <div class="forms-translations">
      <LocaleEditorBar
        v-model="translations.locale"
        :locales="translations.locales"
        :status="translations.status"
        :isDefault="translations.isDefault"
        @copy="translations.copyFromDefault()"
      />
      <ContentTranslationFields :translations="translations" />
    </div>
  </UPanel>
</template>

<script setup lang="ts">
defineProps<{ translations: ReturnType<typeof useContentTranslations> }>()
</script>

<style scoped>
.forms-translations {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 720px;
}
</style>
