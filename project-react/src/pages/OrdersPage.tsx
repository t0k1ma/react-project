import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import type { Order, RequestState } from '../types'
import { formatDate, formatPrice } from '../utils/format'

export default function OrdersPage() {
  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState<RequestState<Order[]>>({
    status: 'loading',
  })

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function fetchOrders() {
      try {
        const resp = await api.get<Order[]>('/orders')
        if (active) {
          setState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: getApiErrorMessage(
              error,
              'Не удалось загрузить список заказов',
            ),
          })
        }
      }
    }
    void fetchOrders()
    return () => {
      active = false
    }
  }, [reloadKey])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Мои заказы</h1>
        <Link
          to="/products"
          className="bg-blue-500 text-white px-3 py-1.5 text-sm hover:bg-blue-600"
        >
          Новый заказ
        </Link>
      </div>

      {state.status === 'loading' && (
        <LoadingState text="Загрузка заказов..." />
      )}

      {state.status === 'error' && (
        <ErrorState message={state.error} onRetry={handleRetry} />
      )}

      {state.status === 'success' && (
        <>
          {state.data.length === 0 ? (
            <div className="border border-gray-300 p-5 text-gray-600">
              У вас пока нет заказов.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {state.data.map((order) => {
                const itemsCount = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0,
                )
                return (
                  <div
                    key={order.id}
                    className="flex flex-wrap justify-between items-center gap-4 border border-gray-300 p-4"
                  >
                    <div>
                      <p className="font-bold">Заказ #{order.id}</p>
                      <p className="text-sm text-gray-600">
                        {formatDate(order.created_at)} · Позиций: {itemsCount}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-bold">
                        {formatPrice(order.total)}
                      </span>
                      <Link
                        to={`/orders/${order.id}`}
                        className="underline text-blue-700 text-sm"
                      >
                        Подробнее
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
