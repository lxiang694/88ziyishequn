import {
  HomeIcon, BoltIcon, ClipboardDocumentListIcon, TruckIcon, PrinterIcon, BuildingStorefrontIcon,
  ShoppingBagIcon, TagIcon, PhotoIcon, StarIcon, BookOpenIcon, ChartBarIcon, PresentationChartLineIcon,
  MagnifyingGlassIcon, FunnelIcon, ArrowPathIcon, UserGroupIcon, UserCircleIcon, GiftIcon, CalendarDaysIcon,
  WindowIcon, ShieldCheckIcon, Cog6ToothIcon, Squares2X2Icon, ArrowUpRightIcon, ChevronDownIcon, ChevronRightIcon,
  Bars3Icon, XMarkIcon, ArrowRightOnRectangleIcon, ClockIcon, PlusIcon, BanknotesIcon, EyeIcon, UsersIcon,
  ExclamationCircleIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline'

const icons = {
  home: HomeIcon, bolt: BoltIcon, orders: ClipboardDocumentListIcon, truck: TruckIcon, print: PrinterIcon,
  store: BuildingStorefrontIcon, group: Squares2X2Icon, bag: ShoppingBagIcon, tag: TagIcon, image: PhotoIcon,
  star: StarIcon, book: BookOpenIcon, chart: ChartBarIcon, activity: PresentationChartLineIcon, search: MagnifyingGlassIcon,
  funnel: FunnelIcon, repeat: ArrowPathIcon, users: UserGroupIcon, user: UserCircleIcon, gift: GiftIcon, calendar: CalendarDaysIcon,
  window: WindowIcon, shield: ShieldCheckIcon, settings: Cog6ToothIcon, external: ArrowUpRightIcon,
  down: ChevronDownIcon, right: ChevronRightIcon, menu: Bars3Icon, close: XMarkIcon, logout: ArrowRightOnRectangleIcon,
  clock: ClockIcon, plus: PlusIcon, money: BanknotesIcon, eye: EyeIcon, visitors: UsersIcon, warning: ExclamationCircleIcon, check: CheckCircleIcon,
}
export default function AdminIcon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const Icon = icons[name as keyof typeof icons] || Squares2X2Icon
  return <Icon className={className} aria-hidden="true" strokeWidth={1.7} />
}
