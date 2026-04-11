// ==========================================
// 通知管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取通知列表
export const getNotificationList = (params) => {
  return adminRequest({
    url: '/admin/notification/list',
    method: 'get',
    params
  })
}

// 获取通知详情
export const getNotificationById = (id) => {
  return adminRequest({
    url: `/admin/notification/${id}`,
    method: 'get'
  })
}

// 删除通知
export const deleteNotification = (id) => {
  return adminRequest({
    url: `/admin/notification/${id}`,
    method: 'delete'
  })
}

// 发送系统通知
export const sendSystemNotification = (data) => {
  return adminRequest({
    url: '/admin/notification/send',
    method: 'post',
    data
  })
}

// 获取通知统计
export const getNotificationStats = () => {
  return adminRequest({
    url: '/admin/notification/stats',
    method: 'get'
  })
}
