'use client'
import ShareCard from '@/components/front/referral/ShareCard'
import { copyText } from '@/components/front/referral/referralClient'
import { SuccessPackages, type PackageLine } from '@/components/front/ShipPackages'
import { splitPackages, type ShipGroups } from '@/lib/shipPackages'
import { CheckIcon, ClipboardDocumentIcon, MapPinIcon, ShoppingBagIcon, ChatBubbleLeftRightIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { formatPrice, formatDateTime } from '@/lib/utils'

interface OrderItem {
  id: number
  variant_id?: number | null
  product_name_snapshot: string
  product_image_snapshot: string | null
  variant_name_snapshot: string
  unit_price: number
  quantity: number
  subtotal: number
}

interface Order {
  order_no: string
  order_status: string
  customer_name: string
  phone: string
  total_amount: number
  items_count: number
  store_name: string
  store_address: string
  county: string
  district: string
  created_at: string
  order_items: OrderItem[]
  ship_groups?: ShipGroups
}

const card = 'min-w-0 rounded-2xl border border-[#dce4db] bg-white'
const primary = 'flex min-h-12 min-w-0 items-center justify-center rounded-xl bg-[#244e3d] px-2 py-2.5 text-center text-[15px] font-bold text-white transition-colors hover:bg-[#183b2e]'
const secondary = 'flex min-h-12 min-w-0 items-center justify-center rounded-xl border border-[#cbd9d0] px-2 py-2.5 text-center text-[15px] font-bold text-[#244e3d] transition-colors hover:bg-[#edf3ee]'

function OrderSuccessContent() {
  const searchParams = useSearchParams()
  const order_no = searchParams.get('order_no') || ''
  const [result, setResult] = useState<{ number: string; order: Order | null } | null>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    setCopyStatus('idle')
    if (!order_no) return
    let active = true
    fetch(`/api/orders/by-order-no/${encodeURIComponent(order_no)}`)
      .then(r => r.json())
      .then(d => {
        if (active) setResult({ number: order_no, order: d.success ? d.data : null })
      })
      .catch(() => { if (active) setResult({ number: order_no, order: null }) })
    return () => { active = false }
  }, [order_no])

  const loading = Boolean(order_no && result?.number !== order_no)
  const order = order_no && result?.number === order_no ? result.order : null
  const packages = order ? splitPackages<PackageLine & { variant_id?: number | null }>((order.order_items || []).map(i => ({
    key: i.id, variant_id: i.variant_id, name: i.product_name_snapshot, variant: i.variant_name_snapshot,
    quantity: i.quantity, subtotal: i.subtotal,
  })), order.ship_groups || {}) : null

  return (
    <div className="mx-auto max-w-2xl px-4 pb-5 pt-5 sm:px-6 sm:pt-8">
      <header className="mb-4 flex items-start gap-3 px-0.5">
        {order && (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e1eee4] text-[#244e3d]">
            <CheckIcon className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-[25px] font-bold leading-tight tracking-tight text-[#244e3d] sm:text-[28px]">
            {order ? '下單成功' : loading ? '正在載入訂單' : '訂單資訊暫時無法讀取'}
          </h1>
          <p className="mt-1 text-[15px] leading-relaxed text-[#55675d]">
            {order ? '謝謝您的訂購，我們會盡快為您備貨。' : loading ? '請稍候，正在為您取得訂單明細。' : '請先查詢訂單確認是否成立，避免重複下單。'}
          </p>
        </div>
      </header>

      <section className={card} aria-label="訂單摘要">
        {order_no && (
          <div className="px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <p className="text-sm font-medium text-[#55675d]">訂單編號</p>
              <button type="button" onClick={async () => setCopyStatus(await copyText(order_no) ? 'copied' : 'failed')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#244e3d] hover:bg-[#edf3ee]">
                <ClipboardDocumentIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {copyStatus === 'copied' ? '已複製' : '複製'}
              </button>
            </div>
            <p className="select-all break-all text-[17px] font-bold leading-snug tracking-normal text-[#244e3d] tabular-nums sm:text-xl">{order_no}</p>
            <p className="mt-1 text-sm leading-relaxed text-[#55675d]" aria-live="polite">
              {copyStatus === 'failed' ? '複製未成功，您可以長按編號手動複製。' : copyStatus === 'copied' ? '訂單編號已複製，可供日後查詢。' : '可複製或截圖保留，方便日後查詢。'}
            </p>
          </div>
        )}
        {order && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t border-[#e8ede7] px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#55675d]">應付總金額</p>
                <p className="mt-0.5 break-words text-[28px] font-bold leading-tight text-[#244e3d] tabular-nums">{formatPrice(order.total_amount)}</p>
              </div>
              <div className="text-[14px] font-semibold leading-relaxed text-[#244e3d]">
                {packages ? `分 ${packages.length} 次取貨付款` : '7-11 取貨付款'}
              </div>
            </div>
            <div className="flex items-start gap-2.5 border-t border-[#e8ede7] px-4 py-3.5 sm:px-5">
              <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#244e3d]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#55675d]">取貨門市</p>
                <p className="mt-0.5 break-words text-[16px] font-semibold leading-snug text-[#233b30]">{order.store_name || '請至訂單查詢確認'}</p>
                {(order.county || order.district) && <p className="mt-0.5 break-words text-sm text-[#55675d]">{order.county}{order.district}</p>}
                {order.store_address && <p className="mt-0.5 break-words text-sm leading-relaxed text-[#55675d]">{order.store_address}</p>}
              </div>
            </div>
          </>
        )}
        <div className="border-t border-[#e8ede7] px-4 py-3.5 sm:px-5">
          <div className="grid grid-cols-2 gap-2.5">
            <Link href="/orders" className={primary}>查詢訂單</Link>
            <Link href="/" className={secondary}>繼續購物</Link>
          </div>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#55675d]">使用下單時的手機號碼即可查詢。</p>
        </div>
      </section>

      {packages && <div className="mt-4"><SuccessPackages packages={packages} total={order!.total_amount} /></div>}

      {order && (
        <section className={`${card} mt-4`} aria-labelledby="order-details">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#e8ede7] px-4 py-3.5 sm:px-5">
            <h2 id="order-details" className="text-[17px] font-bold text-[#233b30]">訂單明細 <span className="ml-1 text-sm font-medium text-[#55675d]">{order.items_count} 件</span></h2>
            <time className="text-[13px] text-[#55675d] tabular-nums">{formatDateTime(order.created_at)}</time>
          </div>
          <ul className="divide-y divide-[#edf0eb] px-4 sm:px-5">
            {order.order_items?.map(item => (
              <li key={item.id} className="grid grid-cols-[56px_minmax(0,1fr)] items-start gap-3 py-3.5">
                <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-[#eef0ec] bg-[#f8f9f6]">
                  {item.product_image_snapshot
                    ? <Image src={item.product_image_snapshot} alt="" fill className="object-contain" sizes="56px" />
                    : <ShoppingBagIcon className="h-6 w-6 text-[#75877c]" aria-hidden="true" />}
                </div>
                <div className="min-w-0">
                  <p className="break-words text-[16px] font-semibold leading-snug text-[#233b30]">{item.product_name_snapshot}</p>
                  <p className="mt-1 break-words text-sm leading-snug text-[#55675d]">{item.variant_name_snapshot}</p>
                  <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-sm text-[#55675d] tabular-nums">{formatPrice(item.unit_price)} × {item.quantity}</p>
                    <p className="ml-auto break-words text-[15px] font-bold text-[#233b30] tabular-nums">{formatPrice(item.subtotal)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-[#e8ede7] px-4 py-3.5 text-sm sm:px-5">
            <div className="flex flex-wrap justify-between gap-2 text-[#55675d]"><span>商品小計</span><span className="tabular-nums">{formatPrice(order.total_amount)}</span></div>
            <div className="flex flex-wrap justify-between gap-2 text-[#55675d]"><span>運費</span><span className="font-semibold text-[#244e3d]">免運</span></div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#e8ede7] pt-3.5">
              <span className="text-[15px] font-semibold text-[#233b30]">合計</span>
              <strong className="ml-auto text-xl text-[#244e3d] tabular-nums">{formatPrice(order.total_amount)}</strong>
            </div>
          </div>
        </section>
      )}

      {order && (
        <section className={`${card} mt-4 px-4 py-4 sm:px-5`} aria-labelledby="next-steps">
          <h2 id="next-steps" className="text-[17px] font-bold text-[#233b30]">接下來怎麼取貨？</h2>
          <ol className="mt-3 space-y-3.5">
            {[
              { title: '確認訂單與備貨', body: '約 1 個工作日內確認，不另傳通知。現貨約 3 個工作日寄出，預購商品約 7 個工作日。' },
              { title: '等待到店簡訊', body: '商品到達 7-11 後，門市會傳簡訊通知您。' },
              { title: '到門市取貨付款', body: '告知取件人姓名或手機號碼，現場以現金或行動支付付款。網站訂單編號無法在 7-11 查詢。' },
            ].map((step, index) => (
              <li key={step.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf3ee] text-sm font-bold text-[#244e3d]" aria-hidden="true">{index + 1}</span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#233b30]">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#55675d]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={`${card} mt-4 px-4 py-3.5 sm:px-5`} aria-label="訂單與會員服務">
        <div className="flex items-start gap-2.5">
          <ChatBubbleLeftRightIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#244e3d]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold text-[#233b30]">有問題，直接找小莊</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#55675d]">訂單變更、退換貨或商品問題，都可以透過 LINE 聯絡我。</p>
            <a href="https://line.me/ti/p/yw13134" target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-bold text-[#244e3d] underline underline-offset-4">LINE 客服（yw13134）<ChevronRightIcon className="h-4 w-4" aria-hidden="true" /></a>
          </div>
        </div>
        <div className="mt-2 border-t border-[#e8ede7] pt-3">
          <p className="text-sm leading-relaxed text-[#55675d]">註冊後可用同一手機號碼關聯訂單，下次結帳自動帶入資料。</p>
          <Link href="/signup" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-[#244e3d]">免費註冊會員<ChevronRightIcon className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </section>

      {order && <ShareCard className="mt-4" icon="" title="分享給家人朋友"
        subtitle="把健康優選分享給需要的親友，7-11 取貨再付款。"
        message="跟你分享健康優選，商品介紹清楚，7-11 取貨付款，有需要可以看看。"
        medium="order_success" />}
    </div>
  )
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="px-4 py-12 text-center text-[#55675d]">載入訂單資訊中...</div>}>
      <OrderSuccessContent />
    </Suspense>
  )
}
