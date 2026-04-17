// ==========================================
// 短信配置相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取所有短信运营商配置
export const getAllSmsProviders = () => {
  return adminRequest({
    url: '/admin/sms/providers',
    method: 'get'
  })
}

// 获取激活的短信运营商配置
export const getActiveSmsProviders = () => {
  return adminRequest({
    url: '/admin/sms/providers/active',
    method: 'get'
  })
}

// 获取默认短信运营商配置
export const getDefaultSmsProvider = () => {
  return adminRequest({
    url: '/admin/sms/providers/default',
    method: 'get'
  })
}

// 获取短信运营商配置详情
export const getSmsProviderById = (id) => {
  return adminRequest({
    url: `/admin/sms/providers/${id}`,
    method: 'get'
  })
}

// 创建短信运营商配置
export const createSmsProvider = (data) => {
  return adminRequest({
    url: '/admin/sms/providers',
    method: 'post',
    data
  })
}

// 更新短信运营商配置
export const updateSmsProvider = (id, data) => {
  return adminRequest({
    url: `/admin/sms/providers/${id}`,
    method: 'put',
    data
  })
}

// 设置默认短信运营商
export const setDefaultSmsProvider = (id) => {
  return adminRequest({
    url: `/admin/sms/providers/${id}/default`,
    method: 'put'
  })
}

// 删除短信运营商配置
export const deleteSmsProvider = (id) => {
  return adminRequest({
    url: `/admin/sms/providers/${id}`,
    method: 'delete'
  })
}
