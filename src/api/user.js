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

export function updateUserStatus(id, status) {
  return adminRequest({
    url: `/admin/user/${id}/status`,
    method: 'put',
    params: { status }
  })
}
