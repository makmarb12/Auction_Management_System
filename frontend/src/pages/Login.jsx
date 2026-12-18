import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import featureImage from '../assets/chair.webp'

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    const result = await login(formData.email, formData.password)
    if (result.success) {
      if (result.user.role === 'ADMIN') navigate('/admin')
      else if (result.user.role === 'SELLER') navigate('/seller')
      else navigate('/')
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-violet-50/60 px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 md:min-h-[590px] md:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden overflow-hidden bg-slate-950 p-10 text-white md:flex md:flex-col md:justify-between lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(139,92,246,0.5),transparent_42%),linear-gradient(145deg,#111827,#201638)]" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
              Your next find awaits
            </span>
            <h1 className="mt-8 text-4xl font-black leading-tight tracking-tight lg:text-5xl">
              Good to have you back.
            </h1>
            <p className="mt-4 max-w-sm leading-7 text-slate-300">
              Step back into the action, follow the latest bids, and find the pieces you love.
            </p>
          </div>
          <div className="relative mt-10">
            <img src={featureImage} alt="A featured furniture find" className="h-56 w-full rounded-2xl object-cover opacity-90 lg:h-64" />
            <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/20 bg-slate-950/70 px-4 py-3 backdrop-blur">
              <p className="text-sm font-bold">A marketplace with a little more excitement.</p>
            </div>
          </div>
        </aside>

        <div className="flex items-center px-6 py-10 sm:px-10 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Welcome back</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Sign in to your account</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your details to continue to your MAU Auctions account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(event) => {
                    setFormData({ ...formData, email: event.target.value })
                    setError('')
                  }}
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="block text-sm font-semibold text-slate-700">Password</label>
                  <Link to="/forgot-password" className="text-xs font-bold text-violet-700 hover:text-violet-900">
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(event) => {
                    setFormData({ ...formData, password: event.target.value })
                    setError('')
                  }}
                />
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-violet-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-700/20 hover:-translate-y-0.5 hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
              New to MAU Auctions?{' '}
              <Link to="/register" className="font-bold text-violet-700 hover:text-violet-900">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
