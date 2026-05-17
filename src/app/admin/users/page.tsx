'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, Search, ShieldCheck, Ban } from 'lucide-react'

interface UserRow {
  _id:      string
  username: string
  email:    string
  role:     string
  created_at: string
  isBanned?: boolean
}

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<UserRow[]>([])
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const res  = await fetch(`/api/admin/users?${params}`)
      const json = await res.json()
      setUsers(json.data ?? [])
      setLoading(false)
    }
    load()
  }, [search])

  async function updateRole(id: string, role: string) {
    await fetch('/api/admin/users', {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ userId: id, role }),
    })
    setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u))
  }

  async function toggleBan(id: string, banned: boolean) {
    await fetch('/api/admin/users', {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ userId: id, isBanned: !banned }),
    })
    setUsers(prev => prev.map(u => u._id === id ? { ...u, isBanned: !banned } : u))
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin" className="text-white/40 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display font-bold text-2xl flex-1">User Management</h1>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by username or email..."
          className="w-full bg-[#111827] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      <div className="bg-[#111827] border border-white/8 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 text-xs uppercase tracking-wider text-white/40">
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-white/10 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : users.map(user => (
                <tr key={user._id} className={`hover:bg-white/[0.02] transition-colors ${user.isBanned ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
                        {user.username[0].toUpperCase()}
                      </div>
                      <span className="font-medium">{user.username}</span>
                      {user.isBanned && <span className="text-xs text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">Banned</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-white/50">{user.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={e => updateRole(user._id, e.target.value)}
                      className="bg-[#0d1117] border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => updateRole(user._id, 'admin')}
                          className="p-1.5 rounded-lg hover:bg-indigo-500/10 text-white/40 hover:text-indigo-400 transition-colors"
                          title="Make admin"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => toggleBan(user._id, !!user.isBanned)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          user.isBanned
                            ? 'hover:bg-green-500/10 text-green-400/60 hover:text-green-400'
                            : 'hover:bg-red-500/10 text-white/40 hover:text-red-400'
                        }`}
                        title={user.isBanned ? 'Unban' : 'Ban'}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
