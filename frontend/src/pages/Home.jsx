import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import CountdownTimer from '../components/CountdownTimer'
import formatCurrency from '../utils/currency'
import laptopImage from '../assets/dell.webp'
import chairImage from '../assets/chair.webp'

const Home = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    const loadAuctions = async () => {
      setLoading(true)
      setLoadError('')
      try {
        const { data } = await api.get('/auctions')
        if (!active) return
        setItems(data)
        setCategories([...new Set(data.map((item) => item.category).filter(Boolean))])
      } catch {
        if (active) setLoadError('We couldn’t load the auctions right now. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadAuctions()
    return () => {
      active = false
    }
  }, [reloadKey])

  const normalizedSearch = searchTerm.trim().toLowerCase()
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !normalizedSearch ||
      item.title.toLowerCase().includes(normalizedSearch) ||
      item.description.toLowerCase().includes(normalizedSearch)
    const matchesCategory = !selectedCategory || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <div className="pb-12">
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl shadow-slate-900/10">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_25%,rgba(124,58,237,0.42),transparent_38%),linear-gradient(115deg,#101629_0%,#17172f_55%,#292044_100%)]" />
          <div className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full border border-white/10" />

          <div className="grid grid-cols-1 items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:px-14 lg:py-16">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-100">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                A better way to find the good stuff
              </span>
              <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Your next great find is{' '}
                <span className="bg-gradient-to-r from-violet-300 to-fuchsia-200 bg-clip-text text-transparent">
                  one bid away.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                Discover standout pieces, follow the action live, and make every bid count on the MAU marketplace.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#auction-listing"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-950/30 hover:-translate-y-0.5 hover:bg-violet-400"
                >
                  Explore live auctions
                  <span aria-hidden="true">→</span>
                </a>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Join the community
                </Link>
              </div>
              <div className="mt-9 flex items-center gap-4 border-t border-white/10 pt-6">
                <div className="flex -space-x-2" aria-hidden="true">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-violet-300 text-xs font-bold text-violet-950">M</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-amber-200 text-xs font-bold text-amber-950">A</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-emerald-200 text-xs font-bold text-emerald-950">U</span>
                </div>
                <p className="text-sm text-slate-300">
                  <span className="font-bold text-white">{items.length}</span> listings to explore
                  <span className="mx-2 text-slate-600">·</span>
                  New finds added by the community
                </p>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
              <div className="absolute -left-5 top-8 z-10 rounded-2xl border border-white/60 bg-white/95 p-3 shadow-xl shadow-black/20 sm:-left-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">The thrill is real</p>
                <p className="mt-1 text-sm font-bold text-slate-900">Make your move.</p>
              </div>
              <div className="grid grid-cols-[1.2fr_0.8fr] items-end gap-3 sm:gap-4">
                <div className="overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/30">
                  <img
                    src={laptopImage}
                    alt="Laptop featured in an auction"
                    className="h-64 w-full rounded-[1.2rem] object-cover sm:h-80"
                  />
                  <div className="flex items-center justify-between gap-2 px-2 py-3 text-white">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">Find your next favorite</p>
                      <p className="mt-0.5 text-xs text-slate-300">A marketplace with a little more excitement</p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500 text-lg">↗</span>
                  </div>
                </div>
                <div className="mb-8 overflow-hidden rounded-[1.6rem] border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/30 sm:mb-12">
                  <img
                    src={chairImage}
                    alt="Modern chair featured in an auction"
                    className="h-40 w-full rounded-[1.2rem] object-cover sm:h-52"
                  />
                  <div className="px-2 py-3">
                    <p className="text-xs font-semibold text-white">Curated community finds</p>
                    <p className="mt-1 text-[11px] text-slate-300">Bid at your own pace</p>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-3 right-2 rounded-2xl border border-white/50 bg-white px-4 py-3 shadow-xl sm:right-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Your next find</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">Could be here ✦</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="auction-listing" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Make a discovery</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Auctions worth a closer look</h2>
            <p className="mt-2 text-slate-500">Find something special, then make it yours.</p>
          </div>
          <p className="text-sm font-medium text-slate-500">
            {filteredItems.length} {filteredItems.length === 1 ? 'listing' : 'listings'}
            {searchTerm || selectedCategory ? ' found' : ' live'}
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[1fr_auto] sm:p-4">
          <label className="relative block">
            <span className="sr-only">Search auctions</span>
            <svg viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" />
              <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Search by item, category, or keyword"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100 sm:min-w-52"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>

        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === '' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:text-violet-700'
              }`}
            >
              All finds
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === category ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:text-violet-700'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loadError ? (
          <div role="alert" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <h3 className="text-lg font-bold text-rose-900">Auctions are temporarily unavailable</h3>
            <p className="mt-2 text-sm text-rose-700">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-5 rounded-full bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
                <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                  <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl text-violet-700" aria-hidden="true">⌕</span>
            <h3 className="mt-5 text-xl font-bold text-slate-900">Nothing matched this time</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {searchTerm || selectedCategory
                ? 'Try another search or clear the filters to see every available listing.'
                : 'There are no live auctions at the moment. Check back soon for something new.'}
            </p>
            {(searchTerm || selectedCategory) && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('')
                }}
                className="mt-5 rounded-full bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((auction) => (
              <Link
                key={auction.id}
                to={`/auction/${auction.id}`}
                className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-slate-900/10"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={auction.image_url}
                    alt={auction.title}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = auction.category === 'Furniture' ? chairImage : laptopImage
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/50 to-transparent" />
                  <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-slate-950/60 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    {auction.category}
                  </span>
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-emerald-700 shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Live auction
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-1 text-lg font-bold text-slate-950 group-hover:text-violet-700">
                    {auction.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">{auction.description}</p>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-400">Current bid</p>
                      <p className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-950">
                        {formatCurrency(auction.current_price)}
                      </p>
                    </div>
                    <span className="rounded-xl bg-violet-50 px-3 py-2 text-sm font-bold text-violet-700 group-hover:bg-violet-700 group-hover:text-white">
                      View auction <span aria-hidden="true">→</span>
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span className="max-w-32 truncate">By {auction.seller_name}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-slate-400">Ends in</span>
                      <CountdownTimer endTime={auction.ends_at} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
