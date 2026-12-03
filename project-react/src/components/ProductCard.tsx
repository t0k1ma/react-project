import { Link } from 'react-router'
import type { Product } from '../types'
import { formatPrice } from '../utils/format'

interface ProductCardProps {
  product: Product
  inCartQuantity: number
  onAddToCart: (product: Product) => void
}

export default function ProductCard({
  product,
  inCartQuantity,
  onAddToCart,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0
  const isMaxInCart = inCartQuantity >= product.stock

  return (
    <div className="flex flex-col justify-between border border-blue-500 p-4 gap-3">
      <div>
        <Link
          to={`/products/${product.id}`}
          className="text-lg font-bold underline"
        >
          {product.name}
        </Link>
        <p className="mt-1 text-sm text-gray-600">
          {product.description || 'Описание отсутствует'}
        </p>
      </div>

      <div className="border-t border-gray-300 pt-3 flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <span className="font-bold">{formatPrice(product.price)}</span>
          <span className="text-sm text-gray-600">
            {isOutOfStock ? 'Нет в наличии' : `Остаток: ${product.stock}`}
          </span>
        </div>

        <div className="flex justify-between items-center gap-2">
          <button
            type="button"
            disabled={isOutOfStock || isMaxInCart}
            onClick={() => onAddToCart(product)}
            className="bg-blue-500 text-white px-3 py-1.5 text-sm hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
          >
            {isOutOfStock
              ? 'Нет в наличии'
              : isMaxInCart
                ? `Максимум (${inCartQuantity})`
                : inCartQuantity > 0
                  ? `В корзину (${inCartQuantity})`
                  : 'В корзину'}
          </button>

          <Link
            to={`/products/${product.id}`}
            className="text-sm underline text-blue-700"
          >
            Подробнее
          </Link>
        </div>
      </div>
    </div>
  )
}
