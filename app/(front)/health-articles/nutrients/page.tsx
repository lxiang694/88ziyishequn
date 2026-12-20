import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/siteUrl'
import { getPublishedNutrients } from '@/lib/nutrientStore'
import NutrientCatalog from '@/components/front/NutrientCatalog'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: '營養素百科 | 健康知識',
  description: '依營養素分類或身體功能探索，認識營養素的作用、在人體內的運作、缺乏風險與食物來源。',
  alternates: { canonical: `${SITE_URL}/health-articles/nutrients` },
}
export default async function NutrientPage() {
  const entries = await getPublishedNutrients()
  return <div className="min-h-screen bg-gradient-to-b from-green-50/70 to-white pb-12">
    <div className="mx-auto max-w-5xl px-3 sm:px-5 py-6 sm:py-8">
      <nav aria-label="麵包屑" className="text-sm text-gray-600 mb-4"><Link href="/health-articles" className="text-green-800 underline-offset-4 hover:underline">健康知識</Link><span aria-hidden="true"> › </span>營養素百科</nav>
      <div className="mb-5 flex items-center gap-2">
        <Link href="/health-articles" className="flex-1 sm:flex-none min-h-[48px] px-5 py-2.5 rounded-xl border bg-white text-green-900 font-bold text-center border-green-200">健康文章</Link>
        <span aria-current="page" className="flex-1 sm:flex-none min-h-[48px] px-5 py-2.5 bg-green-800 text-white rounded-xl font-bold text-center">營養素百科</span>
      </div>
      {entries === null ? <div className="bg-white border rounded-2xl p-8 text-center"><h1 className="text-2xl font-bold">營養素百科</h1><p className="mt-3 text-gray-600">暫時無法載入，請稍後再試。</p><Link href="/health-articles" className="mt-4 inline-flex text-green-800 underline">返回健康文章</Link></div> :
        <NutrientCatalog entries={entries.map(({ slug, name, english_name, symbol, category, functions, aliases, summary }) => ({ slug, name, english_name, symbol, category, functions, aliases, summary }))} />}
    </div>
  </div>
}
