import { createContext, useContext } from 'react'

export const FREE_DELIVERY_THRESHOLD = 5000000
export const STANDARD_DELIVERY_FEE = 150000

export const StoreContext = createContext(null)

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}
