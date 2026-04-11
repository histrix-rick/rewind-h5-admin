import { adminRequest } from '@/utils/request'

// 用户钱包列表
export function getWalletList(params) {
  return adminRequest({
    url: '/admin/wallet/list',
    method: 'get',
    params
  })
}

// 获取用户钱包详情
export function getUserWallet(userId) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}`,
    method: 'get'
  })
}

// 获取用户交易记录
export function getUserTransactions(userId, params) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/transactions`,
    method: 'get',
    params
  })
}

// 管理员发放梦想币
export function grantCoins(userId, amount, description) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/grant`,
    method: 'post',
    params: { amount, description }
  })
}

// 管理员扣除梦想币
export function deductCoins(userId, amount, description) {
  return adminRequest({
    url: `/admin/wallet/user/${userId}/deduct`,
    method: 'post',
    params: { amount, description }
  })
}

// 获取所有交易记录
export function getAllTransactions(params) {
  return adminRequest({
    url: '/admin/wallet/transactions',
    method: 'get',
    params
  })
}

// 获取钱包统计
export function getWalletStats() {
  return adminRequest({
    url: '/admin/wallet/stats',
    method: 'get'
  })
}
