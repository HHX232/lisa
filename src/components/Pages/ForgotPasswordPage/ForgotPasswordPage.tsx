/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import { axiosClassic } from '@/api/helpers/api.interceptor'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import TextInputUI from '../../UI/inputs/TextInputUI/TextInputUI'
import InputOtp from '../../UI/inputs/inputOTP/inputOTP'
import styles from './ForgotPasswordPage.module.scss'

type Step = 'request' | 'reset' | 'success'

function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('request')

  const [emailOrPhoneNumber, setEmailOrPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRequestCode = async () => {
    setError(null)
    setLoading(true)

    try {
      await axiosClassic.post('/auth/verify-reset-password', { emailOrPhoneNumber })
      setStep('reset')
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Не удалось отправить код для сброса пароля')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async () => {
    setError(null)

    if (verificationCode.length < 4) {
      setError('Введите код полностью')
      return
    }
    if (newPassword.length < 6) {
      setError('Пароль должен быть не короче 6 символов')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    setLoading(true)

    try {
      await axiosClassic.post('/auth/reset-password', {
        emailOrPhoneNumber,
        verificationCode,
        newPassword,
      })
      setStep('success')
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Не удалось изменить пароль')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.forgotPage}>
      <div className={styles.card}>
        <h1 className={styles.title}>Восстановление пароля</h1>

        {step === 'request' && (
          <>
            <p className={styles.hint}>
              Укажите email или телефон, привязанный к аккаунту — мы отправим код для сброса пароля.
            </p>

            <div className={styles.fields}>
              <TextInputUI
                placeholder="Email или телефон"
                currentValue={emailOrPhoneNumber}
                onSetValue={setEmailOrPhoneNumber}
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <button
              className={styles.submitButton}
              onClick={handleRequestCode}
              disabled={loading || !emailOrPhoneNumber.trim()}
            >
              {loading ? 'Отправляем...' : 'Отправить код'}
            </button>

            <p className={styles.footer}>
              Вспомнили пароль?{' '}
              <Link href="/login" className={styles.link}>Войти</Link>
            </p>
          </>
        )}

        {step === 'reset' && (
          <>
            <p className={styles.hint}>
              Введите код, отправленный на{' '}
              <span className={styles.target}>{emailOrPhoneNumber}</span>, и новый пароль
            </p>

            <InputOtp length={4} onComplete={setVerificationCode} />

            <div className={styles.fields}>
              <TextInputUI
                placeholder="Новый пароль"
                isSecret
                currentValue={newPassword}
                onSetValue={setNewPassword}
              />
              <TextInputUI
                placeholder="Повторите пароль"
                isSecret
                currentValue={confirmPassword}
                onSetValue={setConfirmPassword}
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <button
              className={styles.submitButton}
              onClick={handleResetPassword}
              disabled={loading}
            >
              {loading ? 'Сохраняем...' : 'Сохранить новый пароль'}
            </button>

            <button
              className={styles.backButton}
              onClick={() => { setStep('request'); setError(null) }}
            >
              ← Назад
            </button>
          </>
        )}

        {step === 'success' && (
          <>
            <p className={styles.successIcon}>✓</p>
            <p className={styles.successTitle}>Пароль изменён</p>
            <p className={styles.successText}>
              Теперь вы можете войти в аккаунт с новым паролем
            </p>
            <button
              className={styles.submitButton}
              onClick={() => router.push('/login')}
            >
              Войти
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordPage
