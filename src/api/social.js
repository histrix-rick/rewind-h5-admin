import { adminRequest } from '@/utils/request'

// 用户关注关系
export function getFollowList(params) {
  return adminRequest({
    url: '/admin/social/follows/list',
    method: 'get',
    params
  })
}

export function deleteFollow(id) {
  return adminRequest({
    url: `/admin/social/follows/${id}`,
    method: 'delete'
  })
}

export function getFollowStats() {
  return adminRequest({
    url: '/admin/social/follows/stats',
    method: 'get'
  })
}

// 打赏记录
export function getRewardList(params) {
  return adminRequest({
    url: '/admin/social/rewards/list',
    method: 'get',
    params
  })
}

export function getRewardDetail(id) {
  return adminRequest({
    url: `/admin/social/rewards/${id}`,
    method: 'get'
  })
}

export function getRewardStats() {
  return adminRequest({
    url: '/admin/social/rewards/stats',
    method: 'get'
  })
}
