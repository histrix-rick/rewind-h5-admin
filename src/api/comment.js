import { adminRequest } from '@/utils/request'

export function getCommentList(params) {
  return adminRequest({
    url: '/admin/comment/list',
    method: 'get',
    params
  })
}

export function getCommentDetail(id) {
  return adminRequest({
    url: `/admin/comment/${id}`,
    method: 'get'
  })
}

export function deleteComment(id) {
  return adminRequest({
    url: `/admin/comment/${id}`,
    method: 'delete'
  })
}

export function restoreComment(id) {
  return adminRequest({
    url: `/admin/comment/${id}/restore`,
    method: 'put'
  })
}

export function getCommentStats() {
  return adminRequest({
    url: '/admin/comment/stats',
    method: 'get'
  })
}

export function exportComments(params) {
  return adminRequest({
    url: '/admin/comment/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
