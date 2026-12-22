import { matchVariants, isConfident, MIN_AUTO_SCORE, type ProductRow, type VariantCandidate } from './match'
import type { ParsedItem } from './parse'

export type PhysicalUnit = '瓶' | '盒' | '包' | '罐' | '入' | '支'
const chineseCounts: Record<string, number> = { 一: 1, 單: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 }
const units = new Set<string>(['瓶', '盒', '包', '罐', '入', '支'])
export function isPhysicalUnit(value: string): value is PhysicalUnit { return units.has(value) }

/** 僅辨識明確的包裝數量，不把複合組合或劑量誤當成瓶數。 */
export function packSize(variant: string): { count: number; unit: PhysicalUnit } | null {
  const m = /^(\d{1,3}|[單一二兩三四五六七八九十])\s*(瓶|盒|包|罐|入|支)(?:裝)?(?:\s*\([^()+＋]*\))?$/.exec(variant.normalize('NFKC').trim())
  if (!m) return null
  const count = chineseCounts[m[1]] ?? Number(m[1])
  return count > 0 ? { count, unit: m[2] as PhysicalUnit } : null
}

/** 同一商品優先選符合顧客實際件數的規格，再換算需要的組數。 */
export function resolvePackQuantity(candidates: VariantCandidate[], count: number, unit: PhysicalUnit) {
  const top = candidates[0]
  if (!top) return null
  const compatible = candidates.filter(c => c.product_id === top.product_id)
    .map(c => ({ candidate: c, pack: packSize(c.variant_name) }))
    .filter(r => r.pack?.unit === unit && count % r.pack.count === 0)
    .sort((a, b) => {
      // 優先選有足夠庫存的規格，再選最大、最接近需求的包裝。
      const available = (r: typeof a) => r.candidate.stock_qty >= count / r.pack!.count ? 1 : 0
      return available(b) - available(a) || b.pack!.count - a.pack!.count || b.candidate.score - a.candidate.score
    })
  if (!compatible.length) return null
  const { candidate, pack } = compatible[0]
  return { candidate, quantity: count / pack!.count }
}

/** 比對商品名稱與規格，保留顧客寫下的實際數量。 */
export function resolveParsedItem(item: ParsedItem, key: string, ids: number[], catalog: ProductRow[], norm: (value: string) => string) {
  const q = key.replace(/^(?:omega[\s-]?3|歐米伽3)$/,'魚油').replace(/^(?:記憶枕|枕頭|頸枕)/,'護頸枕').replace(/^coq10$/,'輔酶q10').replace(/維他命/g,'維生素').replace(/^(?:d3|維d3)$/i,'維生素d3')
    const size = q.match(/枕\s*([sml])(?:款)?$/i)?.[1]
    const base = size ? q.replace(/\s*[sml](?:款)?$/i,'') : q
    const rankedCandidates = matchVariants(base,catalog,10000).map(c=>{
      const productName = norm(c.product_name)
      const direct = base.length>=2 && productName.includes(base)
      if (!direct && !ids.includes(c.product_id)) return c
      const exactSize = size && norm(c.variant_name).startsWith(size)
      return {...c, score:exactSize ? 1.4 : size ? 0 : productName === base ? Math.max(c.score,1.6) : Math.max(c.score,0.68)}
    }).sort((a,b)=>b.score-a.score)
    const top = rankedCandidates[0]
    // 分數太低就不預選。看起來已經選好、其實選錯，比空著更危險
    const physicalUnit = item.requested_unit && isPhysicalUnit(item.requested_unit) ? item.requested_unit : null
    const pack = physicalUnit && top && top.score >= MIN_AUTO_SCORE ? resolvePackQuantity(rankedCandidates, item.quantity, physicalUnit) : null
    const autoSelect = physicalUnit ? pack?.candidate ?? null : top && top.score >= MIN_AUTO_SCORE ? top : null
    const quantity = pack?.quantity ?? item.quantity
    const candidates = (autoSelect ? [autoSelect, ...rankedCandidates.filter(c => c.variant_id !== autoSelect.variant_id)] : rankedCandidates).slice(0,5)
    const otherProducts = autoSelect ? rankedCandidates.filter(c => c.product_id !== autoSelect.product_id) : []
    return {
      raw: physicalUnit ? `${item.raw} ${item.quantity}${physicalUnit}` : item.raw,
      quantity,
      requested_count: physicalUnit ? item.quantity : null,
      requested_unit: physicalUnit,
      selected: autoSelect,
      candidates,
      confident: !!autoSelect && !ids.length && !size && (physicalUnit ? isConfident([autoSelect, ...otherProducts]) : isConfident(candidates)),
      stock_warning: autoSelect && autoSelect.stock_qty < quantity
        ? `庫存只剩 ${autoSelect.stock_qty}`
        : null,
    }
}
