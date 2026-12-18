import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import ProtectedRoute from '../components/ProtectedRoute'
import { Link } from 'react-router-dom'
import api from '../services/api'
import formatCurrency from '../utils/currency'

const BidderContent = () => {
  // Authentication context to get current user info
  const { user } = useAuth()
  const { addToast } = useToast()
  
  // State for managing bids data and loading status
  const [bids, setBids] = useState([]) // Array of user's bids
  const [loading, setLoading] = useState(false) // Loading state for API calls

  // Load bids when component mounts
  useEffect(() => {
    loadBids()
  }, [])

  // Function to fetch user's bids from API
  const loadBids = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/bids/my-bids')
      setBids(data)
    } catch (error) {
      console.error('Failed to load bids:', error)
    } finally {
      setLoading(false)
    }
  }

  // Determine the status of a bid based on auction end time, auction status, and winner info
  const getBidStatus = (bid) => {
    const auction = bid.auction
    const now = new Date()
    const endTime = new Date(auction.ends_at)

    // If auction explicitly closed, prefer winner_id check
    if (auction.status === 'CLOSED' || endTime < now) {
      // If backend provides winner_id, compare with current user id
      if (auction.winner_id !== null && auction.winner_id !== undefined) {
        return Number(auction.winner_id) === Number(user?.id) ? 'Won' : 'Lost'
      }

      // Fallback: compare the user's bid amount to the final/current price
      const bidAmount = Number(bid.amount)
      const finalPrice = auction.final_price ? Number(auction.final_price) : Number(auction.current_price)
      return bidAmount === finalPrice ? 'Won' : 'Lost'
    }
    return 'Active' // Auction is still ongoing
  }

  // Helper function to get CSS classes based on bid status
  const getStatusColor = (status) => {
    switch (status) {
      case 'Won': return 'bg-green-100 text-green-800' // Green for won auctions
      case 'Lost': return 'bg-red-100 text-red-800'    // Red for lost auctions
      case 'Active': return 'bg-blue-100 text-blue-800' // Blue for active auctions
      default: return 'bg-gray-100 text-gray-800'      // Gray for unknown status
    }
  }

  // Simulate payment for a won auction
  const payForAuction = async (auction) => {
    const confirmPay = window.confirm(`Pay ${formatCurrency(auction.current_price)} for ${auction.title}?`)
    if (!confirmPay) return
    try {
      const { data } = await api.post('/payments', { auction_id: auction.id, amount: auction.current_price, method: 'card' })
      addToast({ message: data.message || 'Payment successful (simulated)', type: 'success' })
      loadBids()
    } catch (err) {
      addToast({ message: err.response?.data?.message || 'Payment failed', type: 'error' })
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Your activity</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">My bids</h1>
        <p className="mt-2 text-slate-500">Keep track of the auctions you’re following.</p>
      </div>

      {/* Main Bids Table Section */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6 border-b">
          <h2 className="text-lg font-bold text-slate-950">Bidding history</h2>
        </div>
        
        {/* Loading State */}
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading bids...</p>
          </div>
        ) : 
        
        /* Empty State - No bids placed */
        bids.length === 0 ? (
          <div className="px-6 py-14 text-center text-slate-500">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl text-violet-700" aria-hidden="true">⌕</span>
            <p className="mt-4 font-bold text-slate-900">Your bidding story starts here.</p>
            <p className="mt-1 text-sm">Browse live auctions and place your first bid.</p>
            <Link 
              to="/" 
              className="mt-5 inline-flex rounded-full bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800"
            >
              Browse Auctions
            </Link>
          </div>
        ) : 
        
        /* Bids Table */
        (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Auction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    My Bid
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bid Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bids.map((bid) => {
                  const status = getBidStatus(bid)
                  return (
                    <tr key={bid.id} className="hover:bg-gray-50">
                      {/* Auction Item Column with Image and Details */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            className="h-12 w-12 rounded-lg object-cover"
                            src={bid.auction.image_url}
                            alt={bid.auction.title}
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {bid.auction.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {bid.auction.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      {/* User's Bid Amount */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(bid.amount)}
                      </td>
                      
                      {/* Current Auction Price */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(bid.auction.current_price)}
                      </td>
                      
                      {/* Bid Status Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(status)}`}>
                          {status}
                        </span>
                      </td>
                      
                      {/* Bid Placement Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(bid.created_at).toLocaleString()}
                      </td>
                      
                      {/* Action Link to View Auction or Pay if won */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {getBidStatus(bid) === 'Won' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => payForAuction(bid.auction)}
                              className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700"
                            >
                              Pay
                            </button>
                            <Link to={`/auction/${bid.auction.id}`} className="text-indigo-600 hover:text-indigo-900">View</Link>
                          </div>
                        ) : (
                          <Link
                            to={`/auction/${bid.auction.id}`}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            View Auction
                          </Link>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Statistics Cards - Only shown when user has bids */}
      {bids.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Bids Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-violet-700">
              {bids.length}
            </div>
            <div className="text-sm text-gray-600">Total Bids</div>
          </div>
          
          {/* Auctions Won Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-emerald-600">
              {bids.filter(bid => getBidStatus(bid) === 'Won').length}
            </div>
            <div className="text-sm text-gray-600">Auctions Won</div>
          </div>
          
          {/* Active Bids Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl font-extrabold text-sky-600">
              {bids.filter(bid => getBidStatus(bid) === 'Active').length}
            </div>
            <div className="text-sm text-gray-600">Active Bids</div>
          </div>
        </div>
      )}
    </div>
  )
}

// Protected route wrapper - only BIDDER role can access
const Bidder = () => (
  <ProtectedRoute roles={['BIDDER']}>
    <BidderContent />
  </ProtectedRoute>
)

export default Bidder