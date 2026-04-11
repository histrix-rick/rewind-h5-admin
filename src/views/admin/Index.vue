<template>
  <div class="admin-page">
    <el-card class="admin-card">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="管理员列表" name="admins">
          <AdminList />
        </el-tab-pane>
        <el-tab-pane label="角色管理" name="roles">
          <RoleList />
        </el-tab-pane>
        <el-tab-pane label="权限管理" name="permissions">
          <PermissionList />
        </el-tab-pane>
        <el-tab-pane label="操作日志" name="logs">
          <OperationLog />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AdminList from './AdminList.vue'
import RoleList from './RoleList.vue'
import PermissionList from './PermissionList.vue'
import OperationLog from './OperationLog.vue'

const activeTab = ref('admins')
</script>

<style scoped lang="scss">
.admin-page {
  .admin-card {
    :deep(.el-tabs__content) {
      padding: 20px 0;
    }
  }
}
</style>
