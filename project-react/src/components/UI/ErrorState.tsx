interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="p-4 border border-red-500 bg-red-100 text-red-800">
      <p className="font-bold">При выполнении запроса произошла ошибка:</p>
      <p className="mt-1">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 bg-red-500 text-white px-3 py-1 hover:bg-red-600 cursor-pointer"
        >
          Повторить
        </button>
      )}
    </div>
  )
}
