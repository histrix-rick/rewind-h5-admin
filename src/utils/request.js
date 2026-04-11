import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const authRequest = axios.create({
  baseURL: '/auth-api',
  timeout: 30000
})

const adminRequest = axios.create({
  baseURL: '/api',
  timeout: 30000
})

function addInterceptors(instance) {
  instance.interceptors.request.use(
    (config) => {
      const userStore = useUserStore()
      if (userStore.token) {
        config.headers.Authorization = `Bearer ${userStore.token}`
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  instance.interceptors.response.use(
    (response) => {
      // 如果是blob类型响应（文件下载），直接返回
      if (response.config.responseType === 'blob') {
        return response.data
      }
      const res = response.data
      if (res.code !== 200) {
        ElMessage.error(res.message || '请求失败')
        if (res.code === 401) {
          const userStore = useUserStore()
          userStore.logout()
          window.location.href = '/login'
        }
        return Promise.reject(new Error(res.message || '请求失败'))
      }
      return res
    },
    (error) => {
      ElMessage.error(error.message || '网络错误')
      return Promise.reject(error)
    }
  )
}

addInterceptors(authRequest)
addInterceptors(adminRequest)

export { authRequest, adminRequest }
