import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../contexts/ToastContext'
import socket from '../services/socket'
import api from '../services/api'
import formatCurrency from '../utils/currency'
import ProtectedRoute from '../components/ProtectedRoute'

const AdminContent = () => {
  // State for managing admin data
  const [users, setUsers] = useState([]) // All users for management
  const [pendingAuctions, setPendingAuctions] = useState([]) // Auctions awaiting approval
  const [stats, setStats] = useState({ users: 0, auctions: 0, bids: 0 }) // System statistics
  const [activeTab, setActiveTab] = useState('dashboard') // Current active tab
  const [selectedUser, setSelectedUser] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const { addToast } = useToast()

  /**
   * Load all admin data from API endpoints
   * Uses Promise.all for parallel requests to improve performance
   */
  const load = useCallback(async () => {
    const [{ data: usersData }, { data: statsData }, { data: auctionsData }] = await Promise.all([
      api.get('/admin/users'),           // Get all users
      api.get('/admin/stats'),           // Get system statistics
      api.get('/admin/pending-auctions'), // Get pending auctions for approval
    ])
    setUsers(usersData)
    setStats(statsData)
    setPendingAuctions(auctionsData)
  }, [])

  // Load data when component mounts
  useEffect(() => { load() }, [load])

  // Listen for new user registrations via socket and refresh list
  useEffect(() => {
    const handler = () => { load() }
    socket.on('user_registered', handler)
    return () => {
      socket.off('user_registered', handler)
    }
  }, [load])

  const pendingUsersCount = users.filter(u => !u.is_active).length

  /**
   * Toggle user active/inactive status
   * @param {number} id - User ID to toggle
   */
  const toggle = async (user) => {
    try {
      if (user.is_active) {
        await api.post(`/admin/users/${user.id}/toggle`)
      } else {
        await api.post(`/admin/users/${user.id}/approve`)
      }
      addToast({
        message: user.is_active ? 'User deactivated' : 'User approved',
        type: 'success'
      })
      await load()
    } catch (err) {
      addToast({
        message: err.response?.data?.message || 'Failed to update user status',
        type: 'error'
      })
    }
  }

  /**
   * Reset a user's password (admin action). Prompts for new password.
   * @param {number} id
   */
  const resetPassword = async (id) => {
    const newPass = window.prompt('Enter new password for user (min 6 chars)')
    if (!newPass) return
    try {
      await api.post(`/admin/users/${id}/reset-password`, { password: newPass })
      addToast({ message: 'Password reset successfully', type: 'success' })
      await load()
    } catch (err) {
      addToast({ message: err.response?.data?.message || 'Failed to reset password', type: 'error' })
    }
  }

  /**
   * Approve a pending auction
   * @param {number} id - Auction ID to approve
   */
  const approveAuction = async (id) => {
    await api.post(`/admin/auctions/${id}/approve`)
    await load() // Reload data to reflect changes
  }

  /**
   * Reject a pending auction
   * @param {number} id - Auction ID to reject
   */
  const rejectAuction = async (id) => {
    await api.post(`/admin/auctions/${id}/reject`)
    await load() // Reload data to reflect changes
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-700">Workspace</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Admin dashboard</h1>
        <p className="mt-2 text-sm text-slate-500">Review listings and manage the marketplace community.</p>
      </div>
      
      {/* Tab Navigation */}
      <div className="mb-6 overflow-x-auto border-b border-slate-200">
        <nav className="-mb-px flex min-w-max gap-6">
          {/* Dashboard Tab */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'dashboard'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
            }`}
          >
            Dashboard
          </button>
          
          {/* Pending Auctions Tab */}
          <button
            onClick={() => setActiveTab('auctions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'auctions'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
            }`}
          >
            Pending Auctions ({pendingAuctions.length}) {/* Show count of pending auctions */}
          </button>
          
          {/* User Management Tab */}
          <button
            onClick={() => setActiveTab('users')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'users'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
            }`}
          >
            <span className="inline-flex items-center">
              <span>User Management</span>
              {pendingUsersCount > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
                  {pendingUsersCount}
                </span>
              )}
            </span>
          </button>
        </nav>
      </div>

      {/* Dashboard Tab Content */}
      {activeTab === 'dashboard' && (
        <div>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Total Users Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-violet-700">{stats.users}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </div>
            
            {/* Total Auctions Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-emerald-600">{stats.auctions}</div>
              <div className="text-sm text-gray-600">Total Auctions</div>
            </div>
            
            {/* Total Bids Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-2xl font-extrabold text-sky-600">{stats.bids}</div>
              <div className="text-sm text-gray-600">Total Bids</div>
            </div>
          </div>
        </div>
      )}

      {/* Pending Auctions Tab Content */}
      {activeTab === 'auctions' && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium">Pending Auction Approvals</h2>
          </div>
          
          {/* Empty State */}
          {pendingAuctions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>No pending auctions to review.</p>
            </div>
          ) : (
            /* Pending Auctions Table */
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Auction
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Seller
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Starting Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ends At
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pendingAuctions.map((auction) => (
                    <tr key={auction.id} className="hover:bg-gray-50">
                      {/* Auction Details Column */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            className="h-12 w-12 rounded-lg object-cover"
                            src={auction.image_url}
                            alt={auction.title}
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {auction.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {auction.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      {/* Seller Column */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {auction.seller_name}
                      </td>
                      
                      {/* Starting Price Column */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(auction.start_price)}
                      </td>
                      
                      {/* End Date Column */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(auction.ends_at).toLocaleString()}
                      </td>
                      
                      {/* Action Buttons Column */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          {/* Approve Button */}
                          <button
                            onClick={() => approveAuction(auction.id)}
                            className="text-green-600 hover:text-green-900 bg-green-100 px-3 py-1 rounded-md"
                          >
                            Approve
                          </button>
                          
                          {/* Reject Button */}
                          <button
                            onClick={() => rejectAuction(auction.id)}
                            className="text-red-600 hover:text-red-900 bg-red-100 px-3 py-1 rounded-md"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* User Management Tab Content */}
      {activeTab === 'users' && (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-lg font-medium">User Management</h2>
          </div>
          
          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    FIN
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID Images
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    {/* User Name Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.name}
                    </td>
                    
                    {/* Email Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.email}
                    </td>
                    
                    {/* Role Column with Color-coded Badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'SELLER' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800' // BIDDER role
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    {/* FIN Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.fin_number || '-'}
                    </td>
                    {/* ID Images Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center space-x-2">
                        {user.id_front_url ? (
                          <button onClick={() => { setSelectedUser(user); setModalOpen(true) }} className="focus:outline-none">
                            <img src={user.id_front_url} alt="id-front" className="h-12 w-16 object-cover rounded-md" />
                          </button>
                        ) : <span className="text-xs text-gray-400">No</span>}
                        {user.id_back_url ? (
                          <button onClick={() => { setSelectedUser(user); setModalOpen(true) }} className="focus:outline-none">
                            <img src={user.id_back_url} alt="id-back" className="h-12 w-16 object-cover rounded-md" />
                          </button>
                        ) : <span className="text-xs text-gray-400">No</span>}
                      </div>
                    </td>
                    
                    {/* Status Column with Color-coded Badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    
                      {/* Action Column - Toggle User Status + Reset Password */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggle(user)}
                          className={`px-3 py-1 rounded-md text-sm ${
                            user.is_active 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' // Deactivate button
                              : 'bg-green-100 text-green-700 hover:bg-green-200' // Activate button
                          }`}
                        >
                          {user.is_active ? 'Deactivate' : 'Approve'}
                        </button>

                        <button
                          onClick={() => resetPassword(user.id)}
                          className="px-3 py-1 rounded-md text-sm bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                        >
                          Reset Password
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* User Details Modal */}
      {modalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-50" onClick={() => setModalOpen(false)} />
          <div className="bg-white rounded-lg shadow-xl z-10 max-w-3xl w-full mx-4 overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-medium">{selectedUser.name} — ID images</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-600 hover:text-gray-900">Close</button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-2">Front</div>
                {selectedUser.id_front_url ? (
                  <img src={selectedUser.id_front_url} alt="front-large" className="w-full rounded-md object-contain" />
                ) : <div className="text-xs text-gray-400">No front image</div>}
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-2">Back</div>
                {selectedUser.id_back_url ? (
                  <img src={selectedUser.id_back_url} alt="back-large" className="w-full rounded-md object-contain" />
                ) : <div className="text-xs text-gray-400">No back image</div>}
              </div>
            </div>
            <div className="p-4 border-t text-right">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Protected route wrapper - only ADMIN role can access
const Admin = () => (
  <ProtectedRoute roles={[ 'ADMIN' ]}>
    <AdminContent />
  </ProtectedRoute>
)

export default Admin