import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import { useCartStore } from '../stores/cartStore'
import type { Product, RequestState } from '../types'
import { formatPrice } from '../utils/format'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState<RequestState<Product>>({
    status: 'loading',
  })
  const [quantity, setQuantity] = useState(1)
  const [addedNotice, setAddedNotice] = useState(false)

  const cartItems = useCartStore((s) => s.items)
  const addItem = useCartStore((s) => s.addItem)

  const isInvalidId = !id || Number.isNaN(Number(id))

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    if (isInvalidId) return

    let active = true
    async function fetchProduct() {
      try {
        const resp = await api.get<Product>(`/products/${id}`)
        if (active) {
          setState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: getApiErrorMessage(error, 'Не удалось загрузить товар'),
          })
        }
      }
    }
    void fetchProduct()
    return () => {
      active = false
    }
  }, [id, isInvalidId, reloadKey])

  if (isInvalidId) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorState message="Некорректный идентификатор товара" />
        <Link to="/products" className="underline text-blue-700 text-sm">
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  if (state.status === 'loading') {
    return <LoadingState text="Загрузка товара..." />
  }

  if (state.status === 'error') {
    return (
      <div className="flex flex-col gap-3">
        <ErrorState message={state.error} onRetry={handleRetry} />
        <Link to="/products" className="underline text-blue-700 text-sm">
          Вернуться в каталог
        </Link>
      </div>
    )
  }

  const product = state.data
  const inCart =
    cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0
  const remainingAvailable = Math.max(0, product.stock - inCart)

  function handleAddToCart() {
    if (remainingAvailable <= 0) return
    const qtyToAdd = Math.min(quantity, remainingAvailable)
    addItem(product, qtyToAdd)
    setAddedNotice(true)
    setTimeout(() => setAddedNotice(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      <Link to="/products" className="underline text-blue-700 text-sm">
        ← Назад к товарам
      </Link>

      <div className="border border-gray-300 p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start gap-4">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <span className="text-sm text-gray-600">
            {product.stock > 0
              ? `На складе: ${product.stock} шт.`
              : 'Нет в наличии'}
          </span>
        </div>

        <p className="text-gray-700">
          {product.description || 'Описание товара отсутствует.'}
        </p>

        <p className="text-xl font-bold">{formatPrice(product.price)}</p>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-gray-400">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              -
            </button>
            <span className="px-4 py-1 text-sm">{quantity}</span>
            <button
              type="button"
              disabled={quantity >= remainingAvailable}
              onClick={() =>
                setQuantity((q) =>
                  Math.min(Math.max(1, remainingAvailable), q + 1),
                )
              }
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-40 cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={remainingAvailable <= 0}
            onClick={handleAddToCart}
            className="bg-blue-500 text-white px-4 py-1.5 text-sm hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
          >
            {remainingAvailable <= 0
              ? 'Максимум в корзине'
              : 'Добавить в корзину'}
          </button>
        </div>

        {inCart > 0 && (
          <p className="text-sm text-gray-700">
            В корзине уже: {inCart} шт.{' '}
            <Link to="/cart" className="underline text-blue-700">
              Перейти в корзину
            </Link>
          </p>
        )}

        {addedNotice && (
          <div className="border border-green-500 bg-green-100 p-2 text-sm text-green-800">
            Товар добавлен в корзину
          </div>
        )}
      </div>
    </div>
  )
}
