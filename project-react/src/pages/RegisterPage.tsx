import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getApiErrorMessage } from '../api'
import { useAuthStore } from '../stores/authStore'
import type { ActionState, User } from '../types'

interface RegisterErrors {
  username?: string
  password?: string
  confirmPassword?: string
}

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({})
  const [submitState, setSubmitState] = useState<ActionState<User>>({
    status: 'idle',
  })

  const register = useAuthStore((s) => s.register)
  const navigate = useNavigate()

  function validate(): boolean {
    const errors: RegisterErrors = {}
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

    if (confirmPassword !== password) {
      errors.confirmPassword = 'Пароли не совпадают'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validate()) return

    setSubmitState({ status: 'loading' })
    try {
      const createdUser = await register(username.trim(), password)
      setSubmitState({ status: 'success', data: createdUser })
      navigate('/login', {
        state: {
          registeredMessage: `Пользователь ${createdUser.username} зарегистрирован. Войдите в аккаунт.`,
        },
      })
    } catch (error) {
      setSubmitState({
        status: 'error',
        error: getApiErrorMessage(error, 'Не удалось зарегистрироваться'),
      })
    }
  }

  return (
    <div className="max-w-md mx-auto border border-gray-300 p-5">
      <h1 className="text-2xl font-bold">Регистрация</h1>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="mt-4 flex flex-col gap-3"
      >
        <div>
          <label htmlFor="reg-username" className="block text-sm">
            Логин
          </label>
          <input
            id="reg-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Минимум 3 символа"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
          {fieldErrors.username && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.username}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-sm">
            Пароль
          </label>
          <input
            id="reg-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Минимум 6 символов"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-sm">
            Повторите пароль
          </label>
          <input
            id="reg-confirm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Повторите пароль"
            className="mt-1 w-full border border-gray-400 p-2 text-sm"
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.confirmPassword}
            </p>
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
          {submitState.status === 'loading'
            ? 'Регистрация...'
            : 'Зарегистрироваться'}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="underline text-blue-700">
          Войти
        </Link>
      </p>
    </div>
  )
}
