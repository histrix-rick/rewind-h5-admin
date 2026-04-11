import { adminRequest } from '@/utils/request'

export function getReportList(params) {
  return adminRequest({
    url: '/admin/report/list',
    method: 'get',
    params
  })
}

export function getReportDetail(id) {
  return adminRequest({
    url: `/admin/report/${id}`,
    method: 'get'
  })
}

export function getReportActions(id) {
  return adminRequest({
    url: `/admin/report/${id}/actions`,
    method: 'get'
  })
}

export function startProcessingReport(id) {
  return adminRequest({
    url: `/admin/report/${id}/process`,
    method: 'put'
  })
}

export function handleReport(id, data) {
  return adminRequest({
    url: `/admin/report/${id}/handle`,
    method: 'put',
    data
  })
}

export function dismissReport(id, reason) {
  return adminRequest({
    url: `/admin/report/${id}/dismiss`,
    method: 'put',
    params: { reason }
  })
}

export function getReportStats() {
  return adminRequest({
    url: '/admin/report/stats',
    method: 'get'
  })
}

export function batchDeleteReports(ids) {
  return adminRequest({
    url: '/admin/report/batch',
    method: 'delete',
    data: ids
  })
}
