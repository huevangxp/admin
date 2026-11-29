<script setup lang="ts">
interface Crumb {
  label: string
  to?: string
}

const route = useRoute()
const router = useRouter()
const role = useCookie<string | null>('role')
const userId = useCookie<string | null>('userId')
const pid = useCookie<string | null>('pid')

const homeTarget = computed(() => {
  if (role.value === 'ministry_admin' && userId.value) {
    return `/ministry/department/${userId.value}`
  }
  if (role.value === 'rural_admin' && userId.value) {
    return `/rural/department/departmentType/data?id=${userId.value}&pid=${pid.value || ''}`
  }
  return '/'
})

const breadcrumbs = computed<Crumb[]>(() => {
  const path = route.path.replace(/\/+$/, '') || '/'
  if (path === '/') return []

  const segments = path.split('/').filter(Boolean)
  const list: Crumb[] = [{ label: 'ໜ້າຫຼັກ', to: homeTarget.value }]

  const [root, second, third, fourth] = segments
  const queryMid = route.query.mid ? String(route.query.mid) : ''
  const queryPid = route.query.pid ? String(route.query.pid) : ''
  const queryId = route.query.id ? String(route.query.id) : ''

  if (root === 'createAdmin') {
    list.push({ label: 'ສ້າງຜູ້ດູແລລະບົບ' })
    return list
  }

  if (root === 'employee') {
    const queryTable = route.query.tableName ? String(route.query.tableName) : ''
    if (queryTable) list.push({ label: queryTable })
    if (second === 'create') list.push({ label: 'ເພີ່ມສະມາຊິກໃໝ່' })
    else if (second === 'update') list.push({ label: 'ແກ້ໄຂຂໍ້ມູນສະມາຊິກ' })
    else list.push({ label: 'ສະມາຊິກ' })
    return list
  }

  // Dashboard / Super Admin routes
  if (root === 'dashboard') {
    const map: Record<string, { group?: string; label: string; baseTo: string }> = {
      dataMinistry: { group: 'ຂໍ້ມູນພື້ນຖານ', label: 'ຂໍ້ມູນກະຊວງ', baseTo: '/dashboard/dataMinistry' },
      dataRarul: { group: 'ຂໍ້ມູນພື້ນຖານ', label: 'ຂໍ້ມູນແຂວງ', baseTo: '/dashboard/dataRarul' },
      role: { group: 'ຂໍ້ມູນພື້ນຖານ', label: 'ຂໍ້ມູນສິດ', baseTo: '/dashboard/role' },
      create: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'Super Admin', baseTo: '/dashboard/create' },
      createSuperAdmin: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'ສ້າງ Super Admin', baseTo: '/dashboard/create' },
      updateSuperAdmin: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'ແກ້ໄຂ Super Admin', baseTo: '/dashboard/create' },
      adminMinistry: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'Admin ສູນກາງ', baseTo: '/dashboard/adminMinistry' },
      adminRarul: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'Admin ທ້ອງຖີ່ນ', baseTo: '/dashboard/adminRarul' },
      admin: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'ລາຍລະອຽດ Admin', baseTo: '/dashboard/create' },
      updateAdmin: { group: 'ສິດທິການໃຊ້ລະບົບ', label: 'ແກ້ໄຂ Admin', baseTo: '/dashboard/create' },
      department: { group: 'ຂໍ້ມູນພື້ນຖານ', label: 'ກົມ / ພະແນກ', baseTo: '/dashboard/dataMinistry' },
      member: { label: 'ຈັດການສະມາຊິກ', baseTo: '/dashboard/member' },
      importMinistry: { group: 'ນຳເຂົ້າຂໍ້ມູນສູນກາງ', label: third === 'departmentO' ? 'ນຳເຂົ້າກົມ' : 'ນຳເຂົ້າພະແນກ', baseTo: '/dashboard/dataMinistry' },
      importRural: {
        group: 'ນຳເຂົ້າຂໍ້ມູນທ້ອງຖີ່ນ',
        label: third === 'office' ? 'ນຳເຂົ້າຫ້ອງການເມືອງ' : third === 'sector' ? 'ນຳເຂົ້າຂະແໜງ' : 'ນຳເຂົ້າໜ່ວຍງານ',
        baseTo: '/dashboard/dataRarul',
      },
    }

    const entry = second ? map[second] : undefined
    if (entry?.group) {
      list.push({ label: entry.group })
    }

    if (second === 'createSuperAdmin') {
      list.push({ label: 'Super Admin', to: '/dashboard/create' })
      list.push({ label: 'ສ້າງໃໝ່' })
      return list
    }

    if (second === 'updateSuperAdmin') {
      list.push({ label: 'Super Admin', to: '/dashboard/create' })
      list.push({ label: 'ແກ້ໄຂຂໍ້ມູນ' })
      return list
    }

    if (entry) {
      if (third && second !== 'importMinistry' && second !== 'importRural') {
        list.push({ label: entry.label, to: entry.baseTo })
        if (third === 'create') list.push({ label: 'ສ້າງໃໝ່' })
        else if (third === 'update') list.push({ label: 'ແກ້ໄຂຂໍ້ມູນ' })
        else if (third === 'oldMember') list.push({ label: 'ສະມາຊິກເກົ່າ' })
        else list.push({ label: 'ລາຍລະອຽດ' })
      }
      else {
        list.push({ label: entry.label })
      }
      return list
    }
  }

  // Central Ministry routes
  if (root === 'ministry') {
    if (role.value === 'super_admin') {
      list.push({ label: 'ກະຊວງ', to: second ? '/ministry' : undefined })
    }
    if (!second) return list

    if (second === 'create') {
      list.push({ label: 'ເພີ່ມສະມາຊິກ' })
    }
    else if (second === 'admin') {
      list.push({ label: 'ຈັດການ Admin' })
    }
    else if (second === 'createAdmin') {
      list.push({ label: 'ຈັດການ Admin', to: '/ministry/admin' })
      list.push({ label: 'ສ້າງ Admin ໃໝ່' })
    }
    else if (second === 'detail') {
      list.push({ label: 'ລາຍລະອຽດພະນັກງານ' })
    }
    else if (second === 'menber') {
      list.push({ label: 'ລາຍຊື່ພະນັກງານ' })
    }
    else if (second === 'member') {
      if (third) {
        list.push({ label: 'ຈັດການສະມາຊິກ', to: '/ministry/member' })
        if (third === 'create') list.push({ label: 'ສ້າງສະມາຊິກ' })
        else if (third === 'update') list.push({ label: 'ແກ້ໄຂສະມາຊິກ' })
        else if (third === 'oldMember') list.push({ label: 'ສະມາຊິກເກົ່າ' })
        else list.push({ label: 'ລາຍລະອຽດ' })
      }
      else {
        list.push({ label: 'ຈັດການສະມາຊິກ' })
      }
    }
    else if (second === 'department') {
      const deptBackTo = queryMid ? `/ministry/department/${queryMid}` : (role.value === 'ministry_admin' && userId.value ? `/ministry/department/${userId.value}` : undefined)
      if (third === 'create') {
        list.push({ label: 'ກົມ', to: deptBackTo })
        list.push({ label: 'ເພີ່ມພະນັກງານກົມ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ກົມ', to: deptBackTo })
        list.push({ label: 'ແກ້ໄຂພະນັກງານກົມ' })
      }
      else if (third === 'member') {
        list.push({ label: 'ກົມ', to: deptBackTo })
        list.push({ label: 'ເລືອກສະມາຊິກກົມ' })
      }
      else if (third === 'departmentData') {
        list.push({ label: 'ກົມ', to: deptBackTo })
        list.push({ label: 'ຂໍ້ມູນກົມ' })
      }
      else if (third === 'departmentEmployee') {
        list.push({ label: 'ກົມ', to: deptBackTo })
        list.push({ label: 'ພະນັກງານກົມ' })
      }
      else {
        list.push({ label: 'ກົມ' })
      }
    }
    else if (second === 'departData') {
      const deptBackTo = queryMid ? `/ministry/department/${queryMid}` : (role.value === 'ministry_admin' && userId.value ? `/ministry/department/${userId.value}` : undefined)
      list.push({ label: 'ກົມ', to: deptBackTo })
      if (third === 'create') {
        list.push({ label: 'ພະແນກ', to: fourth ? `/ministry/departData/${fourth}` : undefined })
        list.push({ label: 'ເພີ່ມພະນັກງານພະແນກ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ພະແນກ' })
        list.push({ label: 'ແກ້ໄຂພະນັກງານພະແນກ' })
      }
      else if (third === 'member') {
        list.push({ label: 'ພະແນກ', to: fourth ? `/ministry/departData/${fourth}` : undefined })
        list.push({ label: 'ເລືອກສະມາຊິກພະແນກ' })
      }
      else {
        list.push({ label: 'ພະແນກ' })
      }
    }
    return list
  }

  // Rural / Provincial routes
  if (root === 'rural') {
    if (role.value === 'super_admin') {
      list.push({ label: 'ແຂວງ', to: second ? '/rural' : undefined })
    }
    if (!second) return list

    const provBackTo = queryPid ? `/rural/department/${queryPid}` : undefined

    if (second === 'create') {
      list.push({ label: 'ສ້າງຂໍ້ມູນແຂວງ' })
    }
    else if (second === 'admin') {
      list.push({ label: 'ຈັດການ Admin' })
    }
    else if (second === 'createAmin') {
      list.push({ label: 'ຈັດການ Admin', to: '/rural/admin' })
      list.push({ label: 'ສ້າງ Admin ໃໝ່' })
    }
    else if (second === 'manage') {
      list.push({ label: 'ຈັດການຂໍ້ມູນແຂວງ' })
    }
    else if (second === 'detail') {
      if (third === 'create') list.push({ label: 'ສ້າງຂໍ້ມູນລາຍລະອຽດ' })
      else list.push({ label: 'ລາຍລະອຽດພະນັກງານ' })
    }
    else if (second === 'member') {
      if (third) {
        list.push({ label: 'ຈັດການສະມາຊິກ', to: '/rural/member' })
        if (third === 'create') list.push({ label: 'ສ້າງສະມາຊິກ' })
        else if (third === 'update') list.push({ label: 'ແກ້ໄຂສະມາຊິກ' })
        else if (third === 'oldMember') list.push({ label: 'ສະມາຊິກເກົ່າ' })
        else list.push({ label: 'ລາຍລະອຽດ' })
      }
      else {
        list.push({ label: 'ຈັດການສະມາຊິກ' })
      }
    }
    else if (second === 'department') {
      if (third === 'departmentType') {
        list.push({ label: 'ພະແນກ', to: provBackTo })
        list.push({ label: 'ປະເພດພະແນກ / ຈັດການຂໍ້ມູນ' })
      }
      else if (third === 'departmentData') {
        list.push({ label: 'ພະແນກ', to: provBackTo })
        list.push({ label: 'ຂໍ້ມູນພະແນກ' })
      }
      else if (third === 'create') {
        list.push({ label: 'ພະແນກ', to: provBackTo })
        list.push({ label: 'ເພີ່ມພະນັກງານພະແນກ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ພະແນກ', to: provBackTo })
        list.push({ label: 'ແກ້ໄຂພະນັກງານພະແນກ' })
      }
      else {
        list.push({ label: 'ພະແນກ' })
      }
    }
    else if (second === 'sector') {
      list.push({ label: 'ພະແນກ', to: provBackTo })
      if (third === 'create') {
        list.push({ label: 'ຂະແໜງ', to: fourth ? `/rural/sector/${fourth}` : undefined })
        list.push({ label: 'ເພີ່ມພະນັກງານຂະແໜງ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ຂະແໜງ' })
        list.push({ label: 'ແກ້ໄຂພະນັກງານຂະແໜງ' })
      }
      else if (third === 'member') {
        list.push({ label: 'ຂະແໜງ', to: fourth ? `/rural/sector/${fourth}` : undefined })
        list.push({ label: 'ເລືອກສະມາຊິກຂະແໜງ' })
      }
      else {
        list.push({ label: 'ຂະແໜງ' })
      }
    }
    else if (second === 'city') {
      list.push({ label: 'ເມືອງ' })
    }
    else if (second === 'cityOffice') {
      list.push({ label: 'ເມືອງ', to: queryId ? `/rural/city/${queryId}` : undefined })
      if (third === 'create') {
        list.push({ label: 'ຫ້ອງການເມືອງ', to: fourth ? `/rural/cityOffice/${fourth}` : undefined })
        list.push({ label: 'ເພີ່ມພະນັກງານຫ້ອງການ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ຫ້ອງການເມືອງ' })
        list.push({ label: 'ແກ້ໄຂພະນັກງານຫ້ອງການ' })
      }
      else if (third === 'member') {
        list.push({ label: 'ຫ້ອງການເມືອງ', to: fourth ? `/rural/cityOffice/${fourth}` : undefined })
        list.push({ label: 'ເລືອກສະມາຊິກຫ້ອງການ' })
      }
      else {
        list.push({ label: 'ຫ້ອງການເມືອງ' })
      }
    }
    else if (second === 'cityUnit') {
      list.push({ label: 'ຫ້ອງການເມືອງ' })
      if (third === 'create') {
        list.push({ label: 'ໜ່ວຍງານ', to: fourth ? `/rural/cityUnit/${fourth}` : undefined })
        list.push({ label: 'ເພີ່ມພະນັກງານໜ່ວຍງານ' })
      }
      else if (third === 'update') {
        list.push({ label: 'ໜ່ວຍງານ' })
        list.push({ label: 'ແກ້ໄຂພະນັກງານໜ່ວຍງານ' })
      }
      else if (third === 'member') {
        list.push({ label: 'ໜ່ວຍງານ', to: fourth ? `/rural/cityUnit/${fourth}` : undefined })
        list.push({ label: 'ເລືອກສະມາຊິກໜ່ວຍງານ' })
      }
      else {
        list.push({ label: 'ໜ່ວຍງານ' })
      }
    }
    return list
  }

  // Reports routes
  if (root === 'reports') {
    list.push({ label: 'ລາຍງານ' })
    if (second === 'allMinistry') list.push({ label: 'ສະຖິຕິຂັ້ນສູນກາງ' })
    else if (second === 'allRural') list.push({ label: 'ສະຖິຕິຂັ້ນແຂວງ' })
    else if (second === 'allSystem') list.push({ label: 'ສະຖິຕິຂັ້ນເມືອງ' })
    else if (second === 'adminRural') list.push({ label: 'ລາຍງານ Admin ທ້ອງຖີ່ນ' })
    else if (second === 'ministry') list.push({ label: 'ລາຍງານກະຊວງ' })
    else if (second === 'rural') {
      if (third === 'sector') list.push({ label: 'ລາຍງານຂັ້ນເມືອງ' })
      else list.push({ label: 'ລາຍງານຂັ້ນຂະແໜງ' })
    }
    return list
  }

  return list
})
</script>

<template>
  <div
    v-if="breadcrumbs.length > 1"
    class="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-2xs"
  >
    <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-1.5 text-xs">
      <template v-for="(crumb, idx) in breadcrumbs" :key="idx">
        <UiIcon
          v-if="idx > 0"
          name="mdi-chevron-right"
          size="15"
          class="text-slate-300"
        />

        <NuxtLink
          v-if="crumb.to && idx < breadcrumbs.length - 1"
          :to="crumb.to"
          class="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-700"
        >
          <UiIcon v-if="idx === 0" name="mdi-home-outline" size="15" class="text-teal-600" />
          <span>{{ crumb.label }}</span>
        </NuxtLink>

        <span
          v-else-if="idx < breadcrumbs.length - 1"
          class="inline-flex items-center gap-1 px-1.5 py-0.5 font-medium text-slate-400"
        >
          {{ crumb.label }}
        </span>

        <span
          v-else
          class="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-semibold text-teal-700"
        >
          {{ crumb.label }}
        </span>
      </template>
    </nav>

    <button
      type="button"
      class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
      @click="router.back()"
    >
      <UiIcon name="mdi-arrow-left" size="14" />
      <span>ກັບຄືນ</span>
    </button>
  </div>
</template>
