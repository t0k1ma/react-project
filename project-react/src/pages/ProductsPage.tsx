import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { api, getApiErrorMessage } from '../api'
import ProductCard from '../components/ProductCard'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import { useCartStore } from '../stores/cartStore'
import type { Product, RequestState } from '../types'

const PAGE_LIMIT = 6

export default function ProductsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [page, setPage] = useState(0)
  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState<RequestState<Product[]>>({
    status: 'loading',
  })

  const cartItems = useCartStore((s) => s.items)
  const addItem = useCartStore((s) => s.addItem)

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function fetchProducts() {
      try {
        const resp = await api.get<Product[]>('/products', {
          params: {
            search: appliedSearch.trim() || undefined,
            skip: page * PAGE_LIMIT,
            limit: PAGE_LIMIT,
          },
        })
        if (active) {
          setState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: getApiErrorMessage(
              error,
              'Не удалось загрузить каталог товаров',
            ),
          })
        }
      }
    }
    void fetchProducts()
    return () => {
      active = false
    }
  }, [appliedSearch, page, reloadKey])

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setState({ status: 'loading' })
    setPage(0)
    setAppliedSearch(searchInput)
  }

  function handleResetSearch() {
    setState({ status: 'loading' })
    setSearchInput('')
    setAppliedSearch('')
    setPage(0)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-2xl font-bold">Каталог товаров</h1>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Поиск по названию"
            className="border border-gray-400 p-2 text-sm"
          />
          <button
            type="submit"
            className="bg-amber-400 px-4 py-2 text-sm hover:bg-amber-500 cursor-pointer"
          >
            Найти
          </button>
          {appliedSearch && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="border border-gray-400 px-3 py-2 text-sm cursor-pointer"
            >
              Сброс
            </button>
          )}
        </form>
      </div>

      {state.status === 'loading' && (
        <LoadingState text="Загрузка каталога..." />
      )}

      {state.status === 'error' && (
        <ErrorState message={state.error} onRetry={handleRetry} />
      )}

      {state.status === 'success' && (
        <>
          {state.data.length === 0 ? (
            <div className="border border-gray-300 p-6 text-center text-gray-600">
              Товары не найдены
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {state.data.map((product) => {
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

          <div className="flex justify-between items-center border-t border-gray-300 pt-4">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => {
                setState({ status: 'loading' })
                setPage((p) => Math.max(0, p - 1))
              }}
              className="border border-gray-400 px-3 py-1 text-sm disabled:opacity-50 cursor-pointer"
            >
              Назад
            </button>
            <span className="text-sm">Страница {page + 1}</span>
            <button
              type="button"
              disabled={state.data.length < PAGE_LIMIT}
              onClick={() => {
                setState({ status: 'loading' })
                setPage((p) => p + 1)
              }}
              className="border border-gray-400 px-3 py-1 text-sm disabled:opacity-50 cursor-pointer"
            >
              Вперёд
            </button>
          </div>
        </>
      )}
    </div>
  )
}
