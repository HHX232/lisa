import type { AdminOrder, AdminOrdersResponse } from '@/types/Order.types'
import { axiosClassic } from '../helpers/api.interceptor'

export interface OrderItem {
  productId: number
  count: number
}

export interface CreateOrderBody {
  address?: string
  items: OrderItem[]
}

const orderService = {
  async createOrder(body: CreateOrderBody) {
    const res = await axiosClassic.post('/me/orders', body)
    return res.data
  },

  async getOrders() {
    const { data } = await axiosClassic.get<AdminOrder[] | AdminOrdersResponse>('/me/orders')
    return Array.isArray(data) ? data : data.content
  },
}

export default orderService
