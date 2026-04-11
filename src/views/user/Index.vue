<template>
  <div class="user-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <div class="header-actions">
            <el-dropdown trigger="click">
              <el-button type="success">
                <el-icon><Download /></el-icon>
                导出数据
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleExport('today')">今天</el-dropdown-item>
                  <el-dropdown-item @click="handleExport('week')">最近7天</el-dropdown-item>
                  <el-dropdown-item @click="handleExport('month')">最近30天</el-dropdown-item>
                  <el-dropdown-item @click="showExportDialog = true">自定义时间范围</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="primary" link @click="loadStats">
              <el-icon><Refresh /></el-icon>
              刷新统计
            </el-button>
          </div>
        </div>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-statistic title="总用户数" :value="userStats.totalCount || 0" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="正常用户" :value="userStats.normalCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="禁言用户" :value="userStats.mutedCount || 0" value-style="color: #e6a23c" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="封禁用户" :value="userStats.bannedCount || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryForm.keyword" placeholder="用户名/昵称/手机号" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="'NORMAL'" />
            <el-option label="禁言" :value="'MUTED'" />
            <el-option label="封号" :value="'BANNED'" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="userList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatarUrl" />
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="phoneNumber" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ getGenderLabel(row.gender) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="dreamCount" label="梦境数" width="80" sortable />
        <el-table-column prop="followerCount" label="粉丝数" width="80" sortable />
        <el-table-column prop="followingCount" label="关注数" width="80" sortable />
        <el-table-column label="注册时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="最后登录" width="180">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-dropdown @command="(cmd) => handleUpdateStatus(row, cmd)">
              <el-button type="warning" link size="small">
                <el-icon><Setting /></el-icon>
                操作
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="NORMAL" :disabled="row.status === 'NORMAL'">设为正常</el-dropdown-item>
                  <el-dropdown-item command="MUTED" :disabled="row.status === 'MUTED'">禁言</el-dropdown-item>
                  <el-dropdown-item command="BANNED" :disabled="row.status === 'BANNED'">封号</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryForm.page"
        v-model:page-size="queryForm.size"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="handleSearch"
        @current-change="handleSearch"
      />
    </el-card>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="用户详情" width="700px">
      <el-descriptions v-if="currentUser" :column="2" border>
        <el-descriptions-item label="用户ID" :span="2">{{ currentUser.id }}</el-descriptions-item>
        <el-descriptions-item label="头像" :span="2">
          <el-avatar :size="80" :src="currentUser.avatarUrl" />
        </el-descriptions-item>
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ currentUser.nickname }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentUser.phoneNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentUser.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ getGenderLabel(currentUser.gender) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentUser.status)">
            {{ getStatusLabel(currentUser.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="梦境数">{{ currentUser.dreamCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="粉丝数">{{ currentUser.followerCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="关注数">{{ currentUser.followingCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ formatDateTime(currentUser.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="最后登录">{{ formatDateTime(currentUser.lastLoginTime) }}</el-descriptions-item>
        <el-descriptions-item label="最后登录IP">{{ currentUser.lastLoginIp || '-' }}</el-descriptions-item>
        <el-descriptions-item label="注册IP">{{ currentUser.registerIp || '-' }}</el-descriptions-item>
        <el-descriptions-item label="个人简介" :span="2">{{ currentUser.bio || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 状态更新对话框 -->
    <el-dialog v-model="statusDialogVisible" title="更新用户状态" width="500px">
      <el-form :model="statusForm" label-width="100px">
        <el-form-item label="当前状态">
          <el-tag :type="getStatusType(currentUser?.status)">
            {{ getStatusLabel(currentUser?.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="目标状态">
          <el-select v-model="statusForm.status" placeholder="请选择" style="width: 100%">
            <el-option label="正常" value="NORMAL" />
            <el-option label="禁言" value="MUTED" />
            <el-option label="封号" value="BANNED" />
          </el-select>
        </el-form-item>
        <el-form-item label="原因">
          <el-input
            v-model="statusForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入操作原因（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmUpdateStatus" :loading="statusLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 导出对话框 -->
    <el-dialog v-model="showExportDialog" title="导出用户数据" width="500px">
      <el-form :model="exportForm" label-width="100px">
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="exportForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="exportForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showExportDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCustomExport" :loading="exportLoading">导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Setting, Download, ArrowDown } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getUserList, getUserDetail, updateUserStatus, getUserStats, exportUsers } from '@/api/user'

const loading = ref(false)
const viewDialogVisible = ref(false)
const statusDialogVisible = ref(false)
const statusLoading = ref(false)
const currentUser = ref(null)
const userStats = ref({})
const showExportDialog = ref(false)
const exportLoading = ref(false)
const exportForm = ref({
  startTime: '',
  endTime: ''
})

const queryForm = ref({
  keyword: '',
  status: null,
  page: 1,
  size: 20
})

const statusForm = ref({
  status: '',
  reason: ''
})

const total = ref(0)
const userList = ref([])

function getGenderLabel(gender) {
  const map = { 0: '保密', 1: '男', 2: '女' }
  return map[gender] || '未知'
}

function getStatusLabel(status) {
  const map = { 'NORMAL': '正常', 'MUTED': '禁言', 'BANNED': '封号' }
  return map[status] || status || '未知'
}

function getStatusType(status) {
  const map = { 'NORMAL': 'success', 'MUTED': 'warning', 'BANNED': 'danger' }
  return map[status] || 'info'
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    const res = await getUserList(params)
    if (res.data) {
      userList.value = res.data.content || []
      total.value = res.data.totalElements || 0
    }
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function handleReset() {
  queryForm.value = {
    keyword: '',
    status: null,
    page: 1,
    size: 20
  }
  handleSearch()
}

async function handleView(row) {
  try {
    const res = await getUserDetail(row.id)
    if (res.data) {
      currentUser.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentUser.value = row
    viewDialogVisible.value = true
  }
}

async function handleUpdateStatus(row, status) {
  currentUser.value = row
  statusForm.value = {
    status: status,
    reason: ''
  }
  statusDialogVisible.value = true
}

async function confirmUpdateStatus() {
  if (!statusForm.value.status) {
    ElMessage.warning('请选择目标状态')
    return
  }

  statusLoading.value = true
  try {
    await updateUserStatus(currentUser.value.id, statusForm.value)
    ElMessage.success('操作成功')
    statusDialogVisible.value = false
    await handleSearch()
    await loadStats()
  } catch (e) {
    console.error(e)
  } finally {
    statusLoading.value = false
  }
}

async function loadStats() {
  try {
    const res = await getUserStats()
    if (res.data) {
      userStats.value = res.data
    }
  } catch (e) {
    console.error(e)
  }
}

function handleExport(range) {
  const now = new Date()
  let startTime, endTime

  switch (range) {
    case 'today':
      startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      endTime = now
      break
    case 'week':
      startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      endTime = now
      break
    case 'month':
      startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      endTime = now
      break
  }

  if (startTime && endTime) {
    doExport(startTime, endTime)
  }
}

async function doExport(startTime, endTime) {
  exportLoading.value = true
  try {
    const res = await exportUsers({
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    })

    // 处理文件下载
    const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `users_${formatDateTimeForFile(startTime)}_${formatDateTimeForFile(endTime)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (e) {
    console.error(e)
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
    showExportDialog.value = false
  }
}

function formatDateTimeForFile(date) {
  const d = new Date(date)
  const pad = (n) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`
}

async function handleCustomExport() {
  if (!exportForm.value.startTime || !exportForm.value.endTime) {
    ElMessage.warning('请选择时间范围')
    return
  }
  await doExport(new Date(exportForm.value.startTime), new Date(exportForm.value.endTime))
}

onMounted(() => {
  handleSearch()
  loadStats()
})
</script>

<style scoped lang="scss">
.user-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

  .header-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .search-form {
    margin-bottom: 20px;
  }
}
</style>
