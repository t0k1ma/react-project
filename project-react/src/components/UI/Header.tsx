import { Link, NavLink } from 'react-router'
import { useAuthStore } from '../../stores/authStore'
import { useCartStore } from '../../stores/cartStore'
import UserInfo from './UserInfo'

export default function Header() {
  const user = useAuthStore((state) => state.user)
  const cartItems = useCartStore((state) => state.items)
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <header className="flex flex-wrap justify-between items-center gap-4 p-4 border-b border-gray-300">
      <Link className="text-2xl font-bold" to="/">
        DNS
      </Link>

      <nav className="flex flex-wrap gap-x-4 gap-y-2">
        <NavLink to="/" end>
          Главная
        </NavLink>
        <NavLink to="/products">Товары</NavLink>
        <NavLink to="/cart">
          Корзина{totalCount > 0 ? ` (${totalCount})` : ''}
        </NavLink>
        {user && <NavLink to="/orders">Мои заказы</NavLink>}
        {user && <NavLink to="/profile">Профиль</NavLink>}
        {user?.is_admin && <NavLink to="/admin">Админка</NavLink>}
      </nav>

      <UserInfo />
    </header>
  )
}
