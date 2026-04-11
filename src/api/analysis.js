// ==========================================
// 数据分析相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取综合数据分析
export const getComprehensiveAnalysis = (params) => {
  return adminRequest({
    url: '/admin/dashboard/stats',
    method: 'get',
    params
  })
}

// 获取趋势数据
export const getTrendAnalysis = (params) => {
  return adminRequest({
    url: '/admin/dashboard/trends',
    method: 'get',
    params
  })
}
