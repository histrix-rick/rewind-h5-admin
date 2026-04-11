// ==========================================
// 财务管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// ========== 奖励配置管理 ==========

// 获取奖励配置列表
export const getRewardConfigs = (params) => {
  return adminRequest({
    url: '/admin/finance/reward-configs',
    method: 'get',
    params
  })
}

// 获取奖励配置详情
export const getRewardConfigById = (id) => {
  return adminRequest({
    url: `/admin/finance/reward-configs/${id}`,
    method: 'get'
  })
}

// 创建奖励配置
export const createRewardConfig = (data) => {
  return adminRequest({
    url: '/admin/finance/reward-configs',
    method: 'post',
    data
  })
}

// 更新奖励配置
export const updateRewardConfig = (id, data) => {
  return adminRequest({
    url: `/admin/finance/reward-configs/${id}`,
    method: 'put',
    data
  })
}

// 删除奖励配置
export const deleteRewardConfig = (id) => {
  return adminRequest({
    url: `/admin/finance/reward-configs/${id}`,
    method: 'delete'
  })
}

// 切换奖励配置状态
export const toggleRewardConfig = (id) => {
  return adminRequest({
    url: `/admin/finance/reward-configs/${id}/toggle`,
    method: 'post'
  })
}

// ========== 财务报表 ==========

// 获取财务报表
export const getFinancialReport = () => {
  return adminRequest({
    url: '/admin/finance/report',
    method: 'get'
  })
}
