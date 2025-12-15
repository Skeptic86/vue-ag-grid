import { ref, nextTick } from 'vue'
import type { GridApi } from 'ag-grid-community'
import type { TreeItem, TreeStore } from '@/types/TreeStore/TreeStore.type'

export function useTreeGrid(treeStore: TreeStore) {
  const rowData = ref<TreeItem[]>(treeStore.getAll())
  const gridApi = ref<GridApi | null>(null)

  const refreshGrid = async () => {
    rowData.value = [...treeStore.getAll()]
    await nextTick()
    gridApi.value?.refreshClientSideRowModel('group')
  }

  return {
    rowData,
    gridApi,
    refreshGrid,
  }
}
