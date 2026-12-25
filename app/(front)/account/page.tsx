'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ArrowPathIcon, ArrowRightOnRectangleIcon, BuildingStorefrontIcon, ChatBubbleLeftRightIcon,
  ChevronDownIcon, ChevronRightIcon, ClipboardDocumentListIcon, GiftIcon,
  MapPinIcon, PencilSquareIcon, ShoppingBagIcon, StarIcon, TruckIcon, UserCircleIcon,
} from '@heroicons/react/24/outline'
import { useUserAuth, useRequireUser } from '@/components/front/UserAuthContext'
import OrderProgress from '@/components/front/account/OrderProgress'
import { useMemberOrders } from '@/components/front/account/useMemberOrders'
import { useMyReferral } from '@/components/front/referral/useMyReferral'
import { memberOrderQuickStatus, orderStage, type MemberOrder } from '@/lib/memberOrders'
import { formatPrice } from '@/lib/utils'

const LINE_URL = 'https://line.me/ti/p/yJdrshwviU'
const maskPhone = (p?: string | null) => (p && /^09\d{8}$/.test(p) ? `${p.slice(0, 4)}-***-${p.slice(7)}` : '')
const shortDate = (iso: string) => { const d = new Date(new Date(iso).getTime() + 8 * 3600_000).toISOString(); return `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}` }
const panel = 'min-w-0 rounded-2xl border border-[#E1E5D9] bg-white'
const action = 'inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl px-2.5 text-sm font-bold text-[#214D3B] hover:bg-[#E8EFE7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#214D3B]'
const quickAction = 'flex min-w-0 min-h-[73px] flex-col items-center justify-center gap-1.5 rounded-xl px-1.5 py-2 text-center text-[#214D3B] hover:bg-[#E8EFE7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#214D3B] big:min-h-[88px]'
const rebuyLimit = 2
const reviewLimit = 2

interface MemberProfile {
  name?: string | null
  phone?: string | null
  default_store_name?: string | null
}

