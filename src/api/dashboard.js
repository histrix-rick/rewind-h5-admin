import { adminRequest } from '@/utils/request'

export function getDashboardStats() {
  return adminRequest({
    url: '/admin/dashboard/stats',
    method: 'get'
  })
}

export function getDashboardTrends() {
  return adminRequest({
    url: '/admin/dashboard/trends',
    method: 'get'
  })
}
