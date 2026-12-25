'use client'
import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircleIcon, EnvelopeIcon, GiftIcon, MapPinIcon, ArrowPathIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline'
import { supabase } from '@/lib/supabase'
import { useUserAuth } from '@/components/front/UserAuthContext'
import { validateTWPhone } from '@/lib/utils'
import { memberAuthHref, memberNextPath, registrationPasswordError } from '@/lib/memberAuth'
import { MemberAuthLayout, authCard, authHint, authInput, authLabel, authSubmit } from '@/components/front/auth/MemberAuthLayout'
import MemberPasswordField from '@/components/front/auth/MemberPasswordField'
import toast from 'react-hot-toast'
import { getStoredRef } from '@/components/front/referral/referralClient'

function SignupForm() {
  const router = useRouter()
  const next = memberNextPath(useSearchParams().get('next'))
  const { user, loading: authLoading, refresh } = useUserAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [invited, setInvited] = useState(false)
  const [errorText, setErrorText] = useState('')
  const passwordError = registrationPasswordError(password, confirmation)
  const mismatch = confirmation.length > 0 && password !== confirmation
  const confirmed = confirmation.length > 0 && !passwordError
  useEffect(() => { setInvited(!!getStoredRef()) }, [])

  useEffect(() => {
    if (!authLoading && user) router.replace(next)
  }, [user, authLoading, router, next])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || done) return
    setErrorText('')
    if (!name.trim()) { setErrorText('請填寫姓名'); return }
    if (!validateTWPhone(phone)) { setErrorText('手機號碼格式錯誤（09 開頭，共 10 碼）'); return }
    if (!email.trim() || !email.includes('@')) { setErrorText('請填寫有效的電子信箱'); return }
    // 不論按鈕、鍵盤或自動填表送出，都必須通過二次確認才呼叫註冊。
    if (passwordError) { setErrorText(passwordError); return }
    if (!agreed) { setErrorText('請勾選同意條款'); return }

    setSubmitting(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim(), phone: phone.trim() },
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
        },
      })

      if (error) {
        setErrorText(error.message.includes('already registered') ? '此電子信箱已被註冊，請直接登入'
          : error.message.includes('valid email') ? '電子信箱格式錯誤'
          : error.message.toLowerCase().includes('password') ? '密碼不符合註冊要求，請重新設定'
          : '暫時無法完成註冊，請稍後再試')
        return
      }

      if (data.session) {
        await refresh()
        toast.success('註冊成功，歡迎加入！')
        router.replace(next)
      } else {
        setPassword('')
        setConfirmation('')
        setDone(true)
      }
    } catch {
      setErrorText('連線發生問題，請稍後再試')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <MemberAuthLayout mode="done" next={next}>
        <div className={`${authCard} text-center`}>
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E6EFE8] text-[#244E3D]"><EnvelopeIcon className="h-7 w-7" aria-hidden="true"/></div>
          <h1 className="mb-2 text-xl font-bold text-[#244E3D]">請查收驗證郵件</h1>
          <p className="text-[15px] leading-relaxed text-[#53675D]">我們已寄出驗證郵件到<br/><strong className="break-all text-[#244E3D]">{email}</strong><br/>請到信箱點擊連結，完成驗證後再登入。</p>
          <p className="my-4 text-[14px] text-[#53675D]">沒收到？請檢查垃圾郵件夾。</p>
          <Link href={memberAuthHref('/login', next)} className={authSubmit}>前往登入</Link>
        </div>
      </MemberAuthLayout>
    )
  }

  return (
    <MemberAuthLayout mode="signup" next={next}>
      {invited && <p className="mb-3 rounded-xl border border-[#D8E2D9] bg-white px-3 py-2 text-[15px] font-semibold text-[#244E3D]">您的親友邀請您加入健康優選</p>}
      <form onSubmit={handleSubmit} className={`${authCard} space-y-3.5`}>
        <div>
          <label htmlFor="signup-name" className={authLabel}>姓名</label>
          <input id="signup-name" name="name" type="text" required autoComplete="name" className={authInput}
            value={name} onChange={e => setName(e.target.value)} placeholder="請輸入您的姓名" />
        </div>
        <div>
          <label htmlFor="signup-phone" className={authLabel}>手機號碼</label>
          <input id="signup-phone" name="tel" type="tel" inputMode="numeric" required autoComplete="tel-national" aria-describedby="signup-phone-hint" className={authInput}
            value={phone} onChange={e => setPhone(e.target.value)} placeholder="09 開頭，共 10 碼" />
          <p id="signup-phone-hint" className={authHint}>用於訂單聯繫，下次購買自動帶入</p>
        </div>
        <div>
          <label htmlFor="signup-email" className={authLabel}>電子信箱（Email）</label>
          <input id="signup-email" name="email" type="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} aria-describedby="signup-email-hint" className={authInput}
            value={email} onChange={e => setEmail(e.target.value)} placeholder="請輸入常用的 Email" />
          <p id="signup-email-hint" className={authHint}>用於登入及接收訂單通知</p>
        </div>
        <MemberPasswordField id="signup-password" label="設定密碼" autocomplete="new-password" minLength={6}
          value={password} onChange={value => { setPassword(value); setErrorText('') }} placeholder="至少 6 個字元" />
        <div>
          <MemberPasswordField id="signup-confirmation" label="再次確認密碼" autocomplete="new-password" minLength={6}
            value={confirmation} onChange={value => { setConfirmation(value); setErrorText('') }} placeholder="再輸入一次相同密碼"
            describedBy="signup-confirmation-hint" invalid={mismatch} />
          <p id="signup-confirmation-hint" aria-live="polite" className={`mt-1.5 flex items-center gap-1.5 text-[14px] leading-snug ${mismatch ? 'font-semibold text-red-800' : 'text-[#53675D]'}`}>
            {confirmed ? <><CheckCircleIcon className="h-5 w-5 shrink-0 text-[#244E3D]" aria-hidden="true"/>兩次密碼一致</> : mismatch ? '兩次密碼不一致，請重新確認' : confirmation ? '密碼至少 6 個字元' : '請確認兩次輸入的密碼相同'}
          </p>
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 pt-1">
          <input type="checkbox" required checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#244E3D]" />
          <span className="text-[14px] leading-relaxed text-[#465D50]">我已閱讀並同意服務條款，授權使用我的個資處理訂單與客服。</span>
        </label>
        {errorText && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[15px] font-semibold text-red-800">{errorText}</p>}
        <button type="submit" disabled={submitting || mismatch} className={authSubmit}>
          {submitting ? '註冊中…' : '建立會員帳號'}
        </button>
      </form>
      <div className="mt-3 rounded-2xl border border-[#D8E2D9] bg-white px-3.5 py-3">
        <h2 className="mb-2 text-[15px] font-bold text-[#244E3D]">會員專屬服務</h2>
        <ul className="grid grid-cols-2 gap-x-2 gap-y-2 text-[14px] leading-snug text-[#465D50]">
          {[
            { Icon: ClipboardDocumentListIcon, label: '查看訂單進度' },
            { Icon: ArrowPathIcon, label: '常買商品快速回購' },
            { Icon: MapPinIcon, label: '常用門市免重填' },
            { Icon: GiftIcon, label: '分享連結給親友' },
          ].map(({ Icon, label }) => (
            <li key={label} className="flex min-w-0 items-center gap-1.5"><Icon className="h-5 w-5 shrink-0 text-[#244E3D]" aria-hidden="true"/><span className="min-w-0">{label}</span></li>
          ))}
        </ul>
      </div>
    </MemberAuthLayout>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#53675D]">載入中…</div>}>
      <SignupForm />
    </Suspense>
  )
}
