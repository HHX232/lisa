'use client'
import CurrencySymbol from '@/components/UI/BynIcon/CurrencySymbol'
import { Product } from '@/types/Product.types'
import cn from 'clsx'
import Image from 'next/image'
import Link from 'next/link'
import styles from './Card.module.scss'



function Card({
  id,
  title,
  status,
  isComplect,
  currentPrice,
  originalPrice,
  sale,
  description,
  imageUrl,
  useFillImage = false,
  showCardTitle = true,
  showTitleAfterPrice = false
}: Product) {
  const titleEl = showCardTitle && <h3 className={styles.title}>{title}</h3>

  const hasDiscount = !!originalPrice && originalPrice > currentPrice

  const priceRowEl = (
    <div className={styles.priceRow}>
      <div className={styles.priceGroup}>
        <span className={cn(styles.currentPrice, showTitleAfterPrice && styles.currentPriceSmall)}>
          {currentPrice.toLocaleString('ru-RU')}<CurrencySymbol size={20} />
        </span>
        {hasDiscount && (
          <span className={styles.originalPrice}>
            {originalPrice.toLocaleString('ru-RU')}<CurrencySymbol size={16} />
          </span>
        )}
      </div>
      {hasDiscount && !!sale && <span className={styles.sale}>-{sale}%</span>}
    </div>
  )

  return (
    <div className={styles.card}>
      <Link href={`/card/${id}`}>
      <div className={cn(styles.imageContainer, useFillImage && styles.fillImage)}>
        <Image
          src={imageUrl}
          alt={title}
          width={400}
          height={300}
          style={{ width: '100%', height: 'auto', opacity: status === 'SOLD' ? 0.45 : 1 }}
        />
        {isComplect && <span className={styles.complectBadge}>
          <Image className={styles.ring} src="/ring.svg" alt="ring" width={15} height={15} />
          Комплект</span>}
      </div>

      <div className={styles.content}>
        {status === 'SOLD' && <strong className={styles.sold}>Продано</strong>}
        {showTitleAfterPrice ? (
          <>
            {priceRowEl}
            {titleEl}
          </>
        ) : (
          <>
            {titleEl}
            {priceRowEl}
          </>
        )}

        {description && <p className={styles.description}>{description}</p>}
      </div>
      </Link>
    </div>
  )
}

export default Card