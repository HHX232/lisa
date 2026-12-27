import type { Product } from '@/types/Product.types'

export type Favorite = Product & { restored?: boolean }

function readIds(userId: number): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem('favorites:' + userId) ?? '[]')
    return Array.isArray(ids) ? ids.filter(Number.isSafeInteger) : []
  } catch {
    return []
  }
}

function saveIds(userId: number, ids: number[]) {
  try {
    localStorage.setItem('favorites:' + userId, JSON.stringify(ids))
  } catch {
    // Server favorites still work when browser storage is disabled.
  }
}

export function forgetFavorite(userId: number, id: number) {
  saveIds(userId, readIds(userId).filter(saved => saved !== id))
}

export async function restoreSoldFavorites(
  userId: number,
  products: Product[],
  lookup: (id: number) => Promise<Product | null>,
  signal: AbortSignal
): Promise<Favorite[]> {
  const ids = new Set(products.map(product => product.id))
  const missing = readIds(userId).filter(id => !ids.has(id))
  const favorites: Favorite[] = [...products]
  for (let i = 0; i < missing.length; i += 5) {
    signal.throwIfAborted()
    const batch = missing.slice(i, i + 5)
    const details = await Promise.all(batch.map(lookup))
    details.forEach((product, index) => {
      // Retry unavailable details later. An absent ID alone does not prove a sale.
      if (!product) ids.add(batch[index])
      else if (product.status === 'SOLD') {
        ids.add(product.id)
        favorites.push({ ...product, restored: true })
      }
    })
  }
  signal.throwIfAborted()
  saveIds(userId, [...ids])
  return favorites
}
