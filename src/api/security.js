// ==========================================
// 安全与风控相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// ========== 风控规则管理 ==========

// 获取风控规则列表
export const getRiskRules = (params) => {
  return adminRequest({
    url: '/admin/risk/rules',
    method: 'get',
    params
  })
}

// 获取风控规则详情
export const getRiskRuleById = (id) => {
  return adminRequest({
    url: `/admin/risk/rules/${id}`,
    method: 'get'
  })
}

// 创建风控规则
export const createRiskRule = (data) => {
  return adminRequest({
    url: '/admin/risk/rules',
    method: 'post',
    data
  })
}

// 更新风控规则
export const updateRiskRule = (id, data) => {
  return adminRequest({
    url: `/admin/risk/rules/${id}`,
    method: 'put',
    data
  })
}

// 删除风控规则
export const deleteRiskRule = (id) => {
  return adminRequest({
    url: `/admin/risk/rules/${id}`,
    method: 'delete'
  })
}

// ========== 风险名单管理 ==========

// 获取风险名单列表
export const getRiskList = (params) => {
  return adminRequest({
    url: '/admin/risk/list',
    method: 'get',
    params
  })
}

// 获取风险名单详情
export const getRiskListById = (id) => {
  return adminRequest({
    url: `/admin/risk/list/${id}`,
    method: 'get'
  })
}

// 检查是否在风险名单中
export const checkRiskList = (listType, targetValue) => {
  return adminRequest({
    url: '/admin/risk/list/check',
    method: 'get',
    params: { listType, targetValue }
  })
}

// 添加到风险名单
export const addToRiskList = (data) => {
  return adminRequest({
    url: '/admin/risk/list',
    method: 'post',
    data
  })
}

// 更新风险名单
export const updateRiskList = (id, data) => {
  return adminRequest({
    url: `/admin/risk/list/${id}`,
    method: 'put',
    data
  })
}

// 从风险名单移除
export const removeFromRiskList = (id) => {
  return adminRequest({
    url: `/admin/risk/list/${id}`,
    method: 'delete'
  })
}

// 清理过期风险名单
export const cleanExpiredRiskList = () => {
  return adminRequest({
    url: '/admin/risk/list/clean-expired',
    method: 'delete'
  })
}

// ========== 管理员操作日志 ==========

// 获取管理员操作日志列表
export const getAdminLogs = (params) => {
  return adminRequest({
    url: '/admin/audit-log/admin',
    method: 'get',
    params
  })
}

// 导出管理员操作日志
export const exportAdminLogs = (startTime, endTime) => {
  return adminRequest({
    url: '/admin/audit-log/admin/export',
    method: 'get',
    params: { startTime, endTime },
    responseType: 'blob'
  })
}

// ========== 用户敏感操作日志 ==========

// 获取用户敏感操作日志列表
export const getUserLogs = (params) => {
  return adminRequest({
    url: '/admin/audit-log/user',
    method: 'get',
    params
  })
}

// 导出用户敏感操作日志
export const exportUserLogs = (startTime, endTime) => {
  return adminRequest({
    url: '/admin/audit-log/user/export',
    method: 'get',
    params: { startTime, endTime },
    responseType: 'blob'
  })
}

// ========== 备份任务管理 ==========

// 获取备份任务列表
export const getBackupTasks = (params) => {
  return adminRequest({
    url: '/admin/backup/tasks',
    method: 'get',
    params
  })
}

// 获取备份任务详情
export const getBackupTaskById = (id) => {
  return adminRequest({
    url: `/admin/backup/tasks/${id}`,
    method: 'get'
  })
}

// 创建备份任务
export const createBackupTask = (data) => {
  return adminRequest({
    url: '/admin/backup/tasks',
    method: 'post',
    data
  })
}

// 更新备份任务
export const updateBackupTask = (id, data) => {
  return adminRequest({
    url: `/admin/backup/tasks/${id}`,
    method: 'put',
    data
  })
}

// 删除备份任务
export const deleteBackupTask = (id) => {
  return adminRequest({
    url: `/admin/backup/tasks/${id}`,
    method: 'delete'
  })
}

// 立即执行备份任务
export const executeBackupTask = (id) => {
  return adminRequest({
    url: `/admin/backup/tasks/${id}/execute`,
    method: 'post'
  })
}

// ========== 备份记录管理 ==========

// 获取备份记录列表
export const getBackupRecords = (params) => {
  return adminRequest({
    url: '/admin/backup/records',
    method: 'get',
    params
  })
}

// 获取备份记录详情
export const getBackupRecordById = (id) => {
  return adminRequest({
    url: `/admin/backup/records/${id}`,
    method: 'get'
  })
}

// 获取任务的成功备份记录
export const getSuccessfulBackupRecords = (taskId) => {
  return adminRequest({
    url: `/admin/backup/records/task/${taskId}/successful`,
    method: 'get'
  })
}

// 从备份恢复
export const restoreBackup = (id) => {
  return adminRequest({
    url: `/admin/backup/records/${id}/restore`,
    method: 'post'
  })
}

// 清理旧备份记录
export const cleanOldBackupRecords = (retentionDays) => {
  return adminRequest({
    url: '/admin/backup/records/clean-old',
    method: 'delete',
    params: { retentionDays }
  })
}
