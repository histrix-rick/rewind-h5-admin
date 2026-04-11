// ==========================================
// 知识库管理相关API
// ==========================================

import { adminRequest } from '@/utils/request'

// 获取知识库列表
export const getKnowledgeList = (params) => {
  return adminRequest({
    url: '/admin/knowledge/list',
    method: 'get',
    params
  })
}

// 获取知识库详情
export const getKnowledgeById = (id) => {
  return adminRequest({
    url: `/admin/knowledge/${id}`,
    method: 'get'
  })
}

// 创建知识库
export const createKnowledge = (data) => {
  return adminRequest({
    url: '/admin/knowledge',
    method: 'post',
    data
  })
}

// 更新知识库
export const updateKnowledge = (id, data) => {
  return adminRequest({
    url: `/admin/knowledge/${id}`,
    method: 'put',
    data
  })
}

// 增加浏览次数
export const incrementViewCount = (id) => {
  return adminRequest({
    url: `/admin/knowledge/${id}/view`,
    method: 'put'
  })
}

// 删除知识库
export const deleteKnowledge = (id) => {
  return adminRequest({
    url: `/admin/knowledge/${id}`,
    method: 'delete'
  })
}

// 获取知识库分类列表
export const getKnowledgeCategories = () => {
  return adminRequest({
    url: '/admin/knowledge/categories',
    method: 'get'
  })
}

// 按分类获取已发布的知识库
export const getPublishedByCategory = (category) => {
  return adminRequest({
    url: `/admin/knowledge/category/${category}`,
    method: 'get'
  })
}

// 创建知识库分类
export const createKnowledgeCategory = (data) => {
  return adminRequest({
    url: '/admin/knowledge/categories',
    method: 'post',
    data
  })
}

// 更新知识库分类
export const updateKnowledgeCategory = (id, data) => {
  return adminRequest({
    url: `/admin/knowledge/categories/${id}`,
    method: 'put',
    data
  })
}

// 删除知识库分类
export const deleteKnowledgeCategory = (id) => {
  return adminRequest({
    url: `/admin/knowledge/categories/${id}`,
    method: 'delete'
  })
}
