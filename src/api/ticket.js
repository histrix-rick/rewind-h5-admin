// ==========================================
// 工单管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取工单列表
export const getTicketList = (params) => {
  return adminRequest({
    url: '/admin/ticket/list',
    method: 'get',
    params
  })
}

// 获取工单详情
export const getTicketById = (id) => {
  return adminRequest({
    url: `/admin/ticket/${id}`,
    method: 'get'
  })
}

// 获取工单回复列表
export const getTicketReplies = (id) => {
  return adminRequest({
    url: `/admin/ticket/${id}/replies`,
    method: 'get'
  })
}

// 创建工单
export const createTicket = (data) => {
  return adminRequest({
    url: '/admin/ticket',
    method: 'post',
    data
  })
}

// 更新工单
export const updateTicket = (id, data) => {
  return adminRequest({
    url: `/admin/ticket/${id}`,
    method: 'put',
    data
  })
}

// 更新工单状态
export const updateTicketStatus = (id, status) => {
  return adminRequest({
    url: `/admin/ticket/${id}/status`,
    method: 'put',
    params: { status }
  })
}

// 分配工单
export const assignTicket = (id, adminId, adminName) => {
  return adminRequest({
    url: `/admin/ticket/${id}/assign`,
    method: 'put',
    params: { adminId, adminName }
  })
}

// 添加工单回复
export const addTicketReply = (id, data) => {
  return adminRequest({
    url: `/admin/ticket/${id}/reply`,
    method: 'post',
    data: {
      replyerId: data.replyerId,
      replyerName: data.replyerName,
      isAdmin: data.isAdmin !== false,
      content: data.content
    }
  })
}

// 获取工单统计
export const getTicketStats = () => {
  return adminRequest({
    url: '/admin/ticket/stats',
    method: 'get'
  })
}
