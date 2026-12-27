'use client'

import productService from '@/api/services/productService.service'
import { forgetFavorite, restoreSoldFavorites, type Favorite } from './favoriteHistory'
import userService from '@/api/services/user.service'
import { IUpdateContactInfo, IChangeEmail, IChangePhone } from '@/types/user.types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'


export const USER_QUERY_KEY = ['me']
export const FAVORITES_QUERY_KEY = ['favorites']

// ─── Queries ───────────────────────────────────────────────────────────────

export function useMe() {
  return useQuery({
    queryKey: USER_QUERY_KEY,
    queryFn: () => userService.getMe(),
    select: (res) => res.data
  })
}

export function useFavoriteProducts() {
  const { data: user, isPending } = useMe()
  return useQuery({
    queryKey: [...FAVORITES_QUERY_KEY, user?.id],
    enabled: !isPending,
    queryFn: async ({ signal }) => {
      const products = await userService.getFavoriteProducts()
      if (!user) return products
      return restoreSoldFavorites(user.id, products, async id =>
        (await productService.getProductById(id, 'ru')).data, signal)
    }
  })
}

// ─── Mutations ─────────────────────────────────────────────────────────────

export function useUpdateContactInfo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: IUpdateContactInfo) => userService.updateContactInfo(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: USER_QUERY_KEY })
  })
}

export function useChangeEmail() {
  return useMutation({
    mutationFn: (body: IChangeEmail) => userService.changeEmail(body)
  })
}

export function useChangePhone() {
  return useMutation({
    mutationFn: (body: IChangePhone) => userService.changePhone(body)
  })
}

export function useVerifyEmail() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) =>
      userService.verifyEmail(email, otp),
    onSuccess: () => qc.invalidateQueries({ queryKey: USER_QUERY_KEY })
  })
}

export function useVerifyPhone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ phoneNumber, otp }: { phoneNumber: string; otp: string }) =>
      userService.verifyPhone(phoneNumber, otp),
    onSuccess: () => qc.invalidateQueries({ queryKey: USER_QUERY_KEY })
  })
}

export function useToggleFavorite() {
  const { data: user } = useMe()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number | string) => {
      const queryKey = [...FAVORITES_QUERY_KEY, user?.id]
      const favorite = qc.getQueryData<Favorite[]>(queryKey)?.find(p => p.id === Number(id))
      if (!favorite?.restored) await userService.toggleFavoriteProduct(id)
      if (user && favorite) {
        await qc.cancelQueries({ queryKey })
        forgetFavorite(user.id, favorite.id)
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY })
  })
}