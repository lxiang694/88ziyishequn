'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline'
import GroupBuyStrip from './groupBuy/GroupBuyStrip'
import type { CampaignTeaser } from '@/lib/groupBuy/repo'

/** 品牌首屏：先讓客人認識小莊的選品理念，再回到購物與搜尋。 */
export default function HomeHero({ onShop, groupBuy = null }: {
  onShop: () => void
  groupBuy?: CampaignTeaser | null
}) {
  return (
    <section aria-labelledby="home-hero-title" className="bg-[#F7F5EE] text-[#244E3D]">
      <GroupBuyStrip campaign={groupBuy} />
      <div className="mx-auto max-w-5xl px-4 pt-4 pb-2 sm:px-6 sm:py-8">
        <div className="overflow-hidden rounded-2xl border border-[#E1E5D9] bg-[#FFFDF7] sm:rounded-3xl">
          <div className="grid grid-cols-[minmax(0,1fr)_32%] big:grid-cols-1 sm:grid-cols-[minmax(0,1fr)_40%]">
            <div className="min-w-0 flex flex-col justify-center p-4 sm:p-8 lg:p-10">
              <p className="mb-2 text-[13px] font-semibold tracking-wide text-[#52695A] sm:text-[15px]">88 自醫社群</p>
              <h1 id="home-hero-title" className="text-[24px] font-bold leading-[1.35] sm:text-[36px] lg:text-[42px] tracking-tight">
                日常保養，<br />小莊幫你挑。
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[#526358] sm:mt-3 sm:text-[17px]">
                從健康保養到生活好物，<br className="hidden sm:block" />分享挑選理由，讓你買得明白。
              </p>
            </div>
            <div className="relative min-h-[160px] bg-[#E6EFE8] big:hidden sm:min-h-[260px]">
              <Image src="/images/brand-home.webp" alt="" fill priority sizes="(max-width: 640px) 32vw, 400px" className="object-cover object-center" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-[#E1E5D9] px-4 py-3 sm:px-8 sm:py-4 lg:px-10">
            <button type="button" onClick={onShop} className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#244E3D] px-3 py-2.5 text-[16px] font-bold text-white transition-colors hover:bg-[#193B2D] sm:flex-none sm:px-6">
              看人氣商品 <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <Link href="/health-quiz" className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#C8D7CA] px-3 py-2.5 text-[16px] font-semibold text-[#244E3D] hover:bg-[#E6EFE8] sm:flex-none sm:px-6">
              幫我挑 <ArrowRightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ul aria-label="購物服務" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-3 text-[13px] font-medium leading-snug text-[#405B4C] sm:gap-6 sm:text-sm">
          {['7-11 取貨付款', '免註冊下單'].map(label => (
            <li key={label} className="inline-flex items-center gap-1">
              <CheckIcon className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />{label}
            </li>
          ))}
          <li><a href="https://line.me/ti/p/yJdrshwviU" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[28px] items-center gap-1 underline underline-offset-4">
            <CheckIcon className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />LINE 客服
          </a></li>
        </ul>
      </div>
    </section>
  )
}
