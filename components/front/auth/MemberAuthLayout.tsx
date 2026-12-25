import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRightIcon, ChatBubbleLeftRightIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline'
import { memberAuthHref } from '@/lib/memberAuth'

export const authInput = 'w-full min-w-0 rounded-xl border border-[#C9D6CE] bg-[#FFFDF9] px-3.5 py-2.5 min-h-[48px] text-base text-[#253F35] placeholder:text-[#68786F] focus:border-[#244E3D] focus:outline-none focus:ring-2 focus:ring-[#244E3D]/20'
export const authLabel = 'block text-[15px] font-bold leading-snug text-[#253F35] mb-1.5'
export const authHint = 'mt-1.5 text-[14px] leading-snug text-[#53675D]'
export const authSubmit = 'flex w-full min-h-[48px] items-center justify-center rounded-xl bg-[#244E3D] px-4 py-3 font-bold text-base text-white hover:bg-[#193B2D] active:bg-[#193B2D] disabled:cursor-not-allowed disabled:opacity-60'
export const authCard = 'rounded-2xl border border-[#D8E2D9] bg-white p-4 sm:p-6'

/** 延續商城的葉形識別，以重新排列的品牌字標取代原先的單字方塊。 */
export function MemberAuthBrand() {
  return (
    <Link href="/" className="inline-flex max-w-full min-h-[44px] items-center gap-2.5 text-[#244E3D]" aria-label="健康優選首頁">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#244E3D]">
        <svg className="h-10 w-10" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M35 12 C33 24 25 32 14 33 C14 22 22 14 35 12Z" fill="#FFFDF7"/>
          <path d="M34 13L19 28" stroke="#244E3D" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round"/>
          <circle cx="36" cy="34" r="2.5" fill="#C89343"/>
        </svg>
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[20px] font-bold tracking-wide">健康優選</span>
        <span className="mt-0.5 block text-[13px] font-medium tracking-wide text-[#53675D]">88 自醫社群</span>
      </span>
    </Link>
  )
}

export function MemberAuthLayout({ mode, next, children }: { mode: 'login' | 'signup' | 'done'; next: string; children: ReactNode }) {
  const isLogin = mode === 'login'
  return (
    <section className="bg-[#F5F5EC] px-4 pt-5 pb-6 sm:px-6 sm:pt-8 sm:pb-10">
      <div className="mx-auto w-full max-w-md min-w-0">
        <div className="mb-4 text-center"><MemberAuthBrand /></div>
        {mode !== 'done' && (
          <div className="mb-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h1 className="text-[24px] font-bold leading-tight text-[#244E3D]">{isLogin ? '會員登入' : '註冊新會員'}</h1>
              <Link href={memberAuthHref(isLogin ? '/signup' : '/login', next)} className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-bold text-[#244E3D] underline decoration-[#A5B9A9] underline-offset-4">
                {isLogin ? '註冊會員' : '已有帳號？登入'}
                <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true"/>
              </Link>
            </div>
            <p className="text-[15px] leading-relaxed text-[#53675D]">{isLogin ? '查看訂單、快速回購，歡迎回來。' : '查詢訂單、快速回購，常用門市不用重填。'}</p>
          </div>
        )}
        {children}
        <div className="mt-3 divide-y divide-[#D8E2D9] rounded-2xl border border-[#D8E2D9] bg-white px-3.5">
          <Link href="/orders" className="flex min-h-[56px] items-center gap-2.5 py-2.5 text-[#244E3D]">
            <ClipboardDocumentListIcon className="h-6 w-6 shrink-0" aria-hidden="true"/>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold">免登入查詢訂單</span><span className="block text-[14px] leading-snug text-[#53675D]">使用下單時的手機號碼</span></span>
            <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true"/>
          </Link>
          <a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer" className="flex min-h-[48px] items-center gap-2.5 py-2 text-[#244E3D]">
            <ChatBubbleLeftRightIcon className="h-6 w-6 shrink-0" aria-hidden="true"/>
            <span className="min-w-0 flex-1 text-[15px] font-bold">需要幫忙？LINE 客服</span>
            <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true"/>
          </a>
        </div>
      </div>
    </section>
  )
}
