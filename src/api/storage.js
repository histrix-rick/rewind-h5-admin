// ==========================================
// 存储管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取所有存储配置
export const getAllStorageConfigs = () => {
  return adminRequest({
    url: '/admin/storage/configs',
    method: 'get'
  })
}

// 搜索存储配置
export const searchStorageConfigs = (params) => {
  return adminRequest({
    url: '/admin/storage/configs/search',
    method: 'get',
    params
  })
}

// 获取存储配置详情
export const getStorageConfigById = (id) => {
  return adminRequest({
    url: `/admin/storage/configs/${id}`,
    method: 'get'
  })
}

// 创建存储配置
export const createStorageConfig = (data) => {
  return adminRequest({
    url: '/admin/storage/configs',
    method: 'post',
    data
  })
}

// 更新存储配置
export const updateStorageConfig = (id, data) => {
  return adminRequest({
    url: `/admin/storage/configs/${id}`,
    method: 'put',
    data
  })
}

// 删除存储配置
export const deleteStorageConfig = (id) => {
  return adminRequest({
    url: `/admin/storage/configs/${id}`,
    method: 'delete'
  })
}

// 设置默认存储配置
export const setDefaultStorageConfig = (id) => {
  return adminRequest({
    url: `/admin/storage/configs/${id}/set-default`,
    method: 'post'
  })
}

// 获取文件列表
export const getFiles = (params) => {
  return adminRequest({
    url: '/admin/storage/files',
    method: 'get',
    params
  })
}

// 获取文件详情
export const getFileById = (id) => {
  return adminRequest({
    url: `/admin/storage/files/${id}`,
    method: 'get'
  })
}

// 上传文件
export const uploadFile = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return adminRequest({
    url: '/admin/storage/files/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除文件
export const deleteFile = (id) => {
  return adminRequest({
    url: `/admin/storage/files/${id}`,
    method: 'delete'
  })
}
