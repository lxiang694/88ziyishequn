import { MetadataRoute } from 'next'
import { supabaseAdmin } from '@/lib/supabase'
import { SITE_URL } from '@/lib/siteUrl'
import { SHOP_CATEGORIES } from '@/lib/shopCategories'
import { getPublishedNutrients } from '@/lib/nutrientStore'

export const dynamic = 'force-dynamic'


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data: products }, { data: articles }, nutrientEntries] = await Promise.all([
    supabaseAdmin.from('products').select('slug, updated_at').eq('is_published', true),
    supabaseAdmin.from('health_articles').select('slug, updated_at').eq('is_published', true),
    getPublishedNutrients(),
  ])

  const productUrls: MetadataRoute.Sitemap = (products || []).map(p => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(p.updated_at),
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const articleUrls: MetadataRoute.Sitemap = (articles || []).map(a => ({
    url: `${SITE_URL}/health-articles/${a.slug}`,
    lastModified: new Date(a.updated_at),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    // 賣場與各商品分類頁：每一個分類都是一個獨立的落地頁，
    // 「養身茶飲」「養生膏方」這類字被搜尋時要有頁面對得上
    { url: `${SITE_URL}/shop`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/shop/new`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    ...SHOP_CATEGORIES.map(c => ({
      url: `${SITE_URL}/shop/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/camellia-oil`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/health-quiz`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/sleep-quiz`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/sleep-quiz/psqi`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/sleep-quiz/ess`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/sleep-tracker`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/health-articles`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/health-articles/nutrients`, changeFrequency: 'weekly', priority: 0.8 },
    ...(nutrientEntries || []).map(n => ({ url: `${SITE_URL}/health-articles/nutrients/${n.slug}`, lastModified: new Date(n.updated_at), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...productUrls,
    ...articleUrls,
  ]
}
