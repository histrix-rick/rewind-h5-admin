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
        path: 'dream',
        name: 'DreamManage',
        component: () => import('@/views/dream/Index.vue'),
        meta: { title: '梦境管理', icon: 'Moon' }
      },
      {
        path: 'social',
        name: 'SocialManage',
        component: () => import('@/views/social/Index.vue'),
        meta: { title: '社交管理', icon: 'Connection' }
      },
      {
        path: 'wallet',
        name: 'WalletManage',
        component: () => import('@/views/wallet/Index.vue'),
        meta: { title: '钱包管理', icon: 'Wallet' }
      },
      {
        path: 'comment',
        name: 'CommentManage',
        component: () => import('@/views/comment/Index.vue'),
        meta: { title: '评论管理', icon: 'ChatDotRound' }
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
      },
      {
        path: 'finance/reward-config',
        name: 'RewardConfig',
        component: () => import('@/views/finance/RewardConfig.vue'),
        meta: { title: '奖励配置', icon: 'Money' }
      },
      {
        path: 'finance/report',
        name: 'FinancialReport',
        component: () => import('@/views/finance/Report.vue'),
        meta: { title: '财务报表', icon: 'DataLine' }
      },
      {
        path: 'notification',
        name: 'NotificationManage',
        component: () => import('@/views/notification/Index.vue'),
        meta: { title: '通知管理', icon: 'Bell' }
      },
      {
        path: 'analysis',
        name: 'DataAnalysis',
        component: () => import('@/views/analysis/Index.vue'),
        meta: { title: '数据分析', icon: 'DataAnalysis' }
      },
      {
        path: 'sysconfig',
        name: 'SysConfig',
        component: () => import('@/views/sysconfig/Index.vue'),
        meta: { title: '系统配置', icon: 'Setting' }
      },
      {
        path: 'security',
        name: 'SecurityManage',
        component: () => import('@/views/security/Index.vue'),
        meta: { title: '安全与风控', icon: 'Lock' }
      },
      {
        path: 'admin',
        name: 'AdminManage',
        component: () => import('@/views/admin/Index.vue'),
        meta: { title: '管理员与权限', icon: 'Management' }
      },
      {
        path: 'ticket',
        name: 'TicketManage',
        component: () => import('@/views/ticket/Index.vue'),
        meta: { title: '工单与客服', icon: 'Service' }
      },
      {
        path: 'report',
        name: 'ReportManage',
        component: () => import('@/views/report/Index.vue'),
        meta: { title: '内容举报', icon: 'Warning' }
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
