<template>
  <div class="tree-grid-container">
    <div class="controls">
      <button @click="addNewItem" class="btn btn-primary">Добавить элемент</button>
      <button @click="refreshGrid" class="btn btn-secondary">Обновить</button>
    </div>

    <div class="grid-container ag-theme-alpine" style="height: 100%; width: 100%">
      <ag-grid-vue
        class="ag-theme-alpine"
        style="height: 100%; width: 100%"
        :rowData="rowData"
        :columnDefs="columnDefs"
        :autoGroupColumnDef="autoGroupColumnDef"
        :defaultColDef="defaultColDef"
        :gridOptions="gridOptions"
      />
    </div>

    <!-- Модальное окно для добавления/редактирования -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">
        <h3>{{ modalMode === 'add' ? 'Добавить элемент' : 'Редактировать элемент' }}</h3>
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>ID:</label>
            <input v-model="formData.id" :disabled="modalMode === 'edit'" required />
          </div>
          <div class="form-group">
            <label>Parent ID:</label>
            <select v-model="formData.parent">
              <option :value="null">Корневой элемент</option>
              <option v-for="item in rowData" :key="item.id" :value="item.id">
                {{ item.id }} - {{ item.label }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>Label:</label>
            <input v-model="formData.label" required />
          </div>

          <div class="modal-actions">
            <button type="submit" class="btn btn-primary">
              {{ modalMode === 'add' ? 'Добавить' : 'Обновить' }}
            </button>
            <button type="button" @click="showModal = false" class="btn btn-secondary">
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import './TreeGrid.styles.css'
import { AgGridVue } from 'ag-grid-vue3'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import type { ColDef, GridOptions } from 'ag-grid-community'
import { TreeStore, type TreeItem } from '../../types/TreeStore/TreeStore.type'

// Импортируем модули AgGrid Enterprise
import 'ag-grid-enterprise'
import { useTreeGrid } from '@/hooks/useTreeGrid'
import { ref } from 'vue'
import CategoryCell from '../CategoryCell/CategoryCell.vue'

// Исходные данные
const initialItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Группа A' },
  { id: '91064cee', parent: 1, label: 'Группа B' },
  { id: 3, parent: 1, label: 'Элемент A' },
  { id: 4, parent: '91064cee', label: 'Группа C' },
  { id: 5, parent: '91064cee', label: 'Элемент B' },
  { id: 6, parent: '91064cee', label: 'Элемент C' },
  { id: 7, parent: 4, label: 'Элемент D' },
  { id: 8, parent: 4, label: 'Элемент E' },
]

const getDataPath = (data: TreeItem) => {
  const path: string[] = []
  let current: TreeItem | undefined = data

  while (current) {
    path.unshift(current.label)
    current = current.parent !== null ? treeStore.getItem(current.parent) : undefined
  }

  return path
}

const gridOptions = ref<GridOptions>({
  rowModelType: 'clientSide',
  treeData: true,
  animateRows: true,
  groupDefaultExpanded: 1,
  suppressRowClickSelection: true,
  getDataPath,
  getRowId: (params) => String(params.data.id),
})

// Инициализация TreeStore
const treeStore = new TreeStore(initialItems)
const { rowData, refreshGrid } = useTreeGrid(treeStore)
const showModal = ref(false)
const modalMode = ref<'add' | 'edit'>('add')
const selectedItemId = ref<string | number | null>(null)

const formData = ref<TreeItem>({
  id: '',
  parent: null as string | number | null,
  label: '',
})

// Определение колонок
const columnDefs = ref<ColDef[]>([
  {
    headerName: '№',
    valueGetter: 'node.rowIndex + 1',
    width: 80,
    pinned: 'left',
    sortable: true,
  },
  {
    field: 'id',
    headerName: 'ID',
    width: 150,
    sortable: true,
    valueFormatter: (p) => String(p.value ?? ''),
  },
  {
    field: 'label',
    headerName: 'Наименование',
    width: 200,
    sortable: true,
    filter: true,
  },
  {
    headerName: 'Категория',
    cellRenderer: CategoryCell,
    // eslint-disable-next-line
    cellRendererParams: (params: any) => ({
      isGroup: treeStore.isGroup(params.data.id),
    }),
  },
  {
    headerName: 'Действия',
    width: 200,
    pinned: 'right',
    // eslint-disable-next-line
    cellRenderer: (params: any) => {
      const container = document.createElement('div')
      container.className = 'action-buttons'

      const editBtn = document.createElement('button')
      editBtn.textContent = '✏️'
      editBtn.className = 'btn-icon'
      editBtn.onclick = () => editItem(params.data.id)

      const deleteBtn = document.createElement('button')
      deleteBtn.textContent = '🗑️'
      deleteBtn.className = 'btn-icon'
      deleteBtn.onclick = () => deleteItem(params.data.id)

      container.appendChild(editBtn)
      container.appendChild(deleteBtn)
      return container
    },
  },
])

const autoGroupColumnDef = ref<ColDef>({
  headerName: 'Дерево элементов',
  minWidth: 300,
  cellRendererParams: {
    suppressCount: true,
  },
})

const defaultColDef = ref<ColDef>({
  flex: 1,
  resizable: true,
  sortable: true,
})

// Обновление данных в гриде

// Добавление нового элемента
const addNewItem = () => {
  modalMode.value = 'add'
  formData.value = {
    id: '',
    parent: null,
    label: '',
  }
  showModal.value = true
}

// Редактирование элемента
const editItem = (id: string | number) => {
  const item = treeStore.getItem(id)
  if (item) {
    modalMode.value = 'edit'
    selectedItemId.value = id
    formData.value = {
      id: item.id,
      parent: item.parent,
      label: item.label || '',
    }
    showModal.value = true
  }
}

// Удаление элемента
const deleteItem = (id: string | number) => {
  try {
    treeStore.removeItem(id)
    refreshGrid()
  } catch (error) {
    alert(error instanceof Error ? error.message : 'Ошибка удаления')
  }
}

// Обработка формы
const handleSubmit = () => {
  try {
    if (modalMode.value === 'add') {
      treeStore.addItem({
        ...formData.value,
        id: isNaN(Number(formData.value.id)) ? formData.value.id : Number(formData.value.id),
      })
    } else {
      treeStore.updateItem({
        ...formData.value,
        id: selectedItemId.value!,
      })
    }

    showModal.value = false
    refreshGrid()
  } catch (error) {
    alert(error instanceof Error ? error.message : 'Ошибка операции')
  }
}
</script>
