export const USER_ROLES = ['registered', 'premium', 'admin'] as const

export type UserRole = (typeof USER_ROLES)[number]
export type AccessRole = 'public' | UserRole

export const ROLE_LEVEL: Record<AccessRole, number> = {
  public: 0,
  registered: 1,
  premium: 2,
  admin: 3,
}

export const ROLE_LABELS: Record<AccessRole, string> = {
  public: 'Pubblico',
  registered: 'Registrato',
  premium: 'Premium',
  admin: 'Amministratore',
}

export function roleAtLeast(current: AccessRole, required: AccessRole): boolean {
  return ROLE_LEVEL[current] >= ROLE_LEVEL[required]
}

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && USER_ROLES.includes(value as UserRole)
}
