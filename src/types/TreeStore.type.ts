// types.ts
export interface TreeItem {
  id: string | number
  parent: string | number | null
  label: string
}

// TreeStore.ts
export class TreeStore {
  private items: TreeItem[]
  private itemsMap: Map<string | number, TreeItem>
  private childrenMap: Map<string | number, TreeItem[]>
  private parentMap: Map<string | number, string | number | null>

  constructor(items: TreeItem[]) {
    this.items = [...items]
    this.itemsMap = new Map()
    this.childrenMap = new Map()
    this.parentMap = new Map()

    this.buildMaps()
  }

  private buildMaps(): void {
    // Очищаем мапы
    this.itemsMap.clear()
    this.childrenMap.clear()
    this.parentMap.clear()

    // Заполняем itemsMap и parentMap
    this.items.forEach((item) => {
      this.itemsMap.set(item.id, item)
      this.parentMap.set(item.id, item.parent)
    })

    // Заполняем childrenMap
    this.items.forEach((item) => {
      if (item.parent !== null) {
        const children = this.childrenMap.get(item.parent) || []
        children.push(item)
        this.childrenMap.set(item.parent, children)
      }
    })
  }

  // 1. Возвращает изначальный массив элементов
  getAll(): TreeItem[] {
    return [...this.items]
  }

  // 2. Возвращает объект элемента по id
  getItem(id: string | number): TreeItem | undefined {
    return this.itemsMap.get(id)
  }

  // 3. Возвращает прямых дочерних элементов
  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id) || []
  }

  // 4. Возвращает всех дочерних элементов (рекурсивно)
  getAllChildren(id: string | number): TreeItem[] {
    const result: TreeItem[] = []

    const collectChildren = (parentId: string | number): void => {
      const children = this.getChildren(parentId)
      children.forEach((child) => {
        result.push(child)
        collectChildren(child.id)
      })
    }

    collectChildren(id)
    return result
  }

  // 5. Возвращает всех родителей элемента (снизу вверх)
  getAllParents(id: string | number): TreeItem[] {
    const result: TreeItem[] = []
    let currentId: string | number | null = id

    // Сначала добавляем сам элемент
    const item = this.getItem(id)
    if (item) {
      result.push(item)
    }

    // Затем добавляем всех родителей
    while (currentId !== null) {
      const parentId = this.parentMap.get(currentId)
      if (parentId !== null && parentId !== undefined) {
        const parent = this.getItem(parentId)
        if (parent) {
          result.push(parent)
        }
        currentId = parentId
      } else {
        currentId = null
      }
    }

    return result
  }

  // 6. Добавляет новый элемент
  addItem(item: TreeItem): void {
    // Проверяем, существует ли уже элемент с таким id
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Item with id ${item.id} already exists`)
    }

    // Проверяем существование родителя (если parent не null)
    if (item.parent !== null && !this.itemsMap.has(item.parent)) {
      throw new Error(`Parent with id ${item.parent} not found`)
    }

    this.items.push(item)
    this.itemsMap.set(item.id, item)
    this.parentMap.set(item.id, item.parent)

    // Обновляем childrenMap для родителя
    if (item.parent !== null) {
      const children = this.childrenMap.get(item.parent) || []
      children.push(item)
      this.childrenMap.set(item.parent, children)
    }

    // Инициализируем запись в childrenMap для нового элемента
    if (!this.childrenMap.has(item.id)) {
      this.childrenMap.set(item.id, [])
    }
  }

  // 7. Удаляет элемент и всех его потомков
  removeItem(id: string | number): void {
    const item = this.getItem(id)
    if (!item) {
      throw new Error(`Item with id ${id} not found`)
    }

    // Получаем всех потомков для удаления
    const allChildren = this.getAllChildren(id)
    const idsToRemove = [id, ...allChildren.map((child) => child.id)]

    // Удаляем из всех структур
    idsToRemove.forEach((itemId) => {
      // Удаляем из items массива
      const index = this.items.findIndex((item) => item.id === itemId)
      if (index !== -1) {
        this.items.splice(index, 1)
      }

      // Удаляем из maps
      this.itemsMap.delete(itemId)
      this.childrenMap.delete(itemId)
      this.parentMap.delete(itemId)
    })

    // Обновляем childrenMap для всех элементов
    // (удаляем ссылки на удаленные элементы)
    this.childrenMap.forEach((children, parentId) => {
      const filteredChildren = children.filter((child) => !idsToRemove.includes(child.id))
      if (filteredChildren.length === 0) {
        this.childrenMap.delete(parentId)
      } else {
        this.childrenMap.set(parentId, filteredChildren)
      }
    })
  }

  // 8. Обновляет элемент
  updateItem(updatedItem: TreeItem): void {
    const existingItem = this.getItem(updatedItem.id)
    if (!existingItem) {
      throw new Error(`Item with id ${updatedItem.id} not found`)
    }

    // Если изменился parent, нужно обновить структуры
    const oldParent = existingItem.parent
    const newParent = updatedItem.parent

    if (oldParent !== newParent) {
      // Удаляем из старого родителя
      if (oldParent !== null) {
        const oldParentChildren = this.childrenMap.get(oldParent) || []
        const filtered = oldParentChildren.filter((child) => child.id !== updatedItem.id)
        this.childrenMap.set(oldParent, filtered)
      }

      // Добавляем к новому родителю
      if (newParent !== null) {
        const newParentChildren = this.childrenMap.get(newParent) || []
        newParentChildren.push(updatedItem)
        this.childrenMap.set(newParent, newParentChildren)
      }

      // Обновляем parentMap
      this.parentMap.set(updatedItem.id, newParent)
    }

    // Обновляем сам элемент
    const index = this.items.findIndex((item) => item.id === updatedItem.id)
    if (index !== -1) {
      this.items[index] = { ...this.items[index], ...updatedItem }
    }

    if (this.items[index]) {
      this.itemsMap.set(updatedItem.id, this.items[index])
    }
  }

  // Дополнительный метод для получения корневых элементов
  getRootItems(): TreeItem[] {
    return this.items.filter((item) => item.parent === null)
  }

  // Дополнительный метод для проверки существования элемента
  hasItem(id: string | number): boolean {
    return this.itemsMap.has(id)
  }

  isGroup(id: string | number): boolean {
    const children = this.childrenMap.get(id)
    return !!children && children.length > 0
  }
}
