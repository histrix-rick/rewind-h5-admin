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

export function deleteDaydream(id) {
  return adminRequest({
    url: `/admin/daydream/${id}`,
    method: 'delete'
  })
}
