export const NUTRIENT_CATEGORIES = [
  { id: 'vitamins', label: '維生素', mark: 'A' },
  { id: 'minerals', label: '礦物質', mark: 'Mg' },
  { id: 'fatty-acids', label: '脂肪酸', mark: 'ω' },
  { id: 'protein', label: '蛋白質與胺基酸', mark: 'AA' },
  { id: 'carbs-fiber', label: '碳水與膳食纖維', mark: '纖' },
  { id: 'other', label: '其他機能成分', mark: 'Q' },
] as const

export const NUTRIENT_FUNCTIONS = ['能量代謝', '神經與肌肉', '骨骼健康', '心血管', '免疫與修復', '腸道健康', '造血與攜氧', '眼睛健康', '睡眠與節律'] as const
export const NUTRIENT_DRI_URL = 'https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=4248&pid=12285'

export type Nutrient = {
  slug: string
  name: string
  english_name: string
  symbol: string
  category: string
  functions: string[]
  aliases: string[]
  summary: string
  roles: string[]
  mechanism: string[]
  deficiency: string[]
  risk_groups: string
  food_sources: string[]
  intake_info: string
  precautions: string
  synergy: string
  references: { label: string; url: string }[]
  related_slugs: string[]
  product_slugs: string[]
  is_published: boolean
  sort_order: number
  updated_at: string
}

export const categoryLabel = (id: string) => NUTRIENT_CATEGORIES.find(c => c.id === id)?.label || id
export const isNutrientSlug = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 80
const isText = (v: unknown, max: number, required = true): v is string => typeof v === 'string' && v.length <= max && (!required || v.trim().length > 0)
const isList = (v: unknown, max: number, itemMax: number, min = 0): v is string[] => Array.isArray(v) && v.length >= min && v.length <= max && v.every(x => isText(x, itemMax))
const refUrl = (v: unknown): v is string => {
  if (!isText(v, 500)) return false
  try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password } catch { return false }
}

export function validateNutrient(value: unknown): { ok: true; data: Nutrient } | { ok: false; error: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, error: '資料格式不正確' }
  const v = value as Record<string, unknown>
  if (!isNutrientSlug(v.slug)) return { ok: false, error: '網址識別碼僅能使用小寫英文字母、數字與連字號' }
  for (const [key, max, label] of [
    ['name', 80, '名稱'], ['english_name', 100, '英文名稱'], ['symbol', 12, '簡稱'],
    ['summary', 240, '簡介'], ['risk_groups', 1500, '需留意族群'], ['intake_info', 1500, '攝取參考'],
    ['precautions', 1500, '注意事項'], ['synergy', 1500, '協同關係'],
  ] as const) if (!isText(v[key], max)) return { ok: false, error: label + '未填寫或過長' }
  if (!NUTRIENT_CATEGORIES.some(c => c.id === v.category)) return { ok: false, error: '請選擇營養素分類' }
  if (!isList(v.functions, 9, 30, 1) || !v.functions.every(f => NUTRIENT_FUNCTIONS.some(x => x === f))) return { ok: false, error: '請至少選擇一項有效的身體功能' }
  for (const [key, max, itemMax, min, label] of [
    ['aliases', 20, 80, 0, '搜尋別名'], ['roles', 12, 500, 1, '身體作用'],
    ['mechanism', 6, 500, 1, '運作方式'], ['deficiency', 12, 500, 1, '缺乏表現'],
    ['food_sources', 20, 100, 1, '食物來源'], ['related_slugs', 12, 80, 0, '相關營養素'], ['product_slugs', 20, 160, 0, '關聯商品'],
  ] as const) if (!isList(v[key], max, itemMax, min)) return { ok: false, error: label + '格式不正確或超出數量限制' }
  if (!(v.related_slugs as string[]).every(isNutrientSlug) || (v.related_slugs as string[]).includes(v.slug)) return { ok: false, error: '相關營養素識別碼不正確或包含本身' }
  if (!Array.isArray(v.references) || v.references.length < 1 || v.references.length > 10 || !v.references.every(r => r && typeof r === 'object' && isText(r.label, 120) && refUrl(r.url))) return { ok: false, error: '至少填寫一筆有效的 HTTPS 資料來源' }
  if (typeof v.is_published !== 'boolean' || typeof v.sort_order !== 'number' || !Number.isInteger(v.sort_order) || v.sort_order < 0 || v.sort_order > 100000) return { ok: false, error: '發布狀態或排序不正確' }
  // Explicit allowlist: do not accept unexpected client-controlled columns.
  const data: Nutrient = {
    slug: v.slug, name: String(v.name).trim(), english_name: String(v.english_name).trim(),
    symbol: String(v.symbol).trim(), category: String(v.category),
    functions: [...new Set(v.functions as string[])], aliases: v.aliases as string[],
    summary: String(v.summary).trim(), roles: v.roles as string[], mechanism: v.mechanism as string[],
    deficiency: v.deficiency as string[], risk_groups: String(v.risk_groups), food_sources: v.food_sources as string[],
    intake_info: String(v.intake_info), precautions: String(v.precautions), synergy: String(v.synergy),
    references: (v.references as Nutrient['references']).map(r => ({ label: r.label, url: r.url })),
    related_slugs: [...new Set(v.related_slugs as string[])], product_slugs: [...new Set(v.product_slugs as string[])],
    is_published: v.is_published, sort_order: v.sort_order, updated_at: new Date().toISOString(),
  }
  return { ok: true, data }
}

export function filterNutrients<T extends Pick<Nutrient, 'name' | 'english_name' | 'symbol' | 'category' | 'functions' | 'aliases' | 'summary'>>(items: readonly T[], category: string, bodyFunction: string, query: string): T[] {
  const q = query.trim().toLowerCase().replace(/\s/g, '')
  return items.filter(n => (!category || n.category === category) &&
    (!bodyFunction || n.functions.includes(bodyFunction)) &&
    (!q || [n.name, n.english_name, n.symbol, categoryLabel(n.category), ...n.aliases, ...n.functions, n.summary].join(' ').toLowerCase().replace(/\s/g, '').includes(q)))
}
