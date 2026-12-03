// Схемы данных, соответствующие Pydantic-схемам FastAPI-бэкенда

export interface UserCreate {
  username: string
  password: string
}

export interface User {
  id: number
  username: string
  is_admin: boolean
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface ProductCreate {
  name: string
  description: string
  price: number
  stock: number
}

export interface Product extends ProductCreate {
  id: number
}

export interface OrderItemCreate {
  product_id: number
  quantity: number
}

export interface OrderCreate {
  items: OrderItemCreate[]
}

export interface OrderItem {
  product_id: number
  quantity: number
  price: number
}

export interface Order {
  id: number
  created_at: string
  items: OrderItem[]
  total: number
}

export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }

export type ActionState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'success'; data: T }
