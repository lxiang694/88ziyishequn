export type AdminNavItem = { href: string; label: string; icon: string; perms: string[]; keywords?: string }
export type AdminNavGroup = { title: string; items: AdminNavItem[] }
export const ADMIN_NAV: AdminNavGroup[] = [
  { title: '總覽', items: [
    { href: '/admin/dashboard', label: '營運總覽', icon: 'home', perms: [], keywords: '儀表板 首頁 今日 昨日' },
  ] },
  { title: '訂單與出貨', items: [
    { href: '/admin/quick-order', label: '智慧訂單助手', icon: 'bolt', perms: ['orders.create'], keywords: '快速下單 代下單 LINE 建立訂單' },
    { href: '/admin/orders', label: '訂單管理', icon: 'orders', perms: ['orders.view','orders.status','orders.status.ship','orders.edit'], keywords: '收件 訂單查詢 備貨' },
    { href: '/admin/myship', label: '賣貨便轉單', icon: 'truck', perms: ['orders.transfer'], keywords: '7-11 物流 出貨 轉單' },
    { href: '/admin/myship/labels', label: '面單處理', icon: 'print', perms: ['orders.transfer'], keywords: '列印 標籤' },
    { href: '/admin/stores', label: '門市管理', icon: 'store', perms: ['orders.transfer'], keywords: '7-11 取貨' },
    { href: '/admin/group-buy', label: '團購管理', icon: 'group', perms: ['group_buy.manage'], keywords: '開團 截團' },
  ] },
  { title: '商品與知識', items: [
    { href: '/admin/products', label: '商品管理', icon: 'bag', perms: ['products.all'], keywords: '上架 庫存 價格 規格' },
    { href: '/admin/products/categories', label: '批次指派分類', icon: 'tag', perms: ['products.all'] },
    { href: '/admin/products/images', label: '圖片壓縮', icon: 'image', perms: ['products.all'] },
    { href: '/admin/reviews', label: '商品評價', icon: 'star', perms: ['products.all'] },
    { href: '/admin/categories', label: '健康分類', icon: 'tag', perms: ['products.all','categories.all'] },
    { href: '/admin/articles', label: '健康知識', icon: 'book', perms: ['products.all'] },
    { href: '/admin/nutrients', label: '營養素百科', icon: 'book', perms: ['products.all'] },
  ] },
  { title: '數據分析', items: [
    { href: '/admin/reports', label: '銷售報表', icon: 'chart', perms: ['orders.view'], keywords: '營收 營業額 銷量 排行' },
    { href: '/admin/traffic', label: '流量監控', icon: 'activity', perms: ['all'], keywords: '訪客 瀏覽 來源' },
    { href: '/admin/search-insights', label: '搜尋分析', icon: 'search', perms: ['all'], keywords: '關鍵詞 關鍵字 選品' },
    { href: '/admin/funnel', label: '下單漏斗', icon: 'funnel', perms: ['orders.view'], keywords: '轉換 轉化' },
    { href: '/admin/customers', label: '復購分析', icon: 'repeat', perms: ['orders.view'], keywords: '回購' },
  ] },
  { title: '客戶與行銷', items: [
    { href: '/admin/crm', label: '客戶經營', icon: 'users', perms: ['orders.view'], keywords: 'CRM' },
    { href: '/admin/members', label: '會員管理', icon: 'user', perms: ['all'] },
    { href: '/admin/referrals', label: '好友推薦', icon: 'gift', perms: ['orders.view'] },
    { href: '/admin/events', label: '社群活動', icon: 'calendar', perms: ['events.view'] },
    { href: '/admin/popups', label: '前台彈窗', icon: 'window', perms: ['site_popup.manage'] },
    { href: '/admin/home-banner', label: '首頁橫幅', icon: 'image', perms: ['site_popup.manage'] },
  ] },
  { title: '系統設定', items: [
    { href: '/admin/audit', label: '稽核日誌', icon: 'shield', perms: ['all'] },
    { href: '/admin/users', label: '帳號管理', icon: 'settings', perms: ['all'], keywords: '角色 權限' },
  ] },
]
export const ADMIN_ITEMS = ADMIN_NAV.flatMap(group => group.items)
export function canUseAdminItem(permissions: string[], required: string[]) {
  return required.length === 0 || permissions.includes('all') || required.some(p => permissions.includes(p))
}
export function activeAdminItem(path: string, items = ADMIN_ITEMS) {
  return items.filter(i => path === i.href || path.startsWith(i.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]
}
export function filterAdminGroups(permissions: string[], term = '') {
  const query = term.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return ADMIN_NAV.map(g => ({ ...g, items: g.items.filter(i => canUseAdminItem(permissions, i.perms) &&
    query.every(q => (g.title + ' ' + i.label + ' ' + (i.keywords || '')).toLowerCase().includes(q))) })).filter(g => g.items.length > 0)
}
