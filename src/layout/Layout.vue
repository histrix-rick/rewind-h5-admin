<template>
  <div class="layout-container">
    <el-container>
      <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
        <div class="logo">
          <h2 v-show="!isCollapse">Rewind.ai</h2>
          <h2 v-show="isCollapse">R</h2>
        </div>
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :router="true"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
        >
          <el-menu-item index="/dashboard">
            <el-icon><HomeFilled /></el-icon>
            <template #title>首页</template>
          </el-menu-item>
          <el-menu-item index="/user">
            <el-icon><User /></el-icon>
            <template #title>用户管理</template>
          </el-menu-item>
          <el-menu-item index="/dream">
            <el-icon><Moon /></el-icon>
            <template #title>梦境管理</template>
          </el-menu-item>
          <el-menu-item index="/social">
            <el-icon><Connection /></el-icon>
            <template #title>社交管理</template>
          </el-menu-item>
          <el-menu-item index="/wallet">
            <el-icon><Wallet /></el-icon>
            <template #title>钱包管理</template>
          </el-menu-item>
          <el-menu-item index="/comment">
            <el-icon><ChatDotRound /></el-icon>
            <template #title>评论管理</template>
          </el-menu-item>
          <el-sub-menu index="cloud-storage">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>云存储管理</span>
            </template>
            <el-menu-item index="/cloud-storage/config">
              <el-icon><Setting /></el-icon>
              <template #title>云存储配置</template>
            </el-menu-item>
            <el-menu-item index="/cloud-storage/file">
              <el-icon><Document /></el-icon>
              <template #title>文件管理</template>
            </el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="finance">
            <template #title>
              <el-icon><Money /></el-icon>
              <span>财务管理</span>
            </template>
            <el-menu-item index="/finance/reward-config">
              <el-icon><Money /></el-icon>
              <template #title>奖励配置</template>
            </el-menu-item>
            <el-menu-item index="/finance/report">
              <el-icon><DataLine /></el-icon>
              <template #title>财务报表</template>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/notification">
            <el-icon><Bell /></el-icon>
            <template #title>通知管理</template>
          </el-menu-item>
          <el-menu-item index="/analysis">
            <el-icon><DataAnalysis /></el-icon>
            <template #title>数据分析</template>
          </el-menu-item>
          <el-menu-item index="/sysconfig">
            <el-icon><Setting /></el-icon>
            <template #title>系统配置</template>
          </el-menu-item>
          <el-menu-item index="/security">
            <el-icon><Lock /></el-icon>
            <template #title>安全与风控</template>
          </el-menu-item>
          <el-menu-item index="/admin">
            <el-icon><Management /></el-icon>
            <template #title>管理员与权限</template>
          </el-menu-item>
          <el-menu-item index="/ticket">
            <el-icon><Service /></el-icon>
            <template #title>工单与客服</template>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container class="main-container">
        <el-header class="header">
          <div class="header-left">
            <el-icon class="collapse-icon" @click="toggleCollapse">
              <Fold v-if="!isCollapse" />
              <Expand v-else />
            </el-icon>
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item v-if="currentMeta.title">{{ currentMeta.title }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-dropdown @command="handleCommand">
              <span class="user-dropdown">
                <el-avatar :size="32" :src="userAvatar" />
                <span class="username">{{ userStore.userInfo?.username || '管理员' }}</span>
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>
                    个人中心
                  </el-dropdown-item>
                  <el-dropdown-item command="logout" divided>
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  HomeFilled,
  User,
  Moon,
  ChatDotRound,
  Setting,
  Document,
  Fold,
  Expand,
  ArrowDown,
  SwitchButton,
  Connection,
  Wallet,
  Money,
  DataLine,
  Bell,
  DataAnalysis,
  Lock,
  Management,
  Service
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isCollapse = ref(false)
const userAvatar = ref('https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png')

const activeMenu = computed(() => route.path)
const currentMeta = computed(() => route.meta || {})

function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}

function handleCommand(command) {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      ElMessage.success('退出成功')
      router.push('/login')
    }).catch(() => {})
  } else if (command === 'profile') {
    ElMessage.info('个人中心功能开发中')
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  width: 100%;
  height: 100vh;

  :deep(.el-container) {
    height: 100%;
  }

  .sidebar {
    background-color: #304156;
    transition: width 0.3s;
    overflow-x: hidden;
    height: 100%;

    .logo {
      height: 60px;
      line-height: 60px;
      text-align: center;
      background-color: #263445;
      color: white;
      font-size: 20px;
      font-weight: bold;

      h2 {
        margin: 0;
        font-size: 20px;
      }
    }

    :deep(.el-menu) {
      border-right: none;
      height: calc(100% - 60px);
      overflow-y: auto;
    }
  }

  .main-container {
    display: flex;
    flex-direction: column;
    background-color: #f0f2f5;
    height: 100%;

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: white;
      box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
      padding: 0 20px;
      height: 60px;
      flex-shrink: 0;

      .header-left {
        display: flex;
        align-items: center;

        .collapse-icon {
          font-size: 20px;
          cursor: pointer;
          margin-right: 20px;
        }
      }

      .header-right {
        .user-dropdown {
          display: flex;
          align-items: center;
          cursor: pointer;

          .username {
            margin: 0 8px;
          }
        }
      }
    }

    .main-content {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      background-color: #f0f2f5;
    }
  }
}
</style>
