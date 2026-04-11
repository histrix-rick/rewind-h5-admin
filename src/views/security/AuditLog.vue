<template>
  <div class="audit-log-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="管理员操作日志" name="admin">
        <div class="log-container">
          <div class="toolbar">
            <el-date-picker
              v-model="dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 400px"
            />
            <el-button type="primary" @click="loadAdminLogs">查询</el-button>
            <el-button @click="handleExportAdmin">导出</el-button>
          </div>

          <el-table :data="adminLogs" v-loading="adminLoading" border stripe max-height="500">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="adminId" label="管理员ID" width="100" />
            <el-table-column prop="adminUsername" label="管理员" width="120" />
            <el-table-column prop="operationType" label="操作类型" width="120" />
            <el-table-column prop="module" label="模块" width="120" />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="clientIp" label="客户端IP" width="130" />
            <el-table-column prop="createdAt" label="创建时间" width="180" />
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="用户敏感操作日志" name="user">
        <div class="log-container">
          <div class="toolbar">
            <el-date-picker
              v-model="dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              style="width: 400px"
            />
            <el-button type="primary" @click="loadUserLogs">查询</el-button>
            <el-button @click="handleExportUser">导出</el-button>
          </div>

          <el-table :data="userLogs" v-loading="userLoading" border stripe max-height="500">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="userId" label="用户ID" width="200" />
            <el-table-column prop="operationType" label="操作类型" width="150" />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="clientIp" label="客户端IP" width="130" />
            <el-table-column prop="riskLevel" label="风险等级" width="120">
              <template #default="{ row }">
                <el-tag :type="getRiskLevelType(row.riskLevel)">{{ row.riskLevel }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" width="180" />
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getAdminLogs, getUserLogs, exportAdminLogs, exportUserLogs } from '@/api/security'

const activeTab = ref('admin')
const dateRange = ref([])
const adminLoading = ref(false)
const userLoading = ref(false)
const adminLogs = ref([])
const userLogs = ref([])

const loadAdminLogs = async () => {
  adminLoading.value = true
  try {
    const params = { page: 0, size: 100 }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    const res = await getAdminLogs(params)
    if (res.success) {
      adminLogs.value = res.data.content || []
    }
  } finally {
    adminLoading.value = false
  }
}

const loadUserLogs = async () => {
  userLoading.value = true
  try {
    const params = { page: 0, size: 100 }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    const res = await getUserLogs(params)
    if (res.success) {
      userLogs.value = res.data.content || []
    }
  } finally {
    userLoading.value = false
  }
}

const getRiskLevelType = (level) => {
  const map = {
    LOW: 'info',
    MEDIUM: 'warning',
    HIGH: 'danger',
    CRITICAL: 'danger'
  }
  return map[level] || 'info'
}

const handleExportAdmin = async () => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请先选择导出时间范围')
    return
  }
  try {
    const res = await exportAdminLogs(dateRange.value[0], dateRange.value[1])
    downloadFile(res, 'admin-logs.csv')
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  }
}

const handleExportUser = async () => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请先选择导出时间范围')
    return
  }
  try {
    const res = await exportUserLogs(dateRange.value[0], dateRange.value[1])
    downloadFile(res, 'user-logs.csv')
    ElMessage.success('导出成功')
  } catch {
    ElMessage.error('导出失败')
  }
}

const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(new Blob([blob]))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

onMounted(() => {
  loadAdminLogs()
})
</script>

<style scoped lang="scss">
.audit-log-page {
  .log-container {
    .toolbar {
      margin-bottom: 16px;
    }
  }
}
</style>
