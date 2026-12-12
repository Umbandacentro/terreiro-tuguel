'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'

export type CartItem = {
  produto_id: string
  nome: string
  preco: number
  preco_promocional: number | null
  quantidade: number
  imagem_url: string
  terreiro_id: string
  terreiro_nome: string
  estoque_max: number
}

type CartContextType = {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantidade'>, quantidade: number) => void
  buyNow: (item: Omit<CartItem, 'quantidade'>, quantidade: number) => void // <-- NOVA FUNÇÃO
  removeItem: (produto_id: string) => void
  updateQuantity: (produto_id: string, quantidade: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
  isMounted: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    try {
      const saved = localStorage.getItem('@terreiro:cart')
      if (saved) setItems(JSON.parse(saved))
    } catch (e) {
      console.error('Erro ao carregar carrinho', e)
    }
  }, [])

  useEffect(() => {
    if (isMounted) localStorage.setItem('@terreiro:cart', JSON.stringify(items))
  }, [items, isMounted])

  function addItem(newItem: Omit<CartItem, 'quantidade'>, quantidade: number) {
    setItems((prev) => {
      const existing = prev.find((i) => i.produto_id === newItem.produto_id)
      if (existing) {
        const newQty = existing.quantidade + quantidade
        if (newQty > newItem.estoque_max) {
          toast.error(`Temos apenas ${newItem.estoque_max} unidades em estoque.`)
          return prev
        }
        toast.success('Quantidade atualizada no carrinho!')
        return prev.map((i) => i.produto_id === newItem.produto_id ? { ...i, quantidade: newQty } : i)
      }
      if (quantidade > newItem.estoque_max) {
        toast.error(`Temos apenas ${newItem.estoque_max} unidades em estoque.`)
        return prev
      }
      toast.success('Produto adicionado ao carrinho!')
      return [...prev, { ...newItem, quantidade }]
    })
  }

  // NOVA FUNÇÃO: Limpa o carrinho atual e coloca apenas este item
  function buyNow(newItem: Omit<CartItem, 'quantidade'>, quantidade: number) {
    setItems([{ ...newItem, quantidade }])
  }

  function removeItem(produto_id: string) {
    setItems((prev) => prev.filter((i) => i.produto_id !== produto_id))
  }

  function updateQuantity(produto_id: string, quantidade: number) {
    if (quantidade < 1) {
      removeItem(produto_id)
      return
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.produto_id === produto_id) {
          if (quantidade > i.estoque_max) {
            toast.error(`Estoque máximo atingido (${i.estoque_max}).`)
            return i
          }
          return { ...i, quantidade }
        }
        return i
      })
    )
  }

  function clearCart() {
    setItems([])
  }

  const totalItems = items.reduce((acc, item) => acc + item.quantidade, 0)
  const totalPrice = items.reduce((acc, item) => acc + (item.preco_promocional || item.preco) * item.quantidade, 0)

  return (
    <CartContext.Provider value={{ items, addItem, buyNow, removeItem, updateQuantity, clearCart, totalItems, totalPrice, isMounted }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart deve ser usado dentro de um CartProvider')
  return context
}