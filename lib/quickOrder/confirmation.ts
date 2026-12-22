import { packageTitle, packageEta, type ShipPackage } from '../shipPackages'
import { packSize } from './packQuantity'

export interface ConfirmationItem {
  product_name: string
  variant_name: string | null
  quantity: number
  subtotal: number
}

const money = (n: number) => 'NT$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })

function itemLines(item: ConfirmationItem, index: number): string[] {
  const variant = item.variant_name?.trim() || ''
  const pack = packSize(variant)
  return [
    `${index + 1}. ${item.product_name.trim()}`,
    variant ? `　${variant} × ${item.quantity} 組` : `　數量 ${item.quantity} 件`,
    `　${pack ? `共 ${pack.count * item.quantity} ${pack.unit}｜` : ''}小計 ${money(item.subtotal)}`,
  ]
}

export function buildQuickOrderConfirmation(input: {
  customerName: string
  items: ConfirmationItem[]
  total: number
  store: { store_name: string; store_code?: string | null; address?: string | null; county?: string | null; district?: string | null }
  packages: ShipPackage<ConfirmationItem>[] | null
  siteUrl: string
}): string {
  const { customerName, items, total, store, packages, siteUrl } = input
  const storeName = store.store_name.endsWith('門市') ? store.store_name : store.store_name + '門市'
  const address = store.address || [store.county, store.district].filter(Boolean).join('')
  const detail = packages
    ? [`本次分 ${packages.length} 個包裹寄出，各包到店後分開付款。`, '', ...packages.flatMap((p, i) => [
        `【${packageTitle(p, i)}】${packageEta(p) ? ` ${packageEta(p)}` : ''}`,
        ...p.items.flatMap(itemLines),
        `本包取貨付款 ${money(p.amount)}`,
        '',
      ])]
    : items.flatMap((item, index) => [...itemLines(item, index), ''])
  return [
    `${customerName} 您好，訂單已成立！`,
    '請幫我核對以下訂購資料 😊',
    '',
    '📦 訂購明細',
    ...detail,
    '💰 取貨付款',
    `應付總額 ${money(total)}${packages ? `（${packages.length} 包合計）` : ''}`,
    '',
    '🏪 取貨門市',
    `7-11 ${storeName}`,
    ...(store.store_code ? [`店號 ${store.store_code}`] : []),
    ...(address ? [address] : []),
    '',
    '請確認商品、數量、金額和門市是否正確。如需修改，請直接回覆我。',
    '',
    packages ? '每個包裹到店後，7-11 會傳簡訊通知，取貨時付款即可。' : '到店後，7-11 會傳簡訊通知，取貨時付款即可。',
    '謝謝您的訂購 🙏',
    '',
    '🌿 健康優選線上商城',
    siteUrl,
  ].join('\n')
}
