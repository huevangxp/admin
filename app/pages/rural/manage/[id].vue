<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()

const headers: DataTableHeader[] = [
  { title: 'ID', key: 'id' },
  { title: 'Image', key: 'image' },
  { title: 'Name', key: 'name' },
  { title: 'Last Name', key: 'lastname' },
  { title: 'Position', key: 'position' },
  { title: 'Status', key: 'status' },
  { title: 'ຈັດການ', key: 'actions' },
]

const items = ref([
  {
    id: '11',
    image: 'https://example.com/image.jpg',
    name: 'John',
    lastname: 'Doe',
    position: 'Developer',
    status: 'Active',
  },
  {
    id: '22',
    image: 'https://example.com/image2.jpg',
    name: 'Jane',
    lastname: 'Doe',
    position: 'Designer',
    status: 'Inactive',
  },
])

function moveDepartment(_event: Event, { item }: { item: any }) {
  if (!item?.id) {
    alert('no id')
    return
  }
  router.push(`/rural/detail/${item.id}`)
}

function editItem(_item: Record<string, any>) {
  // Handle edit button click for the given item
}

function deleteItem(_item: Record<string, any>) {
  // Handle delete button click for the given item
}
</script>

<template>
  <div class="p-4 sm:p-6">
    <UiDataTable :headers="headers" :items="items" @click:row="moveDepartment">
      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="tw-btn-icon text-blue-600 hover:bg-blue-50"
            @click.stop="editItem(item)"
          >
            <UiIcon name="mdi-pencil" size="18" />
          </button>
          <button
            type="button"
            class="tw-btn-ghost text-red-600 hover:bg-red-50"
            @click.stop="deleteItem(item)"
          >
            Delete
          </button>
        </div>
      </template>
    </UiDataTable>
  </div>
</template>
