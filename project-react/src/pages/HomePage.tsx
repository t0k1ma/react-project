import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ProductCard from '../components/ProductCard'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import { useCartStore } from '../stores/cartStore'
import type { Product, RequestState } from '../types'

export default function HomePage() {
  const [productsState, setProductsState] = useState<RequestState<Product[]>>({
    status: 'loading',
  })
  const [reloadKey, setReloadKey] = useState(0)

  const cartItems = useCartStore((state) => state.items)
  const addItem = useCartStore((state) => state.addItem)

  const handleRetry = useCallback(() => {
    setProductsState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function loadFeatured() {
      try {
        const resp = await api.get<Product[]>('/products', {
          params: { skip: 0, limit: 3 },
        })
        if (active) {
          setProductsState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setProductsState({
            status: 'error',
            error: getApiErrorMessage(error, 'Не удалось загрузить товары'),
          })
        }
      }
    }
    void loadFeatured()
    return () => {
      active = false
    }
  }, [reloadKey])

  return (
    <div className="flex flex-col gap-6">
      <section className="border border-gray-300 bg-gray-100 p-5">
        <h1 className="text-2xl font-bold">Главная страница</h1>
        <div className="mt-4 flex gap-3">
          <Link
            to="/products"
            className="bg-blue-500 text-white px-4 py-2 text-sm hover:bg-blue-600"
          >
            Перейти в каталог
          </Link>
          <Link
            to="/cart"
            className="border border-gray-400 bg-white px-4 py-2 text-sm hover:bg-gray-200"
          >
            Корзина
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Товары</h2>
          <Link to="/products" className="underline text-blue-700 text-sm">
            Все товары
          </Link>
        </div>

        {productsState.status === 'loading' && (
          <LoadingState text="Загрузка товаров..." />
        )}

        {productsState.status === 'error' && (
          <ErrorState message={productsState.error} onRetry={handleRetry} />
        )}

        {productsState.status === 'success' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {productsState.data.map((product) => {
              const inCart =
                cartItems.find((item) => item.product.id === product.id)
                  ?.quantity ?? 0
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  inCartQuantity={inCart}
                  onAddToCart={(item) => addItem(item, 1)}
                />
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
