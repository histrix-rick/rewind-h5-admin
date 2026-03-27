import { authRequest, adminRequest } from '@/utils/request'

export function login(data) {
  return adminRequest({
    url: '/admin/auth/login',
    method: 'post',
    data
  })
}

export function register(data) {
  return authRequest({
    url: '/auth/register',
    method: 'post',
    data
  })
}

export function sendVerificationCode(data) {
  return authRequest({
    url: '/auth/send-code',
    method: 'post',
    data
  })
}

export function adminLogin(data) {
  return adminRequest({
    url: '/admin/auth/login',
    method: 'post',
    data
  })
}

export function changePassword(data) {
  return authRequest({
    url: '/auth/change-password',
    method: 'post',
    data
  })
}
