<template>
  <div class="form-editor">
    <VeeForm v-if="form" v-slot="{ meta }" as="div" class="form-editor__body">
      <UPageHeader :title="form.title" :subtitle="`${SITE_FORM_PATH}${form.slug}`" :crumbs="crumbs">
        <template #meta>
          <UStatus :tone="form.enabled ? 'done' : 'off'" :label="t(form.enabled ? 'mod.forms.on' : 'mod.forms.off')" />
        </template>
        <template #actions>
          <Button
            v-if="site"
            as="a"
            :href="`${site}${SITE_FORM_PATH}${form.slug}`"
            target="_blank"
            rel="noopener"
            :label="t('mod.forms.open_site')"
            icon="pi pi-external-link"
            severity="secondary"
            text
          />
          <span v-else v-tooltip.bottom="t('mod.forms.open_site_hint')">
            <Button :label="t('mod.forms.open_site')" icon="pi pi-external-link" severity="secondary" text disabled />
          </span>
          <UCan :perm="FORMS_PERMISSION.write">
            <Button :label="t('common.save')" icon="pi pi-check" :loading="saving" :disabled="!meta.valid" @click="save" />
          </UCan>
        </template>
      </UPageHeader>

      <Tabs v-model:value="tab" scrollable>
        <TabList>
          <Tab :value="FORM_TAB.fields">{{ t('mod.forms.tab_fields') }}</Tab>
          <Tab :value="FORM_TAB.main">{{ t('admin.tab_main') }}</Tab>
          <Tab :value="FORM_TAB.access">{{ t('mod.forms.tab_access') }}</Tab>
          <Tab :value="FORM_TAB.notify">{{ t('mod.forms.tab_notify') }}</Tab>
          <Tab :value="FORM_TAB.translations">{{ t('mod.forms.tab_translations') }}</Tab>
        </TabList>
        <TabPanels>
          <TabPanel :value="FORM_TAB.fields">
            <ModFormsFieldsPanel v-model:fields="form.fields" />
          </TabPanel>
          <TabPanel :value="FORM_TAB.main">
            <ModFormsSectionMain v-model:form="form" />
          </TabPanel>
          <TabPanel :value="FORM_TAB.access">
            <ModFormsSectionAccess v-model:form="form" :permissions="permissionKeys" />
          </TabPanel>
          <TabPanel :value="FORM_TAB.notify">
            <ModFormsSectionNotify v-model:form="form" :webhooks="webhooks" />
          </TabPanel>
          <TabPanel :value="FORM_TAB.translations">
            <ModFormsSectionTranslations :translations="translations" />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </VeeForm>

    <UPanel v-else-if="failed">
      <UEmpty icon="pi pi-file-edit" :title="t('mod.forms.not_found')">
        <template #actions>
          <Button as="router-link" :to="FORMS_ROUTE.list" :label="t('mod.forms.title')" severity="secondary" outlined />
        </template>
      </UEmpty>
    </UPanel>

    <div v-else class="form-editor__skeleton" role="status">
      <USkeleton width="40%" height="28px" />
      <USkeleton height="320px" radius="var(--u-r-panel)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Crumb } from 'unicore-api/admin'
import { FORM_TAB, FORMS_PERMISSION, FORMS_ROUTE, SITE_FORM_PATH } from '../../../lib/constants'
import { useModFormsEditor } from '../../../composables/useModFormsEditor'

const { t } = useI18n()
const route = useRoute()
const site = String(useRuntimeConfig().public.baseurl || '')

const { form, webhooks, permissionKeys, translations, failed, saving, load, save } = useModFormsEditor(() => String(route.params.id))

const tab = ref<string>(FORM_TAB.fields)

const crumbs: Crumb[] = [{ label: t('mod.forms.title'), to: FORMS_ROUTE.list }]

useHead({ title: computed(() => form.value?.title ?? t('mod.forms.title')) })

onMounted(load)
</script>

<style scoped>
.form-editor {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-editor__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-editor__skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
