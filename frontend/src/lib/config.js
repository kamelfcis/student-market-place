// Only these accounts get admin access
export const ADMIN_EMAILS = ['admin@unimarket.com']

export const ADMIN_USER_IDS = [9] // seeded admin user (admin@unimarket.com)

export const isAdmin = (user) => {
  if (!user) return false
  if (ADMIN_USER_IDS.includes(user.id)) return true
  if (user.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) return true
  return false
}
