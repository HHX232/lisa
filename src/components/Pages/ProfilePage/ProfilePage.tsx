'use client'

import { logoutAction } from '@/actions/auth.actions'
import TextInputUI from '@/components/UI/inputs/TextInputUI/TextInputUI'
import ChangeEmailModal from '@/components/user/modals/ChangeEmailModal/ChangeEmailModal'
import ChangePhoneModal from '@/components/user/modals/ChangePhoneModal/ChangePhoneModal'
import { useMe, useUpdateContactInfo } from '@/hooks/User.queries'
import Link from 'next/link'
import { useOrders } from '@/hooks/order.hooks'
import { useCurrency } from '@/hooks/useCurrency'
import { ORDER_STATUS_LABELS } from '@/types/Order.types'
import { IMe } from '@/types/user.types'
import { useEffect, useState } from 'react'
import styles from './ProfilePage.module.scss'

const money = new Intl.NumberFormat('ru-BY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function MyOrders({ userId }: { userId: number }) {
  useEffect(() => {
    if (window.location.hash === '#orders') document.getElementById('orders')?.scrollIntoView()
  }, [])
  const currency = useCurrency()
  const { data: orders, isLoading, isError } = useOrders(userId, currency)

  return (
    <section id="orders" className={styles.section}>
      <h2 className={styles.sectionTitle}>Мои заказы</h2>
      {isLoading && <p>Загрузка заказов…</p>}
      {isError && <p>Не удалось загрузить заказы</p>}
      {orders?.length === 0 && <p>У вас пока нет заказов</p>}
      {orders?.map(order => {
        const total = order.items.reduce((sum, { product, count }) =>
          sum + Math.round(product.currentPrice * 100) * count, 0)
        const unit = order.items[0]?.product.currency || currency || 'BYN'
        return (
          <details key={order.id} className={styles.order}>
            <summary>
              <strong>Заказ №{order.id}</strong> · {ORDER_STATUS_LABELS[order.status]}
              <span>{new Date(order.createdAt).toLocaleDateString('ru-BY')} · {order.items.length} поз. · Итого {money.format(total / 100)} {unit}</span>
            </summary>
            {order.items.map(({ product, count }) => (
              <Link key={product.id} href={`/card/${product.id}`} className={styles.orderItem} data-sold={product.status === 'SOLD'}>
                {product.imageUrl && <img src={product.imageUrl} alt="" width={46} height={40} />}
                <span>{product.title}
                  {product.status === 'SOLD' && <strong> Продано</strong>}
                  <small>{money.format(product.currentPrice)} {product.currency || unit}
                  {product.sale > 0 && <em> −{product.sale}%</em>}
                </small></span>
                <b>× {count}</b>
              </Link>
            ))}
          </details>
        )
      })}
    </section>
  )
}

function ProfileForm({ me }: { me: IMe }) {
  const [name, setName] = useState(me.name ?? '')
  const [contactInfo, setContactInfo] = useState(me.contactInfo ?? '')
  const [saved, setSaved] = useState(false)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [phoneModalOpen, setPhoneModalOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const updateContact = useUpdateContactInfo()

  const handleSave = async () => {
    await updateContact.mutateAsync({ name: name || undefined, contactInfo })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    await logoutAction()
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.title}>Профиль</h1>
        <button className={styles.logoutBtn} onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Выход...' : 'Выйти'}
        </button>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Основное</h2>
        <div className={styles.fields}>
          <TextInputUI
            placeholder="Имя (необязательно)"
            currentValue={name}
            onSetValue={(val) => { setName(val); setSaved(false) }}
          />
          <TextInputUI
            placeholder="Контактные данные (ссылка, мессенджер...)"
            currentValue={contactInfo}
            onSetValue={(val) => { setContactInfo(val); setSaved(false) }}
          />
          <button className={styles.submitButton} onClick={handleSave} disabled={updateContact.isPending}>
            {updateContact.isPending ? 'Сохраняем...' : saved ? '✓ Сохранено' : 'Сохранить'}
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Email</h2>
        <div className={styles.fieldRow}>
          <div className={styles.fieldInfo}>
            <span className={styles.fieldValue}>{me.email || '—'}</span>
            {me.emailVerified
              ? <span className={styles.badge}>Подтверждён</span>
              : <span className={`${styles.badge} ${styles.badgeUnverified}`}>Не подтверждён</span>
            }
          </div>
          <button className={styles.editButton} onClick={() => setEmailModalOpen(true)}>Изменить</button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Телефон</h2>
        <div className={styles.fieldRow}>
          <div className={styles.fieldInfo}>
            <span className={styles.fieldValue}>{me.phoneNumber || '—'}</span>
            {me.phoneNumberVerified
              ? <span className={styles.badge}>Подтверждён</span>
              : <span className={`${styles.badge} ${styles.badgeUnverified}`}>Не подтверждён</span>
            }
          </div>
          <button className={styles.editButton} onClick={() => setPhoneModalOpen(true)}>Изменить</button>
        </div>
      </section>

      <MyOrders userId={me.id} />

      <ChangeEmailModal isOpen={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
      <ChangePhoneModal isOpen={phoneModalOpen} onClose={() => setPhoneModalOpen(false)} />
    </div>
  )
}

export default function ProfilePage() {
  const { data: me, isLoading, isError } = useMe()

  if (isLoading) return <div className={styles.loading}>Загрузка...</div>
  if (isError || !me) return <div className={styles.error}>Не удалось загрузить профиль</div>

  return (
    <div className={styles.profilePage}>
      <ProfileForm me={me} />
    </div>
  )
}
