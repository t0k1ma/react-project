import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="border border-gray-300 p-6 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2">Страница не найдена</p>
      <div className="mt-4 flex justify-center gap-4 text-sm">
        <Link to="/" className="underline text-blue-700">
          На главную
        </Link>
        <Link to="/products" className="underline text-blue-700">
          В каталог
        </Link>
      </div>
    </div>
  )
}
