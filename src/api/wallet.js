import { adminRequest } from '@/utils/request'

export function getUserWallet(userId) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}`,
    method: 'get'
  })
}

export function getUserTransactions(userId, params) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/transactions`,
    method: 'get',
    params
  })
}

export function grantCoins(userId, data) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/grant`,
    method: 'post',
    params: data
  })
}

export function deductCoins(userId, data) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/deduct`,
    method: 'post',
    params: data
  })
}

export function getAllTransactions(params) {
  return adminRequest({
    url: '/admin/wallet/transactions',
    method: 'get',
    params
  })
}
