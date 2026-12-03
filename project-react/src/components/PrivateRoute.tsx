import type { ReactNode } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { getToken } from '../api'
import { useAuthStore } from '../stores/authStore'
import LoadingState from './UI/LoadingState'

interface PrivateRouteProps {
  children?: ReactNode
  requireAdmin?: boolean
}

export default function PrivateRoute({
  children,
  requireAdmin = false,
}: PrivateRouteProps) {
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const authChecked = useAuthStore((state) => state.authChecked)
  const token = getToken()

  if (!token) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (!authChecked) {
    return <LoadingState text="Проверка авторизации..." />
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requireAdmin && !user.is_admin) {
    return (
      <div className="border border-amber-500 bg-amber-100 p-4">
        <h2 className="text-lg font-bold">Доступ запрещён</h2>
        <p className="mt-1">
          Эта страница доступна только администратору.
        </p>
        <Link
          to="/"
          className="mt-3 inline-block border border-gray-400 bg-white px-3 py-1"
        >
          На главную
        </Link>
      </div>
    )
  }

  return children ? <>{children}</> : <Outlet />
}
