// ==========================================
// 系统配置相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// ========== 系统配置管理 ==========

// 获取所有系统配置
export const getAllConfigs = () => {
  return adminRequest({
    url: '/admin/sysconfig/configs',
    method: 'get'
  })
}

// 按分类获取系统配置
export const getConfigsByCategory = (category) => {
  return adminRequest({
    url: `/admin/sysconfig/configs/category/${category}`,
    method: 'get'
  })
}

// 获取系统配置详情
export const getConfigById = (id) => {
  return adminRequest({
    url: `/admin/sysconfig/configs/${id}`,
    method: 'get'
  })
}

// 创建系统配置
export const createConfig = (data) => {
  return adminRequest({
    url: '/admin/sysconfig/configs',
    method: 'post',
    data
  })
}

// 更新系统配置
export const updateConfig = (id, value) => {
  return adminRequest({
    url: `/admin/sysconfig/configs/${id}`,
    method: 'put',
    data: { configValue: value }
  })
}

// 批量更新系统配置
export const batchUpdateConfigs = (configs) => {
  return adminRequest({
    url: '/admin/sysconfig/configs/batch',
    method: 'put',
    data: { configs }
  })
}

// 删除系统配置
export const deleteConfig = (id) => {
  return adminRequest({
    url: `/admin/sysconfig/configs/${id}`,
    method: 'delete'
  })
}

// 初始化默认配置
export const initializeConfigs = () => {
  return adminRequest({
    url: '/admin/sysconfig/configs/init',
    method: 'post'
  })
}

// ========== 敏感词管理 ==========

// 获取敏感词列表
export const getSensitiveWords = (params) => {
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words',
    method: 'get',
    params
  })
}

// 获取敏感词详情
export const getSensitiveWordById = (id) => {
  return adminRequest({
    url: `/admin/sysconfig/sensitive-words/${id}`,
    method: 'get'
  })
}

// 添加敏感词
export const createSensitiveWord = (data) => {
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words',
    method: 'post',
    data
  })
}

// 更新敏感词
export const updateSensitiveWord = (id, data) => {
  return adminRequest({
    url: `/admin/sysconfig/sensitive-words/${id}`,
    method: 'put',
    data
  })
}

// 删除敏感词
export const deleteSensitiveWord = (id) => {
  return adminRequest({
    url: `/admin/sysconfig/sensitive-words/${id}`,
    method: 'delete'
  })
}

// 批量导入敏感词
export const batchImportSensitiveWords = (file, wordType, severity) => {
  const formData = new FormData()
  formData.append('file', file)
  if (wordType) formData.append('wordType', wordType)
  if (severity) formData.append('severity', severity)
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words/batch-import',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 获取所有敏感词列表
export const getAllSensitiveWords = () => {
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words/all',
    method: 'get'
  })
}

// 检测文本是否包含敏感词
export const checkSensitiveWord = (text) => {
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words/check',
    method: 'post',
    data: { text }
  })
}

// 过滤文本中的敏感词
export const filterSensitiveWords = (text, replacement) => {
  return adminRequest({
    url: '/admin/sysconfig/sensitive-words/filter',
    method: 'post',
    data: { text, replacement }
  })
}
