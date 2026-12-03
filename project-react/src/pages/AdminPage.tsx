import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import type {
  ActionState,
  Product,
  ProductCreate,
  RequestState,
} from '../types'
import { formatPrice } from '../utils/format'

export default function AdminPage() {
  const [productsState, setProductsState] = useState<RequestState<Product[]>>({
    status: 'loading',
  })
  const [saveState, setSaveState] = useState<ActionState<Product>>({
    status: 'idle',
  })
  const [deleteState, setDeleteState] = useState<ActionState<number>>({
    status: 'idle',
  })

  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [validationError, setValidationError] = useState('')

  const [reloadKey, setReloadKey] = useState(0)

  const reloadProducts = useCallback(() => {
    setProductsState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function fetchProducts() {
      try {
        const resp = await api.get<Product[]>('/products', {
          params: { skip: 0, limit: 100 },
        })
        if (active) {
          setProductsState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setProductsState({
            status: 'error',
            error: getApiErrorMessage(
              error,
              'Не удалось загрузить список товаров',
            ),
          })
        }
      }
    }
    void fetchProducts()
    return () => {
      active = false
    }
  }, [reloadKey])

  function resetForm() {
    setEditingId(null)
    setName('')
    setDescription('')
    setPrice('')
    setStock('')
    setValidationError('')
  }

  function startEdit(product: Product) {
    setEditingId(product.id)
    setName(product.name)
    setDescription(product.description)
    setPrice(String(product.price))
    setStock(String(product.stock))
    setValidationError('')
    setSaveState({ status: 'idle' })
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setValidationError('')

    const trimmedName = name.trim()
    const parsedPrice = Number(price)
    const parsedStock = Number(stock)

    if (trimmedName.length < 1 || trimmedName.length > 100) {
      setValidationError('Название должно содержать от 1 до 100 символов')
      return
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setValidationError('Цена должна быть больше 0')
      return
    }
    if (
      Number.isNaN(parsedStock) ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setValidationError('Остаток на складе должен быть целым числом >= 0')
      return
    }

    const payload: ProductCreate = {
      name: trimmedName,
      description: description.trim(),
      price: parsedPrice,
      stock: parsedStock,
    }

    setSaveState({ status: 'loading' })
    try {
      if (editingId !== null) {
        const resp = await api.put<Product>(`/products/${editingId}`, payload)
        setSaveState({ status: 'success', data: resp.data })
      } else {
        const resp = await api.post<Product>('/products', payload)
        setSaveState({ status: 'success', data: resp.data })
      }
      resetForm()
      reloadProducts()
    } catch (error) {
      setSaveState({
        status: 'error',
        error: getApiErrorMessage(error, 'Не удалось сохранить товар'),
      })
    }
  }

  async function handleDelete(productId: number) {
    setDeleteState({ status: 'loading' })
    try {
      await api.delete(`/products/${productId}`)
      setDeleteState({ status: 'success', data: productId })
      if (editingId === productId) {
        resetForm()
      }
      reloadProducts()
    } catch (error) {
      setDeleteState({
        status: 'error',
        error: getApiErrorMessage(error, 'Не удалось удалить товар'),
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Управление товарами</h1>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="border border-gray-300 p-4 flex flex-col gap-3 max-w-xl"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold">
            {editingId !== null
              ? `Редактировать товар #${editingId}`
              : 'Добавить товар'}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm underline cursor-pointer"
            >
              Отмена
            </button>
          )}
        </div>

        <div>
          <label className="block text-sm">Название *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название товара"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm">Цена *</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="19990"
              className="mt-1 w-full border border-gray-400 p-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm">Остаток *</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="10"
              className="mt-1 w-full border border-gray-400 p-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm">Описание</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание товара"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
        </div>

        {validationError && (
          <p className="text-sm text-red-600">{validationError}</p>
        )}

        {saveState.status === 'error' && (
          <p className="text-sm text-red-600">{saveState.error}</p>
        )}

        {saveState.status === 'success' && (
          <p className="text-sm text-green-700">
            Товар «{saveState.data.name}» сохранён
          </p>
        )}

        <button
          type="submit"
          disabled={saveState.status === 'loading'}
          className="bg-blue-500 text-white px-4 py-2 text-sm hover:bg-blue-600 disabled:bg-gray-300 w-fit cursor-pointer"
        >
          {saveState.status === 'loading'
            ? 'Сохранение...'
            : editingId !== null
              ? 'Сохранить'
              : 'Создать'}
        </button>
      </form>

      {deleteState.status === 'loading' && (
        <LoadingState text="Удаление товара..." />
      )}
      {deleteState.status === 'error' && (
        <ErrorState message={deleteState.error} />
      )}
      {deleteState.status === 'success' && (
        <div className="border border-green-500 bg-green-100 p-3 text-sm text-green-800">
          Товар #{deleteState.data} удалён
        </div>
      )}

      {productsState.status === 'loading' && (
        <LoadingState text="Загрузка товаров..." />
      )}

      {productsState.status === 'error' && (
        <ErrorState
          message={productsState.error}
          onRetry={reloadProducts}
        />
      )}

      {productsState.status === 'success' && (
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border border-gray-300 p-2">ID</th>
              <th className="border border-gray-300 p-2">Название</th>
              <th className="border border-gray-300 p-2">Цена</th>
              <th className="border border-gray-300 p-2">Остаток</th>
              <th className="border border-gray-300 p-2">Действия</th>
            </tr>
          </thead>
          <tbody>
            {productsState.data.map((product) => (
              <tr key={product.id}>
                <td className="border border-gray-300 p-2">{product.id}</td>
                <td className="border border-gray-300 p-2">{product.name}</td>
                <td className="border border-gray-300 p-2">
                  {formatPrice(product.price)}
                </td>
                <td className="border border-gray-300 p-2">{product.stock}</td>
                <td className="border border-gray-300 p-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="border border-gray-400 px-2 py-1 text-xs cursor-pointer"
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      disabled={deleteState.status === 'loading'}
                      onClick={() => void handleDelete(product.id)}
                      className="bg-red-500 text-white px-2 py-1 text-xs disabled:opacity-50 cursor-pointer"
                    >
                      Удалить
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
