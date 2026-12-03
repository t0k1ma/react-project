import { Link, NavLink, useNavigate } from 'react-router'
import { useAuthStore } from '../../stores/authStore'

export default function UserInfo() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  if (user) {
    return (
      <div className="flex gap-x-4 items-center">
        <Link to="/profile" className="underline">
          {user.username}
          {user.is_admin ? ' (admin)' : ''}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="border border-gray-400 bg-gray-100 px-3 py-1 hover:bg-gray-200 cursor-pointer"
        >
          Выйти
        </button>
      </div>
    )
  }

  return (
    <div className="flex gap-x-3 items-center">
      <NavLink to="/login">Войти</NavLink>
      <NavLink to="/register">Регистрация</NavLink>
    </div>
  )
}
