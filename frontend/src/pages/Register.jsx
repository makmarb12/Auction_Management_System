import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import featureImage from '../assets/dell.webp'

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'BIDDER',
    fin_number: '',
    id_front: null,
    id_back: null
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()

  const handleChange = (event) => {
    const { name, value, files } = event.target
    setFormData((current) => ({
      ...current,
      [name]: files ? files[0] || null : value
    }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (formData.password.length < 6) {
      setError('Your password must be at least 6 characters.')
      return
    }

    setLoading(true)
    const { name, email, password, role, fin_number, id_front, id_back } = formData
    const registrationData = new FormData()
    registrationData.append('name', name)
    registrationData.append('email', email)
    registrationData.append('password', password)
    registrationData.append('role', role)
    registrationData.append('fin_number', fin_number)
    if (id_front) registrationData.append('id_front', id_front)
    if (id_back) registrationData.append('id_back', id_back)

    try {
      const result = await register(registrationData)
      if (result.success) setSuccess(true)
      else setError(result.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gradient-to-br from-slate-50 via-white to-violet-50/60 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="relative hidden min-h-full overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(139,92,246,0.45),transparent_40%),linear-gradient(145deg,#111827,#201638)]" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
              Welcome to MAU Auctions
            </span>
            <h1 className="mt-8 text-4xl font-black leading-tight tracking-tight xl:text-5xl">
              Make room for a great find.
            </h1>
            <p className="mt-4 leading-7 text-slate-300">
              Join a community where every listing has a story and every bid brings you closer.
            </p>
          </div>
          <div className="relative mt-10">
            <img src={featureImage} alt="A featured laptop in an auction" className="h-56 w-full rounded-2xl object-cover opacity-90 xl:h-64" />
            <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/20 bg-slate-950/70 px-4 py-3 backdrop-blur">
              <p className="text-sm font-bold">Discover. Bid. Make it yours.</p>
            </div>
          </div>
          <div className="relative mt-8 flex gap-6 border-t border-white/10 pt-6 text-sm text-slate-300">
            <span><strong className="text-white">01</strong> Create your profile</span>
            <span><strong className="text-white">02</strong> Get approved</span>
            <span><strong className="text-white">03</strong> Start bidding</span>
          </div>
        </aside>

        <div className="px-5 py-8 sm:px-8 sm:py-10 xl:px-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Your marketplace starts here</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
              {success ? 'You’re on your way.' : 'Create your account'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              {success
                ? 'Your registration has been received.'
                : 'Set up your profile to join auctions and discover something special.'}
            </p>

            {success ? (
              <div role="status" className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-xl text-emerald-700" aria-hidden="true">✓</span>
                <h3 className="mt-4 text-lg font-bold text-emerald-950">Registration submitted</h3>
                <p className="mt-2 text-sm leading-6 text-emerald-800">
                  Your account is waiting for administrator approval. We’ll see you at the auction once it’s approved.
                </p>
                <Link
                  to="/login"
                  className="mt-5 inline-flex rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800"
                >
                  Continue to sign in
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">Full name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      minLength="2"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="role" className="mb-2 block text-sm font-semibold text-slate-700">I want to</label>
                    <select
                      id="role"
                      name="role"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      value={formData.role}
                      onChange={handleChange}
                    >
                      <option value="BIDDER">Bid on interesting finds</option>
                      <option value="SELLER">Sell through auctions</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fin_number" className="mb-2 block text-sm font-semibold text-slate-700">National ID FIN</label>
                    <input
                      id="fin_number"
                      name="fin_number"
                      type="text"
                      autoComplete="off"
                      minLength="3"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="Enter your FIN number"
                      value={formData.fin_number}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <fieldset className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <legend className="px-2 text-sm font-bold text-slate-800">Identity verification</legend>
                  <p className="mb-4 text-xs leading-5 text-slate-500">Upload clear images of both sides of your ID for account review.</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="id_front" className="mb-2 block text-xs font-semibold text-slate-600">Front of ID</label>
                      <input
                        id="id_front"
                        type="file"
                        accept="image/*"
                        name="id_front"
                        required
                        onChange={handleChange}
                        className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-violet-800 hover:file:bg-violet-200"
                      />
                    </div>
                    <div>
                      <label htmlFor="id_back" className="mb-2 block text-xs font-semibold text-slate-600">Back of ID</label>
                      <input
                        id="id_back"
                        type="file"
                        accept="image/*"
                        name="id_back"
                        required
                        onChange={handleChange}
                        className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-violet-800 hover:file:bg-violet-200"
                      />
                    </div>
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      minLength="6"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="At least 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-slate-700">Confirm password</label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      minLength="6"
                      required
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-100"
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                  </div>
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
                  {loading ? 'Creating your account…' : 'Create account'}
                </button>
                <p className="text-center text-sm text-slate-500">
                  Already part of the community?{' '}
                  <Link to="/login" className="font-bold text-violet-700 hover:text-violet-900">Sign in</Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
