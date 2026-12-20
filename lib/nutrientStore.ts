import { cache } from 'react'
import { supabaseAdmin } from '@/lib/supabase'
import { NUTRIENT_SEEDS } from '@/lib/nutrientSeeds'
import { validateNutrient, type Nutrient } from '@/lib/nutrients'

export const NUTRIENT_TABLE = 'nutrient_entries'
export const missingNutrientTable = (error: { code?: string } | null) => error?.code === '42P01' || error?.code === 'PGRST205'
export function nutrientToRow(n: Nutrient) {
  const { slug, is_published, sort_order, updated_at, ...content } = n
  return { slug, is_published, sort_order, updated_at, content }
}
export function nutrientFromRow(row: Record<string, unknown>): Nutrient | null {
  const result = validateNutrient({ ...(row.content as Record<string, unknown>), slug: row.slug, is_published: row.is_published, sort_order: row.sort_order })
  if (!result.ok) return null
  return { ...result.data, updated_at: String(row.updated_at) }
}

// The seed is used ONLY if the new table has not been installed. Once installed,
// the database is authoritative, including drafts and deliberately removed entries.
export const getPublishedNutrients = cache(async (): Promise<Nutrient[] | null> => {
  const { data, error } = await supabaseAdmin.from(NUTRIENT_TABLE).select('slug, content, is_published, sort_order, updated_at').eq('is_published', true).order('sort_order').order('slug')
  if (missingNutrientTable(error)) return NUTRIENT_SEEDS.filter(n => n.is_published)
  if (error) { console.error('nutrient list failed', error.code); return null }
  return (data || []).map(nutrientFromRow).filter((n): n is Nutrient => n !== null)
})

export const getPublishedNutrient = cache(async (slug: string): Promise<Nutrient | null | undefined> => {
  const { data, error } = await supabaseAdmin.from(NUTRIENT_TABLE).select('slug, content, is_published, sort_order, updated_at').eq('slug', slug).eq('is_published', true).maybeSingle()
  if (missingNutrientTable(error)) return NUTRIENT_SEEDS.find(n => n.slug === slug && n.is_published)
  if (error) { console.error('nutrient detail failed', error.code); return null }
  return data ? nutrientFromRow(data) || undefined : undefined
})
export async function getNutrientProducts(slugs: string[]) {
  if (!slugs.length) return []
  const { data, error } = await supabaseAdmin.from('products').select('slug, product_name').in('slug', slugs).eq('is_published', true)
  if (error) return []
  return (data || []).map(p => ({ slug: String(p.slug), product_name: String(p.product_name) }))
}
