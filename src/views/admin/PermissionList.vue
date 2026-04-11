<template>
  <div class="permission-list-page">
    <div class="toolbar">
      <el-radio-group v-model="viewMode" @change="handleViewModeChange">
        <el-radio-button value="tree">树形视图</el-radio-button>
        <el-radio-button value="list">列表视图</el-radio-button>
      </el-radio-group>
    </div>

    <el-tree
      v-if="viewMode === 'tree'"
      :data="permissionTree"
      :props="treeProps"
      default-expand-all
      class="permission-tree"
    >
      <template #default="{ node, data }">
        <span class="tree-node">
          <el-tag size="small" :type="getModuleType(data.permissionModule)">{{ data.permissionModule }}</el-tag>
          <span class="node-name">{{ data.permissionName }}</span>
          <span class="node-code">({{ data.permissionCode }})</span>
          <el-tag size="small" :type="getPermissionType(data.permissionType)">{{ data.permissionType }}</el-tag>
        </span>
      </template>
    </el-tree>

    <el-table v-else :data="tableData" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="permissionName" label="权限名称" width="150" />
      <el-table-column prop="permissionCode" label="权限编码" width="180" />
      <el-table-column prop="permissionModule" label="模块" width="120">
        <template #default="{ row }">
          <el-tag size="small" :type="getModuleType(row.permissionModule)">{{ row.permissionModule }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="permissionType" label="类型" width="100">
        <template #default="{ row }">
          <el-tag size="small" :type="getPermissionType(row.permissionType)">{{ row.permissionType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="parentId" label="父级ID" width="100" />
      <el-table-column prop="description" label="描述" show-overflow-tooltip />
      <el-table-column prop="sortOrder" label="排序" width="80" />
      <el-table-column prop="createdAt" label="创建时间" width="180" />
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getPermissionTree, getPermissionList } from '@/api/admin'

const loading = ref(false)
const viewMode = ref('tree')
const permissionTree = ref([])
const tableData = ref([])

const treeProps = {
  children: 'children',
  label: 'permissionName'
}

const getModuleType = (module) => {
  const map = {
    USER: 'primary',
    DREAM: 'success',
    SOCIAL: 'warning',
    WALLET: 'danger',
    COMMENT: 'info',
    CLOUD_STORAGE: '',
    FINANCE: 'primary',
    NOTIFICATION: 'success',
    ANALYSIS: 'warning',
    SYSCONFIG: 'danger',
    SECURITY: 'info',
    ADMIN: 'primary',
    ROLE: 'success',
    PERMISSION: 'warning'
  }
  return map[module] || ''
}

const getPermissionType = (type) => {
  const map = {
    MENU: 'primary',
    BUTTON: 'success',
    API: 'info'
  }
  return map[type] || ''
}

const loadPermissionTree = async () => {
  loading.value = true
  try {
    const res = await getPermissionTree()
    if (res.success) {
      permissionTree.value = res.data
    }
  } finally {
    loading.value = false
  }
}

const loadPermissionList = async () => {
  loading.value = true
  try {
    const res = await getPermissionList()
    if (res.success) {
      tableData.value = res.data
    }
  } finally {
    loading.value = false
  }
}

const handleViewModeChange = () => {
  if (viewMode.value === 'tree') {
    loadPermissionTree()
  } else {
    loadPermissionList()
  }
}

onMounted(() => {
  loadPermissionTree()
})
</script>

<style scoped lang="scss">
.permission-list-page {
  .toolbar {
    margin-bottom: 16px;
  }

  .permission-tree {
    padding: 20px;
    background: white;
    border-radius: 4px;

    .tree-node {
      display: flex;
      align-items: center;
      gap: 8px;

      .node-name {
        font-weight: 500;
      }

      .node-code {
        color: #909399;
      }
    }
  }
}
</style>
