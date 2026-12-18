const questions = [
  {
    question: 'How do I register?',
    answer: 'Create a bidder or seller account and submit the requested information. New accounts are reviewed by an administrator before they can sign in.'
  },
  {
    question: 'How do I place a bid?',
    answer: 'Open an approved live auction, enter a bid that meets the minimum increment, and submit it. The server validates every bid.'
  },
  {
    question: 'How do I list an item?',
    answer: 'Create a seller account, then submit your item details and image from the Seller Studio. Your listing appears after it is approved.'
  },
  {
    question: 'What happens when an auction ends?',
    answer: 'The current demo supports auction closing and winner selection, but automated closing and payment handling still need production work.'
  },
  {
    question: 'Can I pay for an item through this site?',
    answer: 'Payments are simulated in this version. Do not send money or treat a payment confirmation here as a real transaction.'
  },
  {
    question: 'How can I get help?',
    answer: 'For account or listing questions, contact the administrator who manages your MAU Auctions instance.'
  }
]

const FAQ = () => (
  <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
    <header className="mb-9 max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Help center</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">Good questions. Clear answers.</h1>
      <p className="mt-3 text-base leading-7 text-slate-500">
        Find out how accounts, listings, and bidding work on MAU Auctions.
      </p>
    </header>

    <div className="space-y-3">
      {questions.map((item, index) => (
        <details key={item.question} className="group rounded-2xl border border-slate-200 bg-white px-5 shadow-sm open:border-violet-200 open:shadow-md sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left">
            <span className="flex items-center gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-xs font-extrabold text-violet-700">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-bold text-slate-900">{item.question}</span>
            </span>
            <span aria-hidden="true" className="text-xl font-light text-violet-700 transition group-open:rotate-45">+</span>
          </summary>
          <p className="pb-5 pl-[3.25rem] pr-8 text-sm leading-6 text-slate-600">{item.answer}</p>
        </details>
      ))}
    </div>
  </div>
)

export default FAQ
