import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/MAL.png'
import { useAuth } from '../contexts/AuthContext'

const Navbar = () => {
  const { user, logout, hasRole } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { to: '/', label: 'Explore' },
    { to: '/about', label: 'About' },
    { to: '/faq', label: 'Help' },
    ...(hasRole('SELLER') ? [{ to: '/seller', label: 'Seller studio' }] : []),
    ...(hasRole('BIDDER') ? [{ to: '/bidder', label: 'My bids' }] : []),
    ...(hasRole('ADMIN') ? [{ to: '/admin', label: 'Admin' }] : [])
  ]

  const linkClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-violet-50 text-violet-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    }`

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3" onClick={closeMenu}>
          <img src={logo} alt="MAU" className="h-11 w-11 rounded-2xl object-cover" />
          <span className="min-w-0">
            <span className="block truncate text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
              MAU <span className="text-violet-700">Auctions</span>
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:block">
              Find it. Bid it. Win it.
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate text-sm text-slate-500">
                Hi, <span className="font-semibold text-slate-800">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-violet-700">
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/20 hover:-translate-y-0.5 hover:bg-violet-800"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            {menuOpen ? (
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={closeMenu}>
                {link.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-slate-100 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    closeMenu()
                  }}
                  className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Sign out
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" onClick={closeMenu} className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="rounded-xl bg-violet-700 px-4 py-2.5 text-center text-sm font-semibold text-white">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar
