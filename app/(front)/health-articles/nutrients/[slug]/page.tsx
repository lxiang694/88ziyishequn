import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { SITE_URL } from '@/lib/siteUrl'
import { categoryLabel, NUTRIENT_DRI_URL } from '@/lib/nutrients'
import { getPublishedNutrient, getPublishedNutrients, getNutrientProducts } from '@/lib/nutrientStore'
import SocialShareButtons from '@/components/front/SocialShareButtons'

export const dynamic = 'force-dynamic'
type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await getPublishedNutrient(params.slug)
  if (!n) return { title: '營養素百科' }
  const url = `${SITE_URL}/health-articles/nutrients/${n.slug}`
  return { title: `${n.name}：作用、運作與缺乏風險｜營養素百科`, description: n.summary,
    alternates: { canonical: url }, openGraph: { title: `${n.name}｜營養素百科`, description: n.summary, url, type: 'article' } }
}
const titleClass = 'text-xl sm:text-2xl font-bold text-gray-900 mb-3'
const cardClass = 'min-w-0 p-5 sm:p-6 border border-green-100 rounded-2xl bg-white shadow-sm'
function Bullets({ items }: { items: string[] }) {
  return <ul className="list-disc pl-5 text-base sm:text-lg text-gray-700 leading-relaxed space-y-2">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
}

