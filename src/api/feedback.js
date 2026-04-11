// ==========================================
// 反馈管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取反馈列表
export const getFeedbackList = (params) => {
  return adminRequest({
    url: '/admin/feedback/list',
    method: 'get',
    params
  })
}

// 获取反馈详情
export const getFeedbackById = (id) => {
  return adminRequest({
    url: `/admin/feedback/${id}`,
    method: 'get'
  })
}

// 创建反馈
export const createFeedback = (data) => {
  return adminRequest({
    url: '/admin/feedback',
    method: 'post',
    data
  })
}

// 更新反馈
export const updateFeedback = (id, data) => {
  return adminRequest({
    url: `/admin/feedback/${id}`,
    method: 'put',
    data
  })
}

// 更新反馈状态
export const updateFeedbackStatus = (id, status) => {
  return adminRequest({
    url: `/admin/feedback/${id}/status`,
    method: 'put',
    params: { status }
  })
}

// 处理反馈
export const handleFeedback = (id, data) => {
  return adminRequest({
    url: `/admin/feedback/${id}/handle`,
    method: 'put',
    params: {
      handlerId: data.handlerId,
      handlerName: data.handlerName,
      status: data.status,
      handleNote: data.handleNote
    }
  })
}

// 获取反馈统计
export const getFeedbackStats = () => {
  return adminRequest({
    url: '/admin/feedback/stats',
    method: 'get'
  })
}

// 获取反馈分类列表
export const getFeedbackCategories = () => {
  return adminRequest({
    url: '/admin/feedback/categories',
    method: 'get'
  })
}

// 创建反馈分类
export const createFeedbackCategory = (data) => {
  return adminRequest({
    url: '/admin/feedback/categories',
    method: 'post',
    data
  })
}

// 更新反馈分类
export const updateFeedbackCategory = (id, data) => {
  return adminRequest({
    url: `/admin/feedback/categories/${id}`,
    method: 'put',
    data
  })
}

// 删除反馈分类
export const deleteFeedbackCategory = (id) => {
  return adminRequest({
    url: `/admin/feedback/categories/${id}`,
    method: 'delete'
  })
}
