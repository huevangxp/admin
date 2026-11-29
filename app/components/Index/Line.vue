<script setup lang="ts">
const ministryStore = useMinistryStore()
const provinceStore = useProvinceStore()
const userStore = useUserStore()

const lists = [
  {
    icon: 'mdi-bank',
    title: 'ຈັດການຂໍ້ມູນກະຊວງ ແລະ ອົງການທຽບເທົ່າ',
    to: '/dashboard/dataMinistry',
  },
  {
    icon: 'mdi-home-city-outline',
    title: 'ຈັດການຂໍ້ມູນແຂວງ ແລະ ພະແນກ',
    to: '/dashboard/dataRarul',
  },
  {
    icon: 'mdi-account-multiple-plus',
    title: 'ຈັດການຂໍ້ມູນສະມາຊິກທີ່ປະກອບກົງຈັກ',
    to: '/dashboard/member',
  },
  {
    icon: 'mdi-account',
    title: 'ຈັດການຂໍ້ມູນສິດທິການໃຊ້ລະບົບ',
    to: '/dashboard/role',
  },
]

onMounted(() => {
  ministryStore.getMinistry()
  provinceStore.getProvince()
  userStore.getAdmin()
})
</script>

<template>
  <div class="w-full">
    <h1 class="mb-8 text-2xl font-bold text-slate-800">ຈັດການຂໍ້ມູນພື້ນຖານ</h1>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="(item, index) in lists"
        :key="index"
        :to="item.to"
        class="tw-card flex flex-col justify-between p-5 transition hover:border-primary hover:shadow-md"
      >
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UiIcon :name="item.icon" size="26" />
          </div>
          <span class="text-base font-bold text-slate-800">{{ item.title }}</span>
        </div>
        <div class="mt-4 pl-14 text-sm text-slate-400">
          ເຂົ້າເບີ່ງລາຍລະອຽດ
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
