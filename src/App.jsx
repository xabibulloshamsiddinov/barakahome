import { useEffect, useState } from 'react'
import AboutSection from './components/AboutSection'
import AdminPanel from './components/AdminPanel'
import CartDrawer from './components/CartDrawer'
import CatalogSection from './components/CatalogSection'
import CategoryStrip from './components/CategoryStrip'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import ProductModal from './components/ProductModal'
import ToastContainer from './components/ToastContainer'
import { useStore } from './context/StoreContext'

function getInitialRoute() {
  return window.location.hash.startsWith('#/admin') ? 'admin' : 'store'
}

export default function App() {
  const { t } = useStore()
  const [route, setRoute] = useState(getInitialRoute)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash.startsWith('#/admin') ? 'admin' : 'store')
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    document.title = route === 'admin' ? t.adminMetaTitle : t.metaTitle
  }, [route, t])

  const navigateToAdmin = () => {
    window.location.hash = '#/admin'
    setRoute('admin')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const navigateToStore = () => {
    window.location.hash = '#/'
    setRoute('store')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (route === 'admin') {
    return (
      <>
        <AdminPanel onBackToStore={navigateToStore} />
        <ToastContainer />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-cream)] text-[var(--color-ink)]">
      <Navbar
        onOpenCart={() => setCartOpen(true)}
        onNavigateAdmin={navigateToAdmin}
      />

      <main>
        <Hero />
        <CategoryStrip
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          inStockOnly={inStockOnly}
          onInStockChange={setInStockOnly}
          onSelectProduct={setSelectedProduct}
        />
        <AboutSection />
      </main>

      <Footer onNavigateAdmin={navigateToAdmin} />

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onNavigateAdmin={navigateToAdmin}
      />

      <ToastContainer />
    </div>
  )
}
