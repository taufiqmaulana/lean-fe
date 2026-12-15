import {
  BarChart3Icon,
  BellIcon,
  BoxesIcon,
  BriefcaseIcon,
  Building2Icon,
  CalendarIcon,
  ClipboardListIcon,
  DatabaseIcon,
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  ListTreeIcon,
  LockIcon,
  type LucideIcon,
  MailIcon,
  MonitorSmartphoneIcon,
  NetworkIcon,
  PackageIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'
import { buildTree, type Permission, type TreeNode } from '@/lib/admin'

// Set VITE_APP_TITLE / VITE_APP_DESCRIPTION per environment; `||` also falls back on empty values
export const app = {
  title: import.meta.env.VITE_APP_TITLE || 'Lean FE',
  description: import.meta.env.VITE_APP_DESCRIPTION || 'Admin console',
  icon: BoxesIcon,
}

/**
 * Icons a permission can show in the menu, by the name stored on the permission.
 * A fixed list keeps the bundle small; add one here to offer it.
 */
export const menuIcons: Record<string, LucideIcon> = {
  BarChart3: BarChart3Icon,
  Bell: BellIcon,
  Boxes: BoxesIcon,
  Briefcase: BriefcaseIcon,
  Building2: Building2Icon,
  Calendar: CalendarIcon,
  ClipboardList: ClipboardListIcon,
  Database: DatabaseIcon,
  FileText: FileTextIcon,
  Folder: FolderIcon,
  Home: HomeIcon,
  KeyRound: KeyRoundIcon,
  LayoutDashboard: LayoutDashboardIcon,
  ListTree: ListTreeIcon,
  Lock: LockIcon,
  Mail: MailIcon,
  MonitorSmartphone: MonitorSmartphoneIcon,
  Network: NetworkIcon,
  Package: PackageIcon,
  Settings: SettingsIcon,
  ShieldCheck: ShieldCheckIcon,
  ShoppingCart: ShoppingCartIcon,
  User: UserIcon,
  Users: UsersIcon,
  Wallet: WalletIcon,
}

export type MenuItem = {
  id: string
  title: string
  icon?: LucideIcon
  /** Leaf items link somewhere; parent items group `items`. */
  to?: string
  items?: MenuItem[]
}

/** The sidebar menu from the permissions the user holds (`/auth/me`). */
export function toMenu(permissions: Permission[]): MenuItem[] {
  const convert = (node: TreeNode<Permission>): MenuItem => ({
    id: node.id,
    title: node.name,
    icon: node.icon ? menuIcons[node.icon] : undefined,
    to: node.path ?? undefined,
    items: node.children.length ? node.children.map(convert) : undefined,
  })
  return buildTree(permissions, (p) => p.parentId).map(convert)
}

/** True when the item (or any descendant) matches the current path. */
export function isMenuItemActive(item: MenuItem, pathname: string): boolean {
  if (item.items) return item.items.some((child) => isMenuItemActive(child, pathname))
  if (!item.to) return false
  return item.to === '/'
    ? pathname === '/'
    : pathname === item.to || pathname.startsWith(`${item.to}/`)
}

/** The chain of menu items from the top level down to the active page, for breadcrumbs. */
export function menuTrail(pathname: string, items: MenuItem[]): MenuItem[] {
  const item = items.find((i) => isMenuItemActive(i, pathname))
  if (!item) return []
  return [item, ...(item.items ? menuTrail(pathname, item.items) : [])]
}
