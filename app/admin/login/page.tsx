import { redirect } from 'next/navigation'
import { ADMIN_LOGIN_PATH } from '@/lib/adminSessionPolicy'

export default function LegacyLoginPage() {
  redirect(ADMIN_LOGIN_PATH)
}
