import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import type { Order, Product, RequestState } from '../types'
import { formatDate, formatPrice } from '../utils/format'

interface OrderDetailData {
  order: Order
  productsMap: Record<number, Product>
}

export default function OrderPage() {
  const { id } = useParams<{ id: string }>()
  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState<RequestState<OrderDetailData>>({
    status: 'loading',
  })

  const isInvalidId = !id || Number.isNaN(Number(id))

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    if (isInvalidId) return

    let active = true
    async function fetchOrder() {
      try {
        const [orderResp, productsResp] = await Promise.all([
          api.get<Order>(`/orders/${id}`),
          api.get<Product[]>('/products', { params: { skip: 0, limit: 100 } }),
        ])

        const productsMap: Record<number, Product> = {}
        for (const product of productsResp.data) {
          productsMap[product.id] = product
        }

        if (active) {
          setState({
            status: 'success',
            data: { order: orderResp.data, productsMap },
          })
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: getApiErrorMessage(error, 'Не удалось загрузить заказ'),
          })
        }
      }
    }
    void fetchOrder()
    return () => {
      active = false
    }
  }, [id, isInvalidId, reloadKey])

  if (isInvalidId) {
    return (
      <div className="flex flex-col gap-3">
        <ErrorState message="Некорректный идентификатор заказа" />
        <Link to="/orders" className="underline text-blue-700 text-sm">
          Вернуться к заказам
        </Link>
      </div>
    )
  }

  if (state.status === 'loading') {
    return <LoadingState text="Загрузка заказа..." />
  }

  if (state.status === 'error') {
    return (
      <div className="flex flex-col gap-3">
        <ErrorState message={state.error} onRetry={handleRetry} />
        <Link to="/orders" className="underline text-blue-700 text-sm">
          Вернуться к заказам
        </Link>
      </div>
    )
  }

  const { order, productsMap } = state.data

  return (
    <div className="flex flex-col gap-4">
      <Link to="/orders" className="underline text-blue-700 text-sm">
        ← Назад к заказам
      </Link>

      <div className="border border-gray-300 p-5 flex flex-col gap-4">
        <div className="flex justify-between items-center border-b border-gray-300 pb-3">
          <div>
            <h1 className="text-2xl font-bold">Заказ #{order.id}</h1>
            <p className="text-sm text-gray-600">
              Дата: {formatDate(order.created_at)}
            </p>
          </div>
          <p className="text-lg font-bold">Итого: {formatPrice(order.total)}</p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-bold">Товары в заказе:</h2>
          {order.items.map((item) => {
            const product = productsMap[item.product_id]
            return (
              <div
                key={item.product_id}
                className="flex justify-between items-center border border-gray-200 p-3 text-sm"
              >
                <div>
                  <Link
                    to={`/products/${item.product_id}`}
                    className="font-bold underline"
                  >
                    {product ? product.name : `Товар #${item.product_id}`}
                  </Link>
                  <p className="text-gray-600">
                    {formatPrice(item.price)} × {item.quantity} шт.
                  </p>
                </div>
                <span className="font-bold">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
