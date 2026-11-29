<script setup lang="ts">
const props = withDefaults(defineProps<{
  header?: string | string[]
  worksheet?: string
  fetch?: () => Promise<Record<string, any>[] | undefined> | Record<string, any>[] | undefined
  data?: Record<string, any>[]
  name?: string
  beforeFinish?: () => void
}>(), {
  worksheet: 'Sheet1',
  name: 'export.xls',
})

const emit = defineEmits<{
  (e: 'before-finish'): void
}>()

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function handleDownload() {
  try {
    const rows = props.fetch ? await props.fetch() : props.data
    if (!rows || !rows.length) return

    const columns = Object.keys(rows[0] || {})
    const headerLines = Array.isArray(props.header)
      ? props.header
      : props.header
        ? [props.header]
        : []

    let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8" /></head><body><table border="1">`

    for (const line of headerLines) {
      html += `<tr><th colspan="${columns.length}">${escapeHtml(line)}</th></tr>`
    }

    html += '<thead><tr>'
    for (const col of columns) {
      html += `<th>${escapeHtml(col)}</th>`
    }
    html += '</tr></thead><tbody>'

    for (const row of rows) {
      html += '<tr>'
      for (const col of columns) {
        html += `<td>${escapeHtml(row[col])}</td>`
      }
      html += '</tr>'
    }

    html += '</tbody></table></body></html>'

    const blob = new Blob(['\uFEFF' + html], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = props.name || 'export.xls'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    props.beforeFinish?.()
    emit('before-finish')
  }
  catch (err) {
    console.error('Excel export failed:', err)
  }
}
</script>

<template>
  <span class="inline-block" @click="handleDownload">
    <slot />
  </span>
</template>
