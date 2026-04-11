import { adminRequest } from '@/utils/request'

export function getDaydreamList(params) {
  return adminRequest({
    url: '/admin/daydream/list',
    method: 'get',
    params
  })
}

export function getDaydreamDetail(id) {
  return adminRequest({
    url: `/admin/daydream/${id}`,
    method: 'get'
  })
}

export function updateDaydreamStatus(id, status) {
  return adminRequest({
    url: `/admin/daydream/${id}/status`,
    method: 'put',
    params: { status }
  })
}

export function updateDaydreamPrivacy(id, isPublic) {
  return adminRequest({
    url: `/admin/daydream/${id}/privacy`,
    method: 'put',
    params: { isPublic }
  })
}

export function deleteDaydream(id) {
  return adminRequest({
    url: `/admin/daydream/${id}`,
    method: 'delete'
  })
}

export function getDaydreamStats() {
  return adminRequest({
    url: '/admin/daydream/stats',
    method: 'get'
  })
}

// 内容审核
export function approveReview(id, reason) {
  return adminRequest({
    url: `/admin/daydream/${id}/review/approve`,
    method: 'put',
    params: { reason }
  })
}

export function rejectReview(id, reason) {
  return adminRequest({
    url: `/admin/daydream/${id}/review/reject`,
    method: 'put',
    params: { reason }
  })
}

// 精选功能
export function setFeatured(id) {
  return adminRequest({
    url: `/admin/daydream/${id}/featured`,
    method: 'put'
  })
}

export function unsetFeatured(id) {
  return adminRequest({
    url: `/admin/daydream/${id}/featured`,
    method: 'delete'
  })
}

// 置顶功能
export function setPinned(id) {
  return adminRequest({
    url: `/admin/daydream/${id}/pinned`,
    method: 'put'
  })
}

export function unsetPinned(id) {
  return adminRequest({
    url: `/admin/daydream/${id}/pinned`,
    method: 'delete'
  })
}

export function exportDaydreams(params) {
  return adminRequest({
    url: '/admin/daydream/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
