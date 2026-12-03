interface LoadingStateProps {
  text?: string
}

export default function LoadingState({
  text = 'Идет загрузка...',
}: LoadingStateProps) {
  return (
    <div className="p-4 border border-gray-300 bg-gray-100 text-gray-700">
      {text}
    </div>
  )
}
