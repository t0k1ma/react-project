import { useState } from 'react'
import { Link } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import { useAuthStore } from '../stores/authStore'
import { useCartStore } from '../stores/cartStore'
import type { ActionState, Order, OrderCreate } from '../types'
import { formatPrice } from '../utils/format'

export default function CartPage() {
  const user = useAuthStore((s) => s.user)
  const items = useCartStore((s) => s.items)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)
  const clear = useCartStore((s) => s.clear)

  const [orderState, setOrderState] = useState<ActionState<Order>>({
    status: 'idle',
  })

  const totalSum = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

  async function handleCheckout() {
    if (items.length === 0) return

    setOrderState({ status: 'loading' })
    const payload: OrderCreate = {
      items: items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    }

    try {
      const resp = await api.post<Order>('/orders', payload)
      clear()
      setOrderState({ status: 'success', data: resp.data })
    } catch (error) {
      setOrderState({
        status: 'error',
        error: getApiErrorMessage(error, 'Не удалось оформить заказ'),
      })
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Корзина</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="border border-gray-400 px-3 py-1 text-sm hover:bg-gray-100 cursor-pointer"
          >
            Очистить корзину
          </button>
        )}
      </div>

      {orderState.status === 'loading' && (
        <LoadingState text="Оформление заказа..." />
      )}

      {orderState.status === 'error' && (
        <ErrorState message={orderState.error} />
      )}

      {orderState.status === 'success' && (
        <div className="border border-green-500 bg-green-100 p-4">
          <p className="font-bold">
            Заказ #{orderState.data.id} оформлен! Сумма:{' '}
            {formatPrice(orderState.data.total)}
          </p>
          <div className="mt-2 flex gap-4 text-sm">
            <Link
              to={`/orders/${orderState.data.id}`}
              className="underline text-blue-700"
            >
              Открыть заказ
            </Link>
            <Link to="/products" className="underline text-blue-700">
              К каталогу
            </Link>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-gray-300 p-6 text-center">
          <p>Корзина пуста</p>
          <Link
            to="/products"
            className="mt-3 inline-block bg-blue-500 text-white px-4 py-2 text-sm"
          >
            Перейти к товарам
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-wrap justify-between items-center gap-4 border border-gray-300 p-4"
              >
                <div>
                  <Link
                    to={`/products/${item.product.id}`}
                    className="font-bold underline"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-gray-600">
                    {formatPrice(item.product.price)} (на складе:{' '}
                    {item.product.stock})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-400">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1)
                      }
                      className="px-2.5 py-1 bg-gray-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.product.stock}
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1)
                      }
                      className="px-2.5 py-1 bg-gray-100 disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-bold">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.product.id)}
                    className="bg-red-500 text-white px-2.5 py-1 text-sm cursor-pointer"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border border-gray-300 p-4 flex flex-wrap justify-between items-center gap-4">
            <div className="text-lg font-bold">
              Итого: {formatPrice(totalSum)}
            </div>

            {user ? (
              <button
                type="button"
                disabled={orderState.status === 'loading'}
                onClick={() => void handleCheckout()}
                className="bg-blue-500 text-white px-4 py-2 text-sm hover:bg-blue-600 disabled:bg-gray-300 cursor-pointer"
              >
                {orderState.status === 'loading'
                  ? 'Оформляем...'
                  : 'Оформить заказ'}
              </button>
            ) : (
              <div className="flex items-center gap-3 text-sm">
                <span>Чтобы оформить заказ, нужно войти:</span>
                <Link
                  to="/login"
                  state={{ from: '/cart' }}
                  className="bg-blue-500 text-white px-3 py-1.5"
                >
                  Войти
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