export default async function NutrientDetail({ params }: Props) {
  const n = await getPublishedNutrient(params.slug)
  if (n === undefined) notFound()
  if (n === null) return <div className="max-w-3xl mx-auto p-6"><h1 className="text-2xl font-bold">暫時無法載入營養素</h1><Link href="/health-articles/nutrients" className="mt-4 text-green-800 underline inline-block">返回百科</Link></div>
  const [all, products] = await Promise.all([getPublishedNutrients(), getNutrientProducts(n.product_slugs)])
  const related = (all || []).filter(x => n.related_slugs.includes(x.slug) && x.slug !== n.slug)
  return <div className="min-h-screen bg-gradient-to-b from-green-50/70 to-white pb-12">
    <div className="max-w-5xl mx-auto px-3 sm:px-5 py-6 sm:py-8">
      <nav className="text-sm text-gray-600 mb-4" aria-label="麵包屑"><Link href="/health-articles" className="text-green-800">健康知識</Link> › <Link href="/health-articles/nutrients" className="text-green-800">營養素百科</Link> › {n.name}</nav>
      <Link href="/health-articles/nutrients" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-green-200 rounded-xl bg-white text-green-800 font-bold mb-4"><ArrowLeftIcon className="w-5 h-5" aria-hidden="true" />返回營養素百科</Link>
      <header className="bg-[#285840] text-white rounded-2xl p-5 sm:p-8 flex gap-4 items-start shadow-sm">
        <div className="shrink-0 rounded-xl w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-green-50 text-green-900 font-bold text-2xl sm:text-3xl">{n.symbol}</div>
        <div className="min-w-0">
          <p className="text-green-100 text-sm break-words">{categoryLabel(n.category)} · {n.english_name}</p>
          <h1 className="font-bold text-3xl sm:text-4xl leading-snug break-words">{n.name}</h1>
          <p className="mt-2 leading-relaxed text-green-50 text-lg">{n.summary}</p>
          <div className="flex flex-wrap gap-2 mt-3">{n.functions.map(fn => <span key={fn} className="rounded-md bg-white/15 px-2.5 py-1 text-sm text-white">{fn}</span>)}</div>
        </div>
      </header>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-4 mt-4 items-start">
        <div className="grid gap-4 min-w-0">
          <section className={cardClass}><h2 className={titleClass}>對身體有什麼作用？</h2><Bullets items={n.roles}/></section>
          <section className={cardClass}><h2 className={titleClass}>在身體裡怎麼運作？</h2>
            <ol className="grid sm:grid-cols-3 gap-3">{n.mechanism.map((step, i) => {
              const split = step.indexOf('：')
              return <li key={i} className="bg-green-50 rounded-xl p-4 relative"><div className="flex gap-2 items-center mb-2"><span className="bg-green-800 text-white rounded-full w-7 h-7 inline-flex items-center justify-center font-bold shrink-0">{i+1}</span><h3 className="font-bold text-green-950">{split >= 0 ? step.slice(0, split) : `步驟 ${i+1}`}</h3></div><p className="text-gray-700 leading-relaxed">{split >= 0 ? step.slice(split+1) : step}</p></li>
            })}</ol>
          </section>
          <section className={cardClass}><h2 className={titleClass}>{n.category === 'other' ? '關於缺乏的認識' : '缺乏或攝取不足可能有哪些表現？'}</h2><Bullets items={n.deficiency}/>
            <div className="p-3 mt-4 bg-amber-50 rounded-xl flex gap-2 text-amber-950 text-sm sm:text-base"><ExclamationTriangleIcon aria-hidden="true" className="w-6 h-6 shrink-0" /><p>不能僅憑症狀判定營養素缺乏；有持續或明顯不適，請由醫療專業人員評估。</p></div>
          </section>
          <section className={cardClass}><h2 className={titleClass}>哪些人需要多留意？</h2><p className="leading-relaxed text-gray-700 text-base sm:text-lg">{n.risk_groups}</p></section>
          <section className={cardClass}><h2 className={titleClass}>與其他營養素的關係</h2><p className="leading-relaxed text-gray-700 text-base sm:text-lg">{n.synergy}</p>{related.length > 0 && <div className="flex flex-wrap gap-2 mt-4">{related.map(r => <Link key={r.slug} href={`/health-articles/nutrients/${r.slug}`} className="min-h-[44px] flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg text-green-800 font-bold">{r.name}<ArrowRightIcon className="w-4 h-4" aria-hidden="true"/></Link>)}</div>}</section>
        </div>
        <div className="grid gap-4 min-w-0">
          <section className={cardClass}><h2 className={titleClass}>日常食物來源</h2><ul className="grid gap-2">{n.food_sources.map((x,i) => <li key={i} className="bg-green-50 text-green-950 px-3 py-2.5 rounded-lg font-medium">{x}</li>)}</ul></section>
          <section className={cardClass}><h2 className={titleClass}>每日攝取參考</h2><p className="text-base leading-relaxed text-gray-700">{n.intake_info}</p><p className="mt-3 text-sm text-gray-600">以上為一般健康人群的膳食參考，非個人補充品劑量。年齡、孕哺期及健康狀況會影響需求。</p><a className="text-green-800 underline break-words inline-block mt-3 font-medium" href={NUTRIENT_DRI_URL} target="_blank" rel="noopener noreferrer">國健署國人膳食營養素參考攝取量</a></section>
          <section className={cardClass}><h2 className={titleClass}>補充前的提醒</h2><p className="text-base leading-relaxed text-gray-700">{n.precautions}</p></section>
        </div>
      </div>
      <section className={cardClass + ' mt-4'}><h2 className={titleClass + ' flex gap-2 items-center'}><BookOpenIcon className="w-6 h-6 text-green-800" aria-hidden="true" />科學資料來源</h2>
        <ul className="space-y-2">{n.references.map((r,i) => <li key={i}><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-green-800 hover:underline underline-offset-4 break-words">{r.label} ↗</a></li>)}</ul>
        <p className="mt-3 text-sm text-gray-600">本內容為一般健康知識，不提供個人診斷或治療建議。資料整理並非醫療專業審核。</p>
      </section>
      {products.length > 0 && <section className="mt-6 border-t border-gray-200 pt-5"><h2 className="font-bold text-lg mb-2">相關商品成分資料</h2><p className="text-sm text-gray-600 mb-3">僅供查閱商品成分及標示，不表示適合個人使用，亦非針對上述症狀的建議。</p><ul className="space-y-2">{products.map(p => <li key={p.slug}><Link className="text-green-800 underline underline-offset-4" href={`/products/${encodeURIComponent(p.slug)}`}>{p.product_name} ↗</Link></li>)}</ul></section>}
      <div className="mt-6"><SocialShareButtons title={n.name + '｜營養素百科'} url={`${SITE_URL}/health-articles/nutrients/${n.slug}`} /></div>
    </div>
  </div>
}
