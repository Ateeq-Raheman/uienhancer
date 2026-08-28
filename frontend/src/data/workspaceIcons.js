import IconHome from '~icons/lucide/home'
import IconUsers from '~icons/lucide/users'
import IconCalculator from '~icons/lucide/calculator'
import IconShoppingCart from '~icons/lucide/shopping-cart'
import IconShoppingBag from '~icons/lucide/shopping-bag'
import IconPackage from '~icons/lucide/package'
import IconBox from '~icons/lucide/box'
import IconBadgeCheck from '~icons/lucide/badge-check'
import IconKanbanSquare from '~icons/lucide/kanban-square'
import IconBuilding2 from '~icons/lucide/building-2'
import IconLifeBuoy from '~icons/lucide/life-buoy'
import IconUser from '~icons/lucide/user'
import IconGlobe from '~icons/lucide/globe'
import IconFilter from '~icons/lucide/filter'
import IconGrid from '~icons/lucide/layout-grid'
import IconHandCoins from '~icons/lucide/hand-coins'
import IconWallet from '~icons/lucide/wallet'
import IconMegaphone from '~icons/lucide/megaphone'
import IconWrench from '~icons/lucide/wrench'
import IconSettings from '~icons/lucide/settings'
import IconPlug from '~icons/lucide/plug'
import IconImage from '~icons/lucide/image'
import IconCalendarDays from '~icons/lucide/calendar-days'

const ICON_MAP = {
  'getting-started': IconHome,
  hr: IconUsers,
  accounting: IconCalculator,
  sell: IconShoppingCart,
  buying: IconShoppingBag,
  stock: IconPackage,
  assets: IconBox,
  quality: IconBadgeCheck,
  project: IconKanbanSquare,
  organization: IconBuilding2,
  support: IconLifeBuoy,
  users: IconUser,
  website: IconGlobe,
  filter: IconFilter,
  loan: IconHandCoins,
  'money-coins-1': IconWallet,
  crm: IconMegaphone,
  tool: IconWrench,
  setting: IconSettings,
  integration: IconPlug,
  'image-view': IconImage,
  leave: IconCalendarDays,
}

export function workspaceIcon(icon) {
  return ICON_MAP[icon] || IconGrid
}
