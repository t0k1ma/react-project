import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api, getApiErrorMessage } from '../api'
import ErrorState from '../components/UI/ErrorState'
import LoadingState from '../components/UI/LoadingState'
import { useAuthStore } from '../stores/authStore'
import type { RequestState, User } from '../types'

export default function ProfilePage() {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [reloadKey, setReloadKey] = useState(0)
  const [state, setState] = useState<RequestState<User>>({ status: 'loading' })

  const handleRetry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((k) => k + 1)
  }, [])

  useEffect(() => {
    let active = true
    async function fetchProfile() {
      try {
        const resp = await api.get<User>('/auth/me')
        if (active) {
          setState({ status: 'success', data: resp.data })
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            error: getApiErrorMessage(error, 'Не удалось загрузить профиль'),
          })
        }
      }
    }
    void fetchProfile()
    return () => {
      active = false
    }
  }, [reloadKey])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  if (state.status === 'loading') {
    return <LoadingState text="Загрузка профиля..." />
  }

  if (state.status === 'error') {
    return <ErrorState message={state.error} onRetry={handleRetry} />
  }

  const profile = state.data

  return (
    <div className="max-w-lg border border-gray-300 p-5 flex flex-col gap-4">
      <div className="flex justify-between items-center border-b border-gray-300 pb-3">
        <h1 className="text-2xl font-bold">Профиль</h1>
        <button
          type="button"
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1 text-sm hover:bg-red-600 cursor-pointer"
        >
          Выйти
        </button>
      </div>

      <div className="flex flex-col gap-2 text-sm">
        <p>ID: {profile.id}</p>
        <p>Имя пользователя: {profile.username}</p>
        <p>Роль: {profile.is_admin ? 'Администратор' : 'Покупатель'}</p>
      </div>

      <div className="flex gap-3 pt-2">
        <Link
          to="/orders"
          className="border border-gray-400 px-3 py-1.5 text-sm hover:bg-gray-100"
        >
          Мои заказы
        </Link>
        {profile.is_admin && (
          <Link
            to="/admin"
            className="bg-blue-500 text-white px-3 py-1.5 text-sm hover:bg-blue-600"
          >
            Админка
          </Link>
        )}
      </div>
    </div>
  )
}
