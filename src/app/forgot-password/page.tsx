import Header from '@/components/Main/Header/Header'
import ForgotPasswordPage from '@/components/Pages/ForgotPasswordPage/ForgotPasswordPage'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Восстановление пароля',
  robots: { index: false, follow: false },
}

export default function ForgotPassword() {
  return <>
  <Header/> <ForgotPasswordPage />
  </>
}
