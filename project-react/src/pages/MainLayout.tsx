import { useEffect } from 'react'
import { Outlet } from 'react-router'
import Header from '../components/UI/Header'
import { useAuthStore } from '../stores/authStore'

export default function MainLayout() {
  const checkAuth = useAuthStore((state) => state.checkAuth)

  useEffect(() => {
    void checkAuth()
  }, [checkAuth])

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 p-4 max-w-5xl w-full mx-auto">
        <Outlet />
      </main>

      <footer className="border-t border-gray-300 p-4 text-center text-sm text-gray-500">
      
      </footer>
    </div>
  )
}
