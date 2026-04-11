import { adminRequest } from '@/utils/request'

export function getUserList(params) {
  return adminRequest({
    url: '/admin/user/list',
    method: 'get',
    params
  })
}

export function getUserDetail(id) {
  return adminRequest({
    url: `/admin/user/${id}`,
    method: 'get'
  })
}

export function updateUserStatus(id, data) {
  return adminRequest({
    url: `/admin/user/${id}/status`,
    method: 'put',
    data
  })
}

export function getUserStats() {
  return adminRequest({
    url: '/admin/user/stats',
    method: 'get'
  })
}

export function exportUsers(params) {
  return adminRequest({
    url: '/admin/user/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
