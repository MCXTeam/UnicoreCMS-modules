import {
  emptyMemberSettings,
  memberCategoryNames,
  memberHasCategories,
  type MemberCategorySettings,
  type TeamCategory,
  type TeamMember,
} from '../utils/roster'

const GLOBAL_TITLE_KEY = 'public_mod_team_global'

export function useTeamRoster() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()

  const members = ref<TeamMember[]>([])
  const categories = ref<TeamCategory[]>([])
  const settings = ref<Record<string, MemberCategorySettings>>({})
  const globalTitle = ref('')
  const loading = ref(true)
  const loaded = ref(false)
  const categoriesLoading = ref(false)

  const globalLabel = computed(() => globalTitle.value || t('mod.team.member_global'))

  async function loadCategories() {
    categoriesLoading.value = true
    try {
      categories.value = (await $api.get('/mod/team/categories')).data
    } catch (error) {
      notify.error(error)
    } finally {
      categoriesLoading.value = false
    }
  }

  function loadSettings(uuid: string): Promise<MemberCategorySettings> {
    return $api
      .get(`/mod/team/members/${uuid}/categories`, { silent: true })
      .then((response) => response.data)
      .catch(emptyMemberSettings)
  }

  async function loadGlobalTitle() {
    const entries = await $api
      .get('/config', { silent: true })
      .then((response) => response.data || [])
      .catch(() => [])

    return entries.find((entry: { key: string }) => entry.key === GLOBAL_TITLE_KEY)?.value || ''
  }

  async function load() {
    loading.value = true
    try {
      await loadCategories()
      members.value = (await $api.get('/mod/team/members')).data

      const pairs = await Promise.all(members.value.map(async (member) => [member.uuid, await loadSettings(member.uuid)] as const))

      settings.value = Object.fromEntries(pairs)
      globalTitle.value = await loadGlobalTitle()
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  const categoryNames = (uuid: string) => memberCategoryNames(settings.value[uuid], categories.value, globalLabel.value)
  const hasCategories = (uuid: string) => memberHasCategories(settings.value[uuid])

  return { members, categories, globalLabel, loading, loaded, categoriesLoading, load, loadCategories, loadSettings, categoryNames, hasCategories }
}
