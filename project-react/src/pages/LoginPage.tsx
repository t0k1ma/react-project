import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getApiErrorMessage } from '../api'
import { useAuthStore } from '../stores/authStore'
import type { ActionState } from '../types'

interface LoginLocationState {
  from?: string
  registeredMessage?: string
}

interface FieldErrors {
  username?: string
  password?: string
}

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitState, setSubmitState] = useState<ActionState<null>>({
    status: 'idle',
  })

  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as LoginLocationState | null

  function validate(): boolean {
    const errors: FieldErrors = {}
    const trimmed = username.trim()

    if (!trimmed) {
      errors.username = 'Введите имя пользователя'
    } else if (trimmed.length < 3 || trimmed.length > 50) {
      errors.username = 'Имя пользователя должно быть от 3 до 50 символов'
    }

    if (!password) {
      errors.password = 'Введите пароль'
    } else if (password.length < 6) {
      errors.password = 'Пароль должен содержать минимум 6 символов'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validate()) return

    setSubmitState({ status: 'loading' })
    try {
      await login(username.trim(), password)
      setSubmitState({ status: 'success', data: null })
      navigate(locationState?.from || '/', { replace: true })
    } catch (error) {
      setSubmitState({
        status: 'error',
        error: getApiErrorMessage(error, 'Неверное имя или пароль'),
      })
    }
  }

  return (
    <div className="max-w-md mx-auto border border-gray-300 p-5">
      <h1 className="text-2xl font-bold">Вход</h1>

      {locationState?.registeredMessage && (
        <div className="mt-3 border border-green-500 bg-green-100 p-2 text-sm text-green-800">
          {locationState.registeredMessage}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="mt-4 flex flex-col gap-3"
      >
        <div>
          <label htmlFor="login-username" className="block text-sm">
            Логин
          </label>
          <input
            id="login-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Имя пользователя"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
          {fieldErrors.username && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm">
            Пароль
          </label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        {submitState.status === 'error' && (
          <div className="border border-red-500 bg-red-100 p-2 text-sm text-red-800">
            {submitState.error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitState.status === 'loading'}
          className="bg-blue-500 text-white py-2 text-sm hover:bg-blue-600 disabled:bg-gray-300 cursor-pointer"
        >
          {submitState.status === 'loading' ? 'Вход...' : 'Войти'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Нет аккаунта?{' '}
        <Link to="/register" className="underline text-blue-700">
          Регистрация
        </Link>
      </p>
    </div>
  )
}
