import { create } from 'zustand'
import type { Product } from '../types'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clear: () => void
}

const CART_STORAGE_KEY = 'shop_cart_items'

function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).quantity === 'number' &&
        typeof (item as CartItem).product?.id === 'number',
    )
  } catch {
    return []
  }
}

function saveCartToStorage(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {

  }
}

export const useCartStore = create<CartStore>((set) => ({
  items: loadCartFromStorage(),

  addItem: (product, quantity = 1) => {
    if (product.stock <= 0 || quantity <= 0) return

    set((state) => {
      const existing = state.items.find((item) => item.product.id === product.id)
      let nextItems: CartItem[]

      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stock)
        nextItems = state.items.map((item) =>
          item.product.id === product.id
            ? { product, quantity: nextQty }
            : item,
        )
      } else {
        const nextQty = Math.min(quantity, product.stock)
        nextItems = [...state.items, { product, quantity: nextQty }]
      }

      saveCartToStorage(nextItems)
      return { items: nextItems }
    })
  },

  removeItem: (productId) => {
    set((state) => {
      const nextItems = state.items.filter(
        (item) => item.product.id !== productId,
      )
      saveCartToStorage(nextItems)
      return { items: nextItems }
    })
  },

  updateQuantity: (productId, quantity) => {
    set((state) => {
      let nextItems: CartItem[]
      if (quantity <= 0) {
        nextItems = state.items.filter((item) => item.product.id !== productId)
      } else {
        nextItems = state.items.map((item) => {
          if (item.product.id !== productId) return item
          const clamped = Math.min(quantity, Math.max(1, item.product.stock))
          return { ...item, quantity: clamped }
        })
      }
      saveCartToStorage(nextItems)
      return { items: nextItems }
    })
  },

  clear: () => {
    saveCartToStorage([])
    set({ items: [] })
  },
}))
