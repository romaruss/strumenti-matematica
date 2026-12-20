import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { AccessRole } from '@shared/roles'

export interface NavItem {
  id: string
  label: string
  to: string
  icon: string
  minRole?: AccessRole
  requiresClass?: boolean
  prefixes: string[]
  exact?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
    icon: '🏠',
    prefixes: ['/'],
    exact: true,
  },
  {
    id: 'schede',
    label: 'Schede',
    to: '/schede',
    icon: '📄',
    prefixes: ['/schede'],
  },
  {
    id: 'campionati',
    label: 'Tornei',
    to: '/campionati',
    icon: '🏆',
    minRole: 'registered',
    prefixes: ['/campionati'],
  },
  {
    id: 'classi',
    label: 'Classi',
    to: '/classi',
    icon: '👩‍🏫',
    minRole: 'registered',
    prefixes: ['/classi'],
  },
  {
    id: 'estrazione-nomi',
    label: 'Nomi',
    to: '/estrazione-nomi',
    icon: '🎲',
    minRole: 'registered',
    requiresClass: true,
    prefixes: ['/estrazione-nomi'],
  },
  {
    id: 'timer',
    label: 'Timer',
    to: '/timer',
    icon: '⏱️',
    prefixes: ['/timer'],
  },
  {
    id: 'lavagna',
    label: 'Lavagna',
    to: '/lavagna',
    icon: '🖍️',
    prefixes: ['/lavagna'],
  },
  {
    id: 'calendario',
    label: 'Calendario',
    to: '/calendario-avvento',
    icon: '🎄',
    prefixes: ['/calendario-avvento'],
  },
]

export const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'admin-games',
    label: 'Giochi',
    to: '/admin/giochi',
    icon: '🎮',
    minRole: 'admin',
    prefixes: ['/admin/giochi'],
  },
  {
    id: 'admin-users',
    label: 'Utenti',
    to: '/admin/utenti',
    icon: '👥',
    minRole: 'admin',
    prefixes: ['/admin/utenti'],
  },
]

export function isNavItemActive(item: NavItem, route: RouteLocationNormalizedLoaded): boolean {
  if (item.exact) return route.path === item.to
  return item.prefixes.some(
    (prefix) => route.path === prefix || route.path.startsWith(`${prefix}/`),
  )
}

export function routeSectionLabel(route: RouteLocationNormalizedLoaded): string {
  const item = [...NAV_ITEMS, ...ADMIN_NAV_ITEMS].find((entry) =>
    isNavItemActive(entry, route),
  )
  if (item) return item.label

  if (route.name === 'login') return 'Accedi'
  if (route.name === 'campionato-dettaglio') return 'Campionato'
  if (route.name === 'campionato-nuovo') return 'Nuovo campionato'
  if (route.name === 'scheda-editor') return 'Editor scheda'
  if (route.name === 'attivita-nuova' || route.name === 'attivita-modifica') return 'Editor attività'
  if (route.name === 'canva-import') return 'Canva'
  if (route.name === 'gioco-catalogo') return 'Gioco'
  return 'Strumenti Didattici'
}