export default function AccountDashboard() {
  const router = useRouter()
  const { user, loading } = useRequireUser()
  const { authedFetch, signOut } = useUserAuth()
  const { orders, rebuy, reviewable, loading: loadingOrders, error: ordersError, reload, addToCart } = useMemberOrders(!!user)
  const [profile, setProfile] = useState<MemberProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileFailed, setProfileFailed] = useState(false)
  const { referral } = useMyReferral()
  const [linking, setLinking] = useState(false)
  const [linkMessage, setLinkMessage] = useState<string | null>(null)
  const [showAllRebuy, setShowAllRebuy] = useState(false)
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (!user) return
    let mounted = true
    setProfile(null)
    setProfileLoading(true)
    setProfileFailed(false)
    authedFetch('/api/account/profile').then(r => r.json()).then(p => {
      if (!mounted) return
      if (p.success) setProfile(p.data)
      else setProfileFailed(true)
    }).catch(() => { if (mounted) setProfileFailed(true) })
      .finally(() => { if (mounted) setProfileLoading(false) })
    return () => { mounted = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const linkOldOrders = async () => {
    if (linking) return
    setLinking(true)
    try {
      const d = await (await authedFetch('/api/account/link-orders', { method: 'POST' })).json()
      setLinkMessage(d.success ? (d.linked > 0 ? `成功找回 ${d.linked} 筆舊訂單` : '沒有找到可找回的舊訂單') : (d.error || '找回失敗'))
      if (d.success) reload()
    } catch {
      setLinkMessage('暫時無法找回訂單，請稍後再試。')
    } finally {
      setLinking(false)
    }
  }

  const logout = async () => {
    if (signingOut) return
    setSigningOut(true)
    try { await signOut(); router.push('/') } finally { setSigningOut(false) }
  }

  if (loading) return <div className="py-20 text-center text-[#526358]">載入中...</div>
  if (!user) return null

  const displayName: string = profile?.name || (user.user_metadata?.name as string) || user.email?.split('@')[0] || '會員'
  const pickup = orders.filter(o => memberOrderQuickStatus(o) === 'pickup')
  const active = orders.filter(o => {
    const status = memberOrderQuickStatus(o)
    return status === 'processing' || status === 'shipped'
  })
  const counts = {
    processing: active.filter(o => memberOrderQuickStatus(o) === 'processing').length,
    shipped: active.filter(o => memberOrderQuickStatus(o) === 'shipped').length,
    pickup: pickup.length,
  }
  const orderReady = !loadingOrders && !ordersError
  const statusLinks = [
    { icon: ClipboardDocumentListIcon, label: '處理中', n: counts.processing, href: '/account/orders?tab=processing' },
    { icon: TruckIcon, label: '已出貨', n: counts.shipped, href: '/account/orders?tab=shipped' },
    { icon: BuildingStorefrontIcon, label: '待取貨', n: counts.pickup, href: '/account/orders?tab=pickup' },
    { icon: StarIcon, label: '待評價', n: reviewable.length, href: orderReady && reviewable.length ? '#reviews' : '/account/orders?tab=done' },
  ]

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-4xl space-y-3 px-3 pb-7 pt-3 sm:px-5 sm:py-7">

        {/* 個人資料：維持手機遮蔽，姓名與門市不因長度而被截斷。 */}
        <section className="rounded-2xl bg-[#214D3B] px-4 py-3.5 text-white sm:p-5" aria-label="會員資料">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#3C6351] text-2xl font-bold text-white sm:h-14 sm:w-14" aria-hidden>
              {Array.from(displayName)[0]}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold leading-snug sm:text-2xl">{displayName}，您好</h1>
              <p className="mt-1 text-sm leading-snug text-[#DCE8DD] tabular-nums">
                {profileLoading ? '資料載入中…' : profileFailed ? '個人資料暫時無法取得' : maskPhone(profile?.phone) || '還沒填寫手機'}
              </p>
              {profile?.default_store_name && (
                <p className="mt-1 flex items-start gap-1.5 text-sm leading-snug text-[#E7EEE6]">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span className="min-w-0 break-words">常用門市：7-11 {profile.default_store_name}</span>
                </p>
              )}
              {!profileLoading && !profileFailed && !profile?.default_store_name && (
                <Link href="/account/profile" className="mt-1 inline-flex min-h-[28px] items-center gap-1 text-sm text-[#E7EEE6] underline underline-offset-2">設定常用門市</Link>
              )}
            </div>
            <Link href="/account/profile" className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-white/40 px-2.5 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <PencilSquareIcon className="h-4 w-4" aria-hidden />編輯
            </Link>
          </div>
        </section>

        <div className="grid min-w-0 gap-3 md:grid-cols-2 md:items-start">
          {/* 訂單狀態與提醒集中；數量和實際篩選共用同一套條件。 */}
          <section className={panel} aria-labelledby="my-orders-heading">
            <div className="flex items-center justify-between gap-2 px-3.5 pt-1.5">
              <h2 id="my-orders-heading" className="min-w-0 text-lg font-bold text-[#214D3B]">我的訂單</h2>
              <Link href="/account/orders" className={action}>全部訂單 <ChevronRightIcon className="h-4 w-4" aria-hidden /></Link>
            </div>
            <ul className="grid grid-cols-4 gap-0.5 px-2 pb-2 big:grid-cols-2">
              {statusLinks.map(({ icon: Icon, label, href, n }) => (
                <li key={label} className="min-w-0">
                  <Link href={href} className="flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-0.5 py-2 text-center hover:bg-[#E8EFE7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#214D3B]"
                    aria-label={orderReady ? `${label} ${n} ${label === '待評價' ? '項' : '筆'}` : label}>
                    <span className="flex items-center justify-center gap-1.5">
                      <Icon className="h-6 w-6 shrink-0 text-[#214D3B]" aria-hidden />
                      <span className={`min-w-[18px] text-sm font-bold tabular-nums ${orderReady && n > 0 ? 'rounded-full bg-[#F5E7C9] px-1.5 py-0.5 text-[#82521B]' : 'text-[#68786B]'}`}>{orderReady ? n : '—'}</span>
                    </span>
                    <span className="text-[14px] font-semibold leading-snug text-[#31483D]">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {loadingOrders ? (
              <p className="border-t border-[#E1E5D9] px-4 py-2.5 text-sm text-[#526358]" role="status">正在讀取訂單…</p>
            ) : ordersError ? (
              <div className="flex flex-wrap items-center justify-between gap-x-2 border-t border-[#E1E5D9] px-3.5 text-sm text-[#82521B]" role="status">
                <span className="py-2">訂單暫時無法取得</span>
                <button type="button" className={action} onClick={() => reload()}>重新載入</button>
              </div>
            ) : pickup.length > 0 ? (
              <Link href="/account/orders?tab=pickup" className="flex min-h-[48px] items-center gap-2 rounded-b-2xl border-t border-[#D5E6D5] bg-[#EDF5EB] px-3.5 py-2.5 text-sm font-bold text-[#214D3B]">
                <BuildingStorefrontIcon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 break-words">有 {pickup.length} 筆包裹已到店，請記得取貨</span>
                <ChevronRightIcon className="h-4 w-4 shrink-0" aria-hidden />
              </Link>
            ) : active.length > 0 ? (
              <Link href="/account/orders?tab=active" className="flex min-h-[44px] items-center gap-2 border-t border-[#E1E5D9] px-3.5 py-2 text-sm font-semibold text-[#214D3B]">
                <span className="min-w-0 flex-1">有 {active.length} 筆進行中的訂單</span>
                <span className="shrink-0">查看進度</span><ChevronRightIcon className="h-4 w-4 shrink-0" aria-hidden />
              </Link>
            ) : (
              <p className="border-t border-[#E1E5D9] px-3.5 py-2.5 text-center text-sm text-[#526358]">目前沒有進行中的訂單</p>
            )}
          </section>

          {/* 常用入口在回購清單之前，所有功能直接顯示。 */}
          <nav aria-label="會員服務" className={panel}>
            <h2 className="px-3.5 pb-0.5 pt-3 text-lg font-bold text-[#214D3B]">常用功能</h2>
            <div className="grid grid-cols-3 gap-1 px-2.5 pb-2.5 big:grid-cols-2">
              <Link href="/account/profile" className={quickAction}>
                <UserCircleIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">個人資料</span>
              </Link>
              <Link href="/account/addresses" className={quickAction}>
                <MapPinIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">收件人與門市</span>
              </Link>
              <Link href="#rebuy" className={quickAction}>
                <ArrowPathIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">再買一次</span>
              </Link>
              <Link href="/account/invite" className={quickAction}>
                <GiftIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">邀請親友</span>
              </Link>
              <a href={LINE_URL} target="_blank" rel="noopener noreferrer" className={quickAction}>
                <ChatBubbleLeftRightIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">LINE 客服</span>
              </a>
              <button type="button" onClick={logout} disabled={signingOut} className={quickAction + ' text-[#526358] disabled:opacity-50'}>
                <ArrowRightOnRectangleIcon className="h-6 w-6 shrink-0" aria-hidden /><span className="text-[14px] font-semibold leading-tight">{signingOut ? '登出中…' : '登出'}</span>
              </button>
            </div>
            {referral?.stats && (referral.stats.visits > 0 || referral.stats.friends > 0) && (
              <Link href="/account/invite" className="block border-t border-[#E1E5D9] px-3.5 py-2.5 text-sm leading-snug text-[#526358]">
                {referral.stats.visits} 次推薦點擊・{referral.stats.friends} 位親友下單
              </Link>
            )}
          </nav>
        </div>

        {/* 到店提示照原本只顯示有效取貨提醒；詳細訂單下移，避免擋住常用入口。 */}
        {orderReady && pickup.length > 0 && (
          <section className={panel + ' overflow-hidden'} aria-labelledby="pickup-heading">
            <div className="flex items-center justify-between gap-2 px-3.5 pt-1.5">
              <h2 id="pickup-heading" className="text-lg font-bold text-[#214D3B]">待取貨包裹</h2>
              <Link href="/account/orders?tab=pickup" className={action}>查看全部 <ChevronRightIcon className="h-4 w-4" aria-hidden /></Link>
            </div>
            <ul className="divide-y divide-[#E1E5D9] px-3.5">
              {pickup.slice(0, 3).map(o => (
                <li key={`${o.kind}-${o.id}`}>
                  <Link href="/account/orders?tab=pickup" className="flex min-h-[58px] flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-bold text-[#214D3B]">7-11 {o.store_name || '取貨門市'}</p>
                      <p className="mt-0.5 break-words text-sm text-[#526358]">{o.order_no}・取貨時付款</p>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums text-[#214D3B]">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="border-t border-[#E1E5D9] px-3.5 py-2.5 text-sm text-[#526358]">到櫃台報取件人姓名或手機號碼即可取貨。</p>
          </section>
        )}

        {orderReady && active.length > 0 && (
          <section className={panel} aria-labelledby="active-heading">
            <div className="flex items-center justify-between gap-2 px-3.5 pt-1.5">
              <h2 id="active-heading" className="text-lg font-bold text-[#214D3B]">進行中的訂單</h2>
              <Link href="/account/orders?tab=active" className={action}>{active.length} 筆 <ChevronRightIcon className="h-4 w-4" aria-hidden /></Link>
            </div>
            <ul className="space-y-2 px-3.5 pb-3.5">
              {active.slice(0, 2).map(o => <ActiveOrder key={`${o.kind}-${o.id}`} order={o} />)}
            </ul>
          </section>
        )}

        {/* 找回舊訂單維持原本顯示條件，不擴張身分連結的權限。 */}
        {orderReady && profile?.phone && orders.length === 0 && (
          <section className="rounded-2xl border border-[#E9DDC6] bg-[#FAF5E8] p-3.5">
            <p className="font-bold text-[#654B27]">註冊前有下過單嗎？</p>
            <p className="mt-1 text-sm leading-relaxed text-[#654B27]">可以找回使用同一支手機下的舊訂單。</p>
            <button onClick={linkOldOrders} disabled={linking} className="mt-2 min-h-[44px] rounded-xl bg-[#214D3B] px-4 text-sm font-bold text-white hover:bg-[#183B2D] disabled:opacity-50">{linking ? '查找中…' : '找回舊訂單'}</button>
            {linkMessage && <p className="mt-2 text-sm text-[#654B27]" role="status">{linkMessage}</p>}
          </section>
        )}
        {linkMessage && orders.length > 0 && <p className="rounded-xl bg-[#E8EFE7] px-3.5 py-2 text-sm text-[#214D3B]" role="status">{linkMessage}</p>}

        <section id="rebuy" className={panel + ' scroll-mt-24'} aria-labelledby="rebuy-heading">
          <div className="flex items-center justify-between gap-2 px-3.5 pt-1.5">
            <h2 id="rebuy-heading" className="text-lg font-bold text-[#214D3B]">再買一次</h2>
            {orderReady && rebuy.length > 0 ? <Link href="/cart" className={action}>購物車 <ChevronRightIcon className="h-4 w-4" aria-hidden /></Link> : <Link href="/shop" className={action}>逛商城 <ChevronRightIcon className="h-4 w-4" aria-hidden /></Link>}
          </div>
          {loadingOrders || ordersError ? (
            <p className="px-3.5 pb-3 text-sm text-[#526358]">{loadingOrders ? '正在讀取常買商品…' : '暫時無法取得常買商品'}</p>
          ) : rebuy.length === 0 ? (
            <p className="px-3.5 pb-3 text-sm text-[#526358]">購買過的商品會顯示在這裡，方便下次回購。</p>
          ) : (
            <>
              <p className="px-3.5 text-sm text-[#526358]">常買商品・依目前售價與庫存</p>
              <ul className="divide-y divide-[#E1E5D9] px-3.5">
                {rebuy.slice(0, showAllRebuy ? undefined : rebuyLimit).map(r => (
                  <li key={r.variant_id} className="flex min-w-0 items-center gap-2.5 py-3 big:flex-wrap">
                    <Link href={`/products/${r.slug}`} className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E1E5D9] bg-[#F7F5EE]">
                      {r.cover_image_url ? <Image src={r.cover_image_url} alt={r.product_name} fill className="object-contain" sizes="56px" /> : <span className="flex h-full items-center justify-center"><ShoppingBagIcon className="h-6 w-6 text-[#526358]" aria-hidden /></span>}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/products/${r.slug}`} className="block break-words font-bold leading-snug text-[#214D3B]">{r.product_name}</Link>
                      <p className="mt-0.5 break-words text-[13px] leading-snug text-[#526358]">{r.variant_name}・買過 {r.times} 次</p>
                      <p className="mt-0.5 font-bold tabular-nums text-[#214D3B]">{formatPrice(r.sale_price)}</p>
                    </div>
                    <button type="button" onClick={() => addToCart(r)} disabled={r.stock_qty <= 0}
                      className="min-h-[44px] shrink-0 rounded-xl bg-[#214D3B] px-2.5 text-[13px] font-bold text-white hover:bg-[#183B2D] disabled:bg-[#E8EAE6] disabled:text-[#68786B] big:ml-auto">
                      {r.stock_qty > 0 ? '加入購物車' : '暫時缺貨'}
                    </button>
                  </li>
                ))}
              </ul>
              {rebuy.length > rebuyLimit && (
                <button type="button" aria-expanded={showAllRebuy} onClick={() => setShowAllRebuy(v => !v)} className="flex min-h-[44px] w-full items-center justify-center gap-1.5 border-t border-[#E1E5D9] px-3 py-2 text-sm font-bold text-[#214D3B] hover:bg-[#F3F5EF]">
                  {showAllRebuy ? '收合常買商品' : `查看全部 ${rebuy.length} 項常買商品`}<ChevronDownIcon className={`h-4 w-4 ${showAllRebuy ? 'rotate-180' : ''}`} aria-hidden />
                </button>
              )}
            </>
          )}
        </section>

        {orderReady && reviewable.length > 0 && (
          <section id="reviews" className={panel + ' scroll-mt-24'} aria-labelledby="review-heading">
            <div className="flex items-center justify-between gap-2 px-3.5 pt-3">
              <h2 id="review-heading" className="text-lg font-bold text-[#214D3B]">待評價商品</h2>
              <span className="rounded-full bg-[#F5E7C9] px-2 py-0.5 text-sm font-bold text-[#82521B]">{reviewable.length} 項</span>
            </div>
            <ul className="divide-y divide-[#E1E5D9] px-3.5">
              {reviewable.slice(0, showAllReviews ? undefined : reviewLimit).map(r => (
                <li key={r.product_id}>
                  <Link href={`/products/${r.slug}#write-review`} className="flex min-h-[58px] items-center gap-2.5 py-2.5">
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E1E5D9] bg-[#F7F5EE]">
                      {r.cover_image_url ? <Image src={r.cover_image_url} alt="" fill className="object-contain" sizes="44px" /> : <span className="flex h-full items-center justify-center"><ShoppingBagIcon className="h-5 w-5 text-[#526358]" aria-hidden /></span>}
                    </span>
                    <span className="min-w-0 flex-1 break-words font-semibold text-[#214D3B]">{r.product_name}</span>
                    <span className="shrink-0 text-sm font-bold text-[#82521B]">寫評價</span><ChevronRightIcon className="h-4 w-4 shrink-0 text-[#82521B]" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            {reviewable.length > reviewLimit && (
              <button type="button" aria-expanded={showAllReviews} onClick={() => setShowAllReviews(v => !v)} className="flex min-h-[44px] w-full items-center justify-center gap-1.5 border-t border-[#E1E5D9] px-3 py-2 text-sm font-bold text-[#214D3B] hover:bg-[#F3F5EF]">
                {showAllReviews ? '收合待評價商品' : `查看全部 ${reviewable.length} 項待評價商品`}<ChevronDownIcon className={`h-4 w-4 ${showAllReviews ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

function ActiveOrder({ order: o }: { order: MemberOrder }) {
  const names = o.items.map(i => i.name)
  const thumb = o.items.find(i => i.image)
  return (
    <li className="rounded-xl border border-[#E1E5D9] p-3">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <p className="text-sm text-[#526358]">{o.kind === 'group_buy' ? '團購・' : ''}{shortDate(o.created_at)} 下單</p>
          <p className="break-all text-[13px] text-[#526358]">{o.order_no}</p>
        </div>
        <p className="shrink-0 font-bold text-[#214D3B] tabular-nums">{formatPrice(o.total)}</p>
      </div>
      <div className="my-2.5 flex items-center gap-2.5">
        {thumb?.image && <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#F7F5EE]"><Image src={thumb.image} alt="" fill className="object-contain" sizes="44px" /></span>}
        <div className="min-w-0 flex-1">
          <p className="break-words font-bold leading-snug text-[#214D3B]">{names.slice(0, 2).join('、')}{names.length > 2 && ` 等 ${names.length} 樣`}</p>
          {o.store_name && <p className="mt-0.5 break-words text-sm text-[#526358]">取貨：7-11 {o.store_name}</p>}
        </div>
      </div>
      <OrderProgress stage={orderStage(o)} />
    </li>
  )
}
