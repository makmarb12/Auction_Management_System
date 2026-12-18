import { Link } from 'react-router-dom'

const About = () => (
  <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
    <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(139,92,246,0.42),transparent_40%),linear-gradient(120deg,#101629,#241a3e)]" />
      <div className="relative max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">About the marketplace</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">A little more thrill in finding what you love.</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
          MAU Auctions brings buyers and sellers together around remarkable finds, friendly competition, and clear bidding.
        </p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-violet-500 px-6 py-3 text-sm font-bold text-white hover:bg-violet-400">
          Explore the auctions <span className="ml-2" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>

    <section className="py-12 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Made for good discoveries</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">The essentials for a better auction.</h2>
      </div>
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            number: '01',
            title: 'Find something different',
            description: 'Browse community listings and search by the things you are looking for.'
          },
          {
            number: '02',
            title: 'Follow every bid',
            description: 'See the latest price and remaining time while an auction is underway.'
          },
          {
            number: '03',
            title: 'Sell with confidence',
            description: 'Create a listing and follow its review status from your seller dashboard.'
          }
        ].map((feature) => (
          <article key={feature.number} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-sm font-extrabold text-violet-700">
              {feature.number}
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-950">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">{feature.description}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9 md:grid-cols-[0.75fr_1.25fr] md:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">How it works</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">Simple steps. Exciting finds.</h2>
      </div>
      <ol className="grid gap-4 sm:grid-cols-3">
        {[
          ['Create an account', 'Register as a bidder or seller.'],
          ['Get approved', 'Account and listing reviews help keep the marketplace organized.'],
          ['Join the action', 'Place bids or publish a listing when it is approved.']
        ].map(([title, description], index) => (
          <li key={title} className="border-l-2 border-violet-200 pl-4">
            <span className="text-xs font-extrabold text-violet-700">STEP 0{index + 1}</span>
            <h3 className="mt-1 text-sm font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  </div>
)

export default About
