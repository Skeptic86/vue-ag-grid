import { TreeStore, type TreeItem } from './TreeStore.type'

describe('TreeStore', () => {
  let items: TreeItem[]
  let store: TreeStore

  beforeEach(() => {
    items = [
      { id: 1, parent: null, label: 'Root A' },
      { id: 2, parent: 1, label: 'Child A1' },
      { id: 3, parent: 1, label: 'Child A2' },
      { id: 4, parent: 2, label: 'Child A1-1' },
    ]
    store = new TreeStore(items)
  })

  test('getAll возвращает все элементы', () => {
    expect(store.getAll()).toHaveLength(4)
  })

  test('getItem возвращает элемент по id', () => {
    expect(store.getItem(2)?.label).toBe('Child A1')
    expect(store.getItem(999)).toBeUndefined()
  })

  test('getChildren возвращает прямых детей', () => {
    expect(store.getChildren(1)).toHaveLength(2)
    expect(store.getChildren(2)).toHaveLength(1)
    expect(store.getChildren(3)).toHaveLength(0)
  })

  test('getAllChildren возвращает всех потомков рекурсивно', () => {
    const allChildren = store.getAllChildren(1)
    expect(allChildren.map((c) => c.id)).toEqual([2, 4, 3])
  })

  test('getAllParents возвращает элемент и всех родителей снизу вверх', () => {
    const parents = store.getAllParents(4)
    expect(parents.map((p) => p.id)).toEqual([4, 2, 1])
  })

  test('addItem добавляет новый элемент', () => {
    const newItem: TreeItem = { id: 5, parent: 1, label: 'Child A3' }
    store.addItem(newItem)
    expect(store.getItem(5)).toEqual(newItem)
    expect(store.getChildren(1).map((c) => c.id)).toContain(5)
  })

  test('addItem выбрасывает ошибку при дубликате id', () => {
    const duplicate: TreeItem = { id: 1, parent: null, label: 'Duplicate' }
    expect(() => store.addItem(duplicate)).toThrow(/already exists/)
  })

  test('removeItem удаляет элемент и всех потомков', () => {
    store.removeItem(2)
    expect(store.getItem(2)).toBeUndefined()
    expect(store.getItem(4)).toBeUndefined()
    expect(store.getChildren(1).map((c) => c.id)).toEqual([3])
  })

  test('updateItem обновляет элемент и меняет родителя', () => {
    const updated: TreeItem = { id: 3, parent: 2, label: 'Moved Child' }
    store.updateItem(updated)
    expect(store.getItem(3)?.parent).toBe(2)
    expect(store.getChildren(1).map((c) => c.id)).not.toContain(3)
    expect(store.getChildren(2).map((c) => c.id)).toContain(3)
  })

  test('getRootItems возвращает только корневые элементы', () => {
    expect(store.getRootItems().map((r) => r.id)).toEqual([1])
  })

  test('hasItem проверяет существование элемента', () => {
    expect(store.hasItem(1)).toBe(true)
    expect(store.hasItem(999)).toBe(false)
  })

  test('isGroup возвращает true для элементов с детьми', () => {
    expect(store.isGroup(1)).toBe(true)
    expect(store.isGroup(3)).toBe(false)
  })
})
