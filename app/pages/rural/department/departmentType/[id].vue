<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { selectedProvince, selectedDepartment } = useRuralNav()

const id = computed(() => String(route.query.id || ''))
const pid = computed(() => String(route.query.pid || selectedProvince.value?.pid || ''))
const provinceId = computed(() => String(selectedProvince.value?.id || pid.value || id.value))

const hubCards = computed(() => [
  {
    title: 'ຈັດການຂະແໜງ',
    en: 'Provincial Sectors',
    desc: 'ເບິ່ງ, ເພີ່ມ, ແກ້ໄຂ ຂະແໜງ ແລະ ພະນັກງານໃນພະແນກ',
    icon: 'mdi-file-tree-outline',
    iconBg: 'bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white',
    to: `/rural/sector/${id.value}`,
  },
  {
    title: 'ຫ້ອງການເມືອງ',
    en: 'District / City Offices',
    desc: 'ຈັດການຫ້ອງການເມືອງ, ໜ່ວຍງານ ແລະ ສະມາຊິກຂັ້ນເມືອງ',
    icon: 'mdi-office-building-marker-outline',
    iconBg: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
    to: `/rural/cityOffice/data?id=${id.value}&pid=${pid.value}`,
  },
  {
    title: 'ຈັດການເມືອງ',
    en: 'Cities / Districts',
    desc: 'ຈັດການລາຍຊື່ເມືອງທັງໝົດພາຍໃນແຂວງ',
    icon: 'mdi-city-variant-outline',
    iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
    to: `/rural/city/data?id=${provinceId.value}&pid=${pid.value}`,
  },
])
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="department" />

    <UiPageHeader
      :title="selectedDepartment?.title ? `ຈັດການຂໍ້ມູນ: ${selectedDepartment.title}` : 'ຈັດການຂໍ້ມູນຂອງພະແນກ'"
      subtitle="Select a local administrative unit to manage — ເລືອກໝວດຂໍ້ມູນເພື່ອຈັດການ"
      icon="mdi-domain"
    />

    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(card, idx) in hubCards"
        :key="idx"
        class="tw-card group flex cursor-pointer flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg"
        @click="router.push(card.to)"
      >
        <div>
          <div class="mb-4 flex items-center justify-between">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl transition" :class="card.iconBg">
              <UiIcon :name="card.icon" size="26" />
            </div>
            <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
              {{ card.en }}
            </span>
          </div>
          <h2 class="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition">
            {{ card.title }}
          </h2>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-500">
            {{ card.desc }}
          </p>
        </div>

        <div class="mt-5 flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <span>ເຂົ້າຈັດການຂໍ້ມູນ</span>
          <UiIcon name="mdi-arrow-right" size="16" class="transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </div>
  </div>
</template>
