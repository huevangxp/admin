<script setup lang="ts">
interface TimelineEvent {
  id: number
  text: string | null
  time: string
}

const route = useRoute()
const router = useRouter()

const events = ref<TimelineEvent[]>([])
const input = ref<string | null>(null)
const nonce = ref(0)
const profile = useCookie<string | null>('profile')

const id = computed(() => route.params.id)
const timeline = computed(() => events.value.slice().reverse())

function comment() {
  if (!input.value?.trim()) return
  const time = new Date().toTimeString()
  events.value.push({
    id: nonce.value++,
    text: input.value.trim(),
    time: time.replace(
      /:\d{2}\sGMT-\d{4}\s\((.*)\)/,
      (_match, contents: string) => {
        return ` ${contents
          .split(' ')
          .map(v => v.charAt(0))
          .join('')}`
      },
    ),
  })
  input.value = null
}
</script>

<template>
  <div class="space-y-6" :data-id="id">
    <UiPageHeader
      title="ປະຫວັດ ແລະ ລາຍລະອຽດພະນັກງານ"
      subtitle="Personnel Profile &amp; Activity History"
      icon="mdi-account-tie-outline"
      :breadcrumbs="[
        { label: 'ກົມຈັດຕັ້ງຂັ້ນສູນກາງ', to: '/ministry' },
        { label: 'ລາຍລະອຽດພະນັກງານ' },
      ]"
    >
      <template #actions>
        <button type="button" class="tw-btn-ghost border border-slate-200 bg-white" @click="router.back()">
          <UiIcon name="mdi-arrow-left" size="18" />
          <span>ກັບຄືນ</span>
        </button>
      </template>
    </UiPageHeader>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left Profile Card -->
      <div class="space-y-5 lg:col-span-5">
        <div class="tw-card overflow-hidden">
          <div class="relative h-28 bg-gradient-to-r from-[#0F172A] via-[#0F766E] to-[#0D9488]">
            <span class="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold text-white">
              <span class="h-1.5 w-1.5 rounded-full bg-white" />
              ປະຕິບັດໜ້າທີ່
            </span>
          </div>

          <div class="px-6 pb-6">
            <div class="relative -mt-14 mb-4 flex items-end gap-4">
              <img
                src="/huevang.jpeg"
                alt="profile"
                class="h-28 w-28 rounded-2xl border-4 border-white object-cover shadow-md"
              >
              <div class="pb-1">
                <h2 class="text-lg font-bold text-slate-900">Mr. huevang</h2>
                <span class="mt-1 inline-flex items-center rounded-lg bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
                  ຫົວໜ້າກົມປານຊາການ
                </span>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div class="rounded-xl bg-slate-50 p-3">
                <p class="text-[11px] font-semibold text-slate-400">ເບີໂທລະສັບ</p>
                <p class="mt-0.5 font-semibold text-slate-800">020 78849378</p>
              </div>
              <div class="rounded-xl bg-slate-50 p-3">
                <p class="text-[11px] font-semibold text-slate-400">ສັງກັດ</p>
                <p class="mt-0.5 font-semibold text-slate-800">ຂັ້ນສູນກາງ / ກະຊວງ</p>
              </div>
            </div>
          </div>
        </div>

        <div class="tw-card space-y-4 p-6 text-sm text-slate-700">
          <div>
            <h3 class="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <UiIcon name="mdi-map-marker-outline" size="16" color="text-primary" />
              <span>ທີ່ຢູ່</span>
            </h3>
            <p class="mt-1.5 leading-relaxed text-slate-600">
              ນະຄອນຫຼວງວຽງຈັນ, ສປປ ລາວ
            </p>
          </div>
          <hr class="border-slate-100">
          <div>
            <h3 class="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <UiIcon name="mdi-card-account-details-outline" size="16" color="text-primary" />
              <span>ປະຫວັດຫຍໍ້</span>
            </h3>
            <p class="mt-1.5 leading-relaxed text-slate-600">
              ຂໍ້ມູນປະຫວັດການປະຕິບັດໜ້າທີ່ ແລະ ການເຄື່ອນໄຫວວຽກງານໃນກົງຈັກການຈັດຕັ້ງລັດ.
            </p>
          </div>
        </div>
      </div>

      <!-- Right Vertical Activity Timeline -->
      <div class="lg:col-span-7">
        <div class="tw-card p-6">
          <h3 class="mb-5 flex items-center gap-2 text-base font-bold text-slate-900">
            <UiIcon name="mdi-timeline-clock-outline" size="20" color="text-primary" />
            <span>ປະຫວັດການເຄື່ອນໄຫວ (Activity Timeline)</span>
          </h3>

          <div class="border-l-2 border-teal-500/30 pl-6 space-y-6">
            <!-- Add Timeline Activity -->
            <div class="relative">
              <span class="absolute -left-[43px] top-1 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-teal-600 bg-white shadow-xs">
                <img :src="profile || '/logo.png'" alt="avatar" class="h-full w-full object-cover">
              </span>

              <div class="flex items-center gap-2">
                <input
                  v-model="input"
                  type="text"
                  class="tw-input"
                  placeholder="ບັນທຶກກິດຈະກຳ ຫຼື ການຍົກຍ້າຍຕຳແໜ່ງ..."
                  @keydown.enter.prevent="comment"
                >
                <button type="button" class="tw-btn-primary shrink-0" @click="comment">
                  <UiIcon name="mdi-plus-circle-outline" size="18" />
                  <span>ເພີ່ມ</span>
                </button>
              </div>
            </div>

            <UiEmptyState
              v-if="timeline.length === 0"
              icon="mdi-history"
              title="ຍັງບໍ່ມີບັນທຶກການເຄື່ອນໄຫວ"
              description="ເພີ່ມບັນທຶກການເຄື່ອນໄຫວ ຫຼື ປະຫວັດການແຕ່ງຕັ້ງໃໝ່ໄດ້ຂ້າງເທິງ"
            />

            <div v-for="event in timeline" :key="event.id" class="relative">
              <span class="absolute -left-[31px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white bg-teal-600 shadow-xs" />
              <div class="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:bg-white hover:shadow-xs">
                <div class="flex items-start gap-3">
                  <span class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <UiIcon name="mdi-check-decagram-outline" size="18" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="font-semibold text-slate-800 break-words">{{ event.text }}</p>
                    <p class="mt-1 text-xs text-slate-400">{{ event.time }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
