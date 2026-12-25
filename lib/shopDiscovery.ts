import { cardOffer } from './productPricing'

type Product = {
  id: number
  sales_count?: number
  product_variants?: any[]
  product_category_relations?: { health_categories?: { slug?: string; name?: string } | null }[]
}

/** 只顯示實際上架商品已設定的健康分類，不自行推論用途。 */
export function availableNeeds(products: Product[]) {
  const groups = new Map<string, { slug: string; name: string; count: number }>()
  for (const p of products) {
    const seen = new Set<string>()
    for (const r of p.product_category_relations || []) {
      const c = r.health_categories
      if (!c?.slug || !c.name || seen.has(c.slug)) continue
      seen.add(c.slug)
      const group = groups.get(c.slug) || { slug: c.slug, name: c.name, count: 0 }
      group.count++
      groups.set(c.slug, group)
    }
  }
  return Array.from(groups.values()).sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug))
}

export function filterNeed<P extends Product>(products: P[], slug: string): P[] {
  return slug ? products.filter(p => p.product_category_relations?.some(r => r.health_categories?.slug === slug)) : products
}

/** 人氣精選以實際銷量為依據，且只收有貨、有明確售價的商品。 */
export function featuredProducts<P extends Product>(products: P[], limit = 6): P[] {
  return products.filter(p => (p.sales_count || 0) > 0 && cardOffer(p).minPrice !== null)
    .sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0) || a.id - b.id)
    .slice(0, limit)
}
