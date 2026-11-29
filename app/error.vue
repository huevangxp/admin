<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const pageNotFound = '404 Not Found'
const otherError = 'An error occurred'

const title = computed(() =>
  props.error?.statusCode === 404 ? pageNotFound : otherError,
)

useHead({
  title,
})

function handleClearError() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
    <div class="tw-card max-w-md w-full p-8 text-center">
      <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
        <UiIcon name="mdi-alert-circle-outline" size="32" />
      </div>
      <h1 class="mb-2 text-2xl font-bold text-slate-800">
        {{ title }}
      </h1>
      <p class="mb-6 text-sm text-slate-500">
        {{ error?.statusMessage || error?.message || '' }}
      </p>
      <button type="button" class="tw-btn-primary" @click="handleClearError">
        Home page
      </button>
    </div>
  </div>
</template>
