export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || 'admin@hantara.id')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false
  return getAdminEmails().includes(email.toLowerCase())
}

export function isAdminUser(user?: { email?: string | null } | null): boolean {
  if (!user) return false
  return isAdminEmail(user.email)
}
