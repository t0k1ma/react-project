import { createBrowserRouter } from 'react-router'
import PrivateRoute from './components/PrivateRoute'
import AdminPage from './pages/AdminPage'
import CartPage from './pages/CartPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MainLayout from './pages/MainLayout'
import NotFoundPage from './pages/NotFoundPage'
import OrderPage from './pages/OrderPage'
import OrdersPage from './pages/OrdersPage'
import ProductPage from './pages/ProductPage'
import ProductsPage from './pages/ProductsPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: MainLayout,
    children: [
      {
        index: true,
        Component: HomePage,
      },
      {
        path: 'products',
        Component: ProductsPage,
      },
      {
        path: 'products/:id',
        Component: ProductPage,
      },
      {
        path: 'cart',
        Component: CartPage,
      },
      {
        path: 'login',
        Component: LoginPage,
      },
      {
        path: 'register',
        Component: RegisterPage,
      },
      {
        element: <PrivateRoute />,
        children: [
          {
            path: 'profile',
            Component: ProfilePage,
          },
          {
            path: 'orders',
            Component: OrdersPage,
          },
          {
            path: 'orders/:id',
            Component: OrderPage,
          },
        ],
      },
      {
        element: <PrivateRoute requireAdmin />,
        children: [
          {
            path: 'admin',
            Component: AdminPage,
          },
        ],
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
])
