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
import { ref, nextTick } from 'vue'
import { AgGridVue } from 'ag-grid-vue3'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-alpine.css'
import type { ColDef, GridReadyEvent, GridApi, GridOptions } from 'ag-grid-community'
import { TreeStore, type TreeItem } from '../types/TreeStore.type'

// Импортируем модули AgGrid Enterprise
import 'ag-grid-enterprise'

// Исходные данные
const initialItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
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
  columnDefs: [],
  getDataPath,
  defaultColDef: {
    flex: 1,
    resizable: true,
    sortable: true,
  },
  autoGroupColumnDef: {
    headerName: 'Дерево элементов',
    minWidth: 300,
    cellRendererParams: {
      suppressCount: true,
    },
  },
  treeData: true,
  animateRows: true,
  groupDefaultExpanded: 1,
  suppressRowClickSelection: true,
})

// Инициализация TreeStore
const treeStore = new TreeStore(initialItems)
const rowData = ref<TreeItem[]>(treeStore.getAll())
const gridApi = ref<GridApi | null>(null)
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
    headerName: '№ п/п',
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
    filter: true,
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
    width: 140,
    valueGetter: (params) => {
      if (!params.data) return ''
      return treeStore.isGroup(params.data.id) ? 'Группа' : 'Элемент'
    },
    // eslint-disable-next-line
    cellRenderer: (params: any) => {
      const span = document.createElement('span')
      const isGroup = treeStore.isGroup(params.data.id)

      span.textContent = isGroup ? 'Группа' : 'Элемент'
      span.style.padding = '2px 8px'
      span.style.borderRadius = '8px'
      span.style.background = isGroup ? '#e6f4ff' : '#f6ffed'
      span.style.color = isGroup ? '#1677ff' : '#389e0d'

      return span
    },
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

// Конфигурация группировки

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

// Обработчик готовности грида
const onGridReady = (params: GridReadyEvent) => {
  gridApi.value = params.api
  params.api.sizeColumnsToFit()
}

// Обновление данных в гриде
const refreshGrid = () => {
  rowData.value = [...treeStore.getAll()]

  nextTick(() => {
    gridApi.value?.refreshClientSideRowModel('group')
    gridApi.value?.refreshCells({ force: true })
  })
}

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
  if (confirm('Удалить элемент и все его дочерние элементы?')) {
    try {
      treeStore.removeItem(id)
      refreshGrid()
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Ошибка удаления')
    }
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

<style scoped>
.tree-grid-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.controls {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.grid-container {
  flex: 1;
  min-height: 800px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  margin: 0 5px;
  font-size: 16px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 24px;
  border-radius: 8px;
  min-width: 400px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 24px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}
</style>
