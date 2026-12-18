import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className="mt-16 border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
      <div>
        <Link to="/" className="text-base font-extrabold tracking-tight text-slate-950">
          MAU <span className="text-violet-700">Auctions</span>
        </Link>
        <p className="mt-1 text-sm text-slate-500">A better way to discover your next favorite thing.</p>
      </div>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-500">
        <Link to="/" className="hover:text-violet-700">Explore</Link>
        <Link to="/about" className="hover:text-violet-700">About</Link>
        <Link to="/faq" className="hover:text-violet-700">Help center</Link>
      </nav>
      <p className="text-xs text-slate-400">© {new Date().getFullYear()} MAU Auctions</p>
    </div>
  </footer>
)

export default Footer
