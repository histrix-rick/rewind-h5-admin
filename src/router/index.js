import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layout/Layout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'user',
        name: 'UserManage',
        component: () => import('@/views/user/Index.vue'),
        meta: { title: '用户管理', icon: 'User' }
      },
      {
        path: 'daydream',
        name: 'DaydreamManage',
        component: () => import('@/views/dream/Index.vue'),
        meta: { title: '白日梦管理', icon: 'Moon' }
      },
      {
        path: 'cloud-storage/config',
        name: 'CloudStorageConfig',
        component: () => import('@/views/storage/Config.vue'),
        meta: { title: '云存储配置', icon: 'Cloudy' }
      },
      {
        path: 'cloud-storage/file',
        name: 'CloudStorageFile',
        component: () => import('@/views/storage/File.vue'),
        meta: { title: '文件管理', icon: 'Document' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router
