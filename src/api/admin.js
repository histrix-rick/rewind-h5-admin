import { adminRequest } from '@/utils/request'

// 管理员管理
export const getAdminList = (params) => {
  return adminRequest({
    url: '/admin/admin/list',
    method: 'get',
    params
  })
}

export const getAdminDetail = (id) => {
  return adminRequest({
    url: `/admin/admin/${id}`,
    method: 'get'
  })
}

export const createAdmin = (data) => {
  return adminRequest({
    url: '/admin/admin/create',
    method: 'post',
    data
  })
}

export const updateAdmin = (id, data) => {
  return adminRequest({
    url: `/admin/admin/${id}`,
    method: 'put',
    data
  })
}

export const updateAdminStatus = (id, status) => {
  return adminRequest({
    url: `/admin/admin/${id}/status`,
    method: 'put',
    params: { status }
  })
}

export const resetAdminPassword = (id, newPassword) => {
  return adminRequest({
    url: `/admin/admin/${id}/reset-password`,
    method: 'put',
    data: { newPassword }
  })
}

export const assignAdminRoles = (id, roleIds) => {
  return adminRequest({
    url: `/admin/admin/${id}/roles`,
    method: 'put',
    data: roleIds
  })
}

export const deleteAdmin = (id) => {
  return adminRequest({
    url: `/admin/admin/${id}`,
    method: 'delete'
  })
}

export const getAdminStats = () => {
  return adminRequest({
    url: '/admin/admin/stats',
    method: 'get'
  })
}

// 角色管理
export const getRoleList = (params) => {
  return adminRequest({
    url: '/admin/role/list',
    method: 'get',
    params
  })
}

export const getAllRoles = () => {
  return adminRequest({
    url: '/admin/role/all',
    method: 'get'
  })
}

export const getRoleDetail = (id) => {
  return adminRequest({
    url: `/admin/role/${id}`,
    method: 'get'
  })
}

export const createRole = (data) => {
  return adminRequest({
    url: '/admin/role/create',
    method: 'post',
    data
  })
}

export const updateRole = (id, data) => {
  return adminRequest({
    url: `/admin/role/${id}`,
    method: 'put',
    data
  })
}

export const assignRolePermissions = (id, permissionIds) => {
  return adminRequest({
    url: `/admin/role/${id}/permissions`,
    method: 'put',
    data: permissionIds
  })
}

export const deleteRole = (id) => {
  return adminRequest({
    url: `/admin/role/${id}`,
    method: 'delete'
  })
}

// 权限管理
export const getPermissionTree = () => {
  return adminRequest({
    url: '/admin/permission/tree',
    method: 'get'
  })
}

export const getPermissionList = () => {
  return adminRequest({
    url: '/admin/permission/list',
    method: 'get'
  })
}

export const getPermissionsByModule = (module) => {
  return adminRequest({
    url: `/admin/permission/module/${module}`,
    method: 'get'
  })
}

export const getPermissionDetail = (id) => {
  return adminRequest({
    url: `/admin/permission/${id}`,
    method: 'get'
  })
}

export const getPermissionIdsByRoleId = (roleId) => {
  return adminRequest({
    url: `/admin/permission/role/${roleId}`,
    method: 'get'
  })
}

export const getPermissionIdsByRoleIds = (roleIds) => {
  return adminRequest({
    url: `/admin/permission/roles/${roleIds.join(',')}`,
    method: 'get'
  })
}

// 操作日志
export const getAdminOperationLogs = (params) => {
  return adminRequest({
    url: '/admin/audit-log/admin',
    method: 'get',
    params
  })
}
