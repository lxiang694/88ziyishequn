'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useUserAuth } from '@/components/front/UserAuthContext'
import { MemberAuthLayout, authCard, authInput, authLabel, authSubmit } from '@/components/front/auth/MemberAuthLayout'
import MemberPasswordField from '@/components/front/auth/MemberPasswordField'
import { memberNextPath } from '@/lib/memberAuth'
import toast from 'react-hot-toast'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = memberNextPath(searchParams.get('next'))
  const { user, loading: authLoading, refresh } = useUserAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState('')

  useEffect(() => {
    if (!authLoading && user) router.replace(next)
  }, [user, authLoading, router, next])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setErrorText('')
    if (!email.trim() || !password) {
      setErrorText('請填寫電子信箱和密碼')
      return
    }
    setSubmitting(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        setErrorText(error.message.includes('Invalid login') || error.message.includes('credentials')
          ? '電子信箱或密碼錯誤，請再確認'
          : error.message.includes('Email not confirmed')
          ? '請先到信箱點擊驗證連結'
          : '暫時無法登入，請稍後再試')
        return
      }
      await refresh()
      toast.success('登入成功')
      router.replace(next)
    } catch {
      setErrorText('連線發生問題，請稍後再試')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <MemberAuthLayout mode="login" next={next}>
      <form onSubmit={handleSubmit} className={`${authCard} space-y-3.5`}>
        <div>
          <label htmlFor="login-email" className={authLabel}>電子信箱（Email）</label>
          <input id="login-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false}
            className={authInput} value={email} onChange={e => setEmail(e.target.value)} placeholder="請輸入註冊時的 Email" />
        </div>
        <MemberPasswordField id="login-password" label="密碼" autocomplete="current-password"
          value={password} onChange={setPassword} placeholder="請輸入密碼" />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="inline-flex min-h-[44px] items-center text-[15px] font-bold text-[#244E3D] underline underline-offset-4">忘記密碼？</Link>
        </div>
        {errorText && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[15px] font-semibold text-red-800">{errorText}</p>}
        <button type="submit" disabled={submitting} className={authSubmit}>
          {submitting ? '登入中…' : '會員登入'}
        </button>
      </form>
    </MemberAuthLayout>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#53675D]">載入中…</div>}>
      <LoginForm />
    </Suspense>
  )
}
