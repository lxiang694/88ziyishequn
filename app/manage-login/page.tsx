'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast, { Toaster } from 'react-hot-toast'

export default function AdminLoginPage() {
  const router = useRouter()
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [remember, setRemember] = useState(true)
  const [retry, setRetry] = useState(false)
  useEffect(() => { setRetry(new URLSearchParams(window.location.search).has('retry')) }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!account || !password) { toast.error('請填寫帳號與密碼'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/admin/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ account, password, remember }) })
      const data = await res.json()
      if (data.success) {
        if (remember && !data.remembered) toast('暫時無法記住此裝置，本次仍可正常登入')
        else toast.success('歡迎回來，' + data.data.name + '！')
        router.replace('/admin/dashboard')
      }
      else toast.error(data.error || '登入失敗')
    } catch { toast.error('網路錯誤，請稍後再試') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-3xl">健</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">健康優選後台</h1>
          <p className="text-gray-500 mt-1">請登入以繼續</p>
        </div>
         {retry && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 mb-5 text-sm text-amber-900">
            無法暫時恢復登入，您的裝置憑證仍保留。
            <a className="block font-semibold underline mt-2" href="/api/admin/auth/resume">重試連線</a>
          </div>
        )}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="form-label">帳號</label>
            <input className="form-input" type="text" placeholder="請輸入帳號" value={account} onChange={e => setAccount(e.target.value)} autoComplete="username" />
          </div>
          <div>
            <label className="form-label">密碼</label>
            <input className="form-input" type="password" placeholder="請輸入密碼" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          <label className="flex items-start gap-3 text-gray-700 cursor-pointer">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-green-700" checked={remember} onChange={e => setRemember(e.target.checked)} />
            <span><strong className="font-semibold">記住此裝置（7 天）</strong><span className="block text-sm text-gray-500 mt-1">僅建議在自己的手機或電腦使用；共用裝置請取消勾選。</span></span>
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-xl mt-2">{loading ? '登入中...' : '登入'}</button>
        </form>
      </div>
      <Toaster position="top-center" />
    </div>
  )
}

