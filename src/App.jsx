import { useEffect } from 'react'
import { useRoute } from './router.js'
import { useStore } from './store/StoreContext.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Toast from './components/Toast.jsx'
import Listing from './pages/Listing.jsx'
import Bag from './pages/Bag.jsx'
import Coupons from './pages/Coupons.jsx'
import Checkout from './pages/Checkout.jsx'
import Success from './pages/Success.jsx'

const ROUTES = { '/': Listing, '/bag': Bag, '/coupons': Coupons, '/checkout': Checkout, '/success': Success }
const TITLES = { '/': 'Shop', '/bag': 'Your bag', '/coupons': 'Coupons', '/checkout': 'Checkout', '/success': 'Order placed' }

export default function App() {
  const route = useRoute()
  const { state } = useStore()
  let path = ROUTES[route] ? route : '/'
  if (path === '/checkout' && state.order) path = '/success'
  if (path === '/checkout' && state.bag.length === 0) path = '/bag'
  if (path === '/success' && !state.order) path = '/'
  const Page = ROUTES[path]

  useEffect(() => {
    document.title = `${TITLES[path]} · ORBITSCRAP`
    window.scrollTo(0, 0)
    const el = document.getElementById('page')
    if (el) el.focus({ preventScroll: true })
  }, [path])

  return (
    <>
      <button type="button" className="skip" onClick={() => document.getElementById('page')?.focus()}>Skip to content</button>
      <Header path={path} />
      <main><Page /></main>
      <Toast />
      <Footer />
    </>
  )
}
