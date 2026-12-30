import { useCallback, useEffect, useMemo, useState } from 'react'
import { initialOrders } from '../data/initialOrders'
import { initialProducts } from '../data/initialProducts'
import { translations } from '../data/translations'
import {
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_FEE,
  StoreContext,
} from './StoreContext'

const STORAGE_KEYS = {
  products: 'barakahome_products_v1',
  orders: 'barakahome_orders_v1',
  cart: 'barakahome_cart_v1',
  lang: 'barakahome_lang_v1',
  adminAuth: 'barakahome_admin_auth_v1',
}

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors silently
  }
}

export function StoreProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.lang, 'uz')
    return ['uz', 'ru', 'en'].includes(saved) ? saved : 'uz'
  })

  const [products, setProducts] = useState(() =>
    readStorage(STORAGE_KEYS.products, initialProducts)
  )

  const [orders, setOrders] = useState(() =>
    readStorage(STORAGE_KEYS.orders, initialOrders)
  )

  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, []))

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    Boolean(readStorage(STORAGE_KEYS.adminAuth, false))
  )

  const [toasts, setToasts] = useState([])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.lang, lang)
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.products, products)
  }, [products])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders)
  }, [orders])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart)
  }, [cart])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.adminAuth, isAdminAuthenticated)
  }, [isAdminAuthenticated])

  const setLang = useCallback((nextLang) => {
    if (['uz', 'ru', 'en'].includes(nextLang)) {
      setLangState(nextLang)
    }
  }, [])

  const showToast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || product.stock <= 0) return
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id)
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity)
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: Math.min(product.stock, Math.max(1, quantity)),
        },
      ]
    })
  }, [])

  const updateCartQuantity = useCallback((productId, nextQty) => {
    setCart((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.productId !== productId)
      }
      return prev.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQty } : item
      )
    })
  }, [])

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const cartItems = useMemo(() => {
    return cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId)
        if (!product) return null
        return {
          ...entry,
          product,
          quantity: Math.min(entry.quantity, Math.max(1, product.stock)),
        }
      })
      .filter(Boolean)
  }, [cart, products])

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  )

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
        0
      ),
    [cartItems]
  )

  const placeOrder = useCallback(
    (customerDetails) => {
      if (cartItems.length === 0) return null

      const nextNum = 1001 + orders.length
      const orderId = `BH-2026-${nextNum}`
      const isTashkent =
        customerDetails.region.toLowerCase().includes('toshkent shahri') ||
        customerDetails.region.toLowerCase().includes('ташкент') ||
        customerDetails.region.toLowerCase().includes('tashkent city')
      const deliveryFee =
        cartSubtotal >= FREE_DELIVERY_THRESHOLD && isTashkent
          ? 0
          : STANDARD_DELIVERY_FEE

      const newOrder = {
        id: orderId,
        customerName: customerDetails.customerName.trim(),
        phone: customerDetails.phone.trim(),
        region: customerDetails.region,
        address: customerDetails.address.trim(),
        paymentMethod: customerDetails.paymentMethod,
        notes: (customerDetails.notes || '').trim(),
        status: 'new',
        items: cartItems.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          sku: item.product.sku,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.image,
        })),
        subtotal: cartSubtotal,
        deliveryFee,
        total: cartSubtotal + deliveryFee,
        createdAt: new Date().toISOString(),
      }

      setProducts((prev) =>
        prev.map((prod) => {
          const ordered = cartItems.find((ci) => ci.product.id === prod.id)
          if (!ordered) return prod
          return {
            ...prod,
            stock: Math.max(0, prod.stock - ordered.quantity),
          }
        })
      )

      setOrders((prev) => [newOrder, ...prev])
      setCart([])
      return newOrder
    },
    [cartItems, cartSubtotal, orders.length]
  )

  const updateOrderStatus = useCallback((orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order
      )
    )
  }, [])

  const addProduct = useCallback((productData) => {
    const newProduct = {
      ...productData,
      id: `prod-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
    }
    setProducts((prev) => [newProduct, ...prev])
    return newProduct
  }, [])

  const updateProduct = useCallback((productId, updates) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, ...updates } : item
      )
    )
  }, [])

  const deleteProduct = useCallback((productId) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId))
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }, [])

  const loginAdmin = useCallback((username, password) => {
    const ok =
      username.trim().toLowerCase() === 'admin' &&
      password.trim() === 'baraka2026'
    if (ok) {
      setIsAdminAuthenticated(true)
    }
    return ok
  }, [])

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false)
  }, [])

  const resetDemoData = useCallback(() => {
    setProducts(initialProducts)
    setOrders(initialOrders)
    setCart([])
  }, [])

  const t = translations[lang] || translations.uz

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      products,
      orders,
      cartItems,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      resetDemoData,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      lang,
      setLang,
      t,
      products,
      orders,
      cartItems,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addProduct,
      updateProduct,
      deleteProduct,
      isAdminAuthenticated,
      loginAdmin,
      logoutAdmin,
      resetDemoData,
      toasts,
      showToast,
      dismissToast,
    ]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
