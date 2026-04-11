<template>
  <div class="comment-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>评论管理</span>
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
        <el-col :span="8">
          <el-statistic title="总评论数" :value="commentStats.totalCount || 0" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="正常评论" :value="commentStats.normalCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="已删除" :value="commentStats.deletedCount || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryForm.keyword" placeholder="评论内容" clearable style="width: 200px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.isDeleted" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="false" />
            <el-option label="已删除" :value="true" />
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

      <el-table :data="commentList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column label="用户" width="140">
          <template #default="{ row }">
            <div class="author-cell">
              <el-avatar :size="24" :src="row.userAvatar" />
              <span style="margin-left: 8px">{{ row.userNickname || '-' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评论内容" min-width="250" show-overflow-tooltip />
        <el-table-column prop="dreamId" label="梦境ID" width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isDeleted ? 'danger' : 'success'">
              {{ row.isDeleted ? '已删除' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="!row.isDeleted">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
            <el-button type="success" link size="small" @click="handleRestore(row)" v-else>
              恢复
            </el-button>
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

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="评论详情" width="700px">
      <el-descriptions v-if="currentComment" :column="2" border>
        <el-descriptions-item label="评论ID" :span="2">{{ currentComment.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">
          <div class="author-cell">
            <el-avatar :size="24" :src="currentComment.userAvatar" />
            <span style="margin-left: 8px">{{ currentComment.userNickname || '-' }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentComment.isDeleted ? 'danger' : 'success'">
            {{ currentComment.isDeleted ? '已删除' : '正常' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="梦境ID" :span="2">{{ currentComment.dreamId }}</el-descriptions-item>
        <el-descriptions-item label="评论内容" :span="2">
          <div style="white-space: pre-wrap; max-height: 300px; overflow-y: auto;">{{ currentComment.content || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(currentComment.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间" :span="2">{{ formatDateTime(currentComment.updatedAt) }}</el-descriptions-item>
      </el-descriptions-item>
    </el-dialog>

    <!-- 导出对话框 -->
    <el-dialog v-model="showExportDialog" title="导出评论数据" width="500px">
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
import { Search, Refresh, View, Delete, Download, ArrowDown } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getCommentList, getCommentDetail, deleteComment, restoreComment, getCommentStats, exportComments } from '@/api/comment'

const loading = ref(false)
const viewDialogVisible = ref(false)
const currentComment = ref(null)
const commentStats = ref({})
const showExportDialog = ref(false)
const exportLoading = ref(false)
const exportForm = ref({
  startTime: '',
  endTime: ''
})

const queryForm = ref({
  keyword: '',
  isDeleted: null,
  page: 1,
  size: 20
})

const total = ref(0)
const commentList = ref([])

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    const res = await getCommentList(params)
    if (res.data) {
      commentList.value = res.data.content || []
      total.value = res.data.totalElements || 0
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

function handleReset() {
  queryForm.value = {
    keyword: '',
    isDeleted: null,
    page: 1,
    size: 20
  }
  handleSearch()
}

async function handleView(row) {
  try {
    const res = await getCommentDetail(row.id)
    if (res.data) {
      currentComment.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentComment.value = row
    viewDialogVisible.value = true
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      type: 'warning'
    })
    await deleteComment(row.id)
    ElMessage.success('删除成功')
    handleSearch()
    await loadStats()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

async function handleRestore(row) {
  try {
    await ElMessageBox.confirm('确定要恢复这条评论吗？', '提示', {
      type: 'warning'
    })
    await restoreComment(row.id)
    ElMessage.success('恢复成功')
    handleSearch()
    await loadStats()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('恢复失败')
    }
  }
}

async function loadStats() {
  try {
    const res = await getCommentStats()
    if (res.data) {
      commentStats.value = res.data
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
    const res = await exportComments({
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    })

    // 处理文件下载
    const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `comments_${formatDateTimeForFile(startTime)}_${formatDateTimeForFile(endTime)}.csv`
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
.comment-page {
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

  .author-cell {
    display: flex;
    align-items: center;
  }
}
</style>
