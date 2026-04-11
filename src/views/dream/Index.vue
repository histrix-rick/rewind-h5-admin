<template>
  <div class="dream-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>梦境管理</span>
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
          <el-statistic title="总梦境数" :value="dreamStats.totalCount || 0" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="公开梦境" :value="dreamStats.publicCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总点赞" :value="dreamStats.totalLikes || 0" value-style="color: #e6a23c" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总打赏" :value="dreamStats.totalRewardAmount || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryForm.keyword" placeholder="标题/描述" clearable style="width: 200px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="草稿" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已完成" :value="2" />
            <el-option label="已归档" :value="3" />
            <el-option label="已删除" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="queryForm.reviewStatus" placeholder="全部" clearable style="width: 120px">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已驳回" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="公开">
          <el-select v-model="queryForm.isPublic" placeholder="全部" clearable style="width: 100px">
            <el-option label="公开" :value="true" />
            <el-option label="私密" :value="false" />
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

      <el-table :data="dreamList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column label="封面" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.coverUrl"
              :src="row.coverUrl"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px;"
              :preview-src-list="[row.coverUrl]"
              preview-teleported
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
        <el-table-column label="作者" width="120">
          <template #default="{ row }">
            <div class="author-cell">
              <el-avatar :size="24" :src="row.userAvatar" />
              <span style="margin-left: 8px">{{ row.userNickname || '-' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewStatus" label="审核" width="80">
          <template #default="{ row }">
            <el-tag :type="getReviewStatusType(row.reviewStatus)" size="small">
              {{ getReviewStatusLabel(row.reviewStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="标识" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.isFeatured" type="warning" size="small" style="margin-right: 4px">精选</el-tag>
            <el-tag v-if="row.isPinned" type="danger" size="small">置顶</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isPublic" label="公开" width="70">
          <template #default="{ row }">
            <el-tag :type="row.isPublic ? 'success' : 'info'" size="small">
              {{ row.isPublic ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="likeCount" label="点赞" width="70" sortable />
        <el-table-column prop="commentCount" label="评论" width="70" sortable />
        <el-table-column prop="rewardAmount" label="打赏" width="70" sortable />
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="450" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-dropdown @command="(cmd) => handleReview(row, cmd)">
              <el-button type="success" link size="small">
                审核
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="approve" :disabled="row.reviewStatus === 1">
                    <el-icon><Check /></el-icon>
                    通过
                  </el-dropdown-item>
                  <el-dropdown-item command="reject" :disabled="row.reviewStatus === 2">
                    <el-icon><Close /></el-icon>
                    驳回
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown @command="(cmd) => handleFeaturedPinned(row, cmd)">
              <el-button type="warning" link size="small">
                更多操作
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="setFeatured" :disabled="row.isFeatured">
                    <el-icon><Star /></el-icon>
                    设为精选
                  </el-dropdown-item>
                  <el-dropdown-item command="unsetFeatured" :disabled="!row.isFeatured">
                    取消精选
                  </el-dropdown-item>
                  <el-dropdown-item command="setPinned" :disabled="row.isPinned">
                    <el-icon><Top /></el-icon>
                    设为置顶
                  </el-dropdown-item>
                  <el-dropdown-item command="unsetPinned" :disabled="!row.isPinned">
                    取消置顶
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown @command="(cmd) => handleUpdateStatus(row, cmd)">
              <el-button type="info" link size="small">
                变更状态
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="0" :disabled="row.status === 0">设为草稿</el-dropdown-item>
                  <el-dropdown-item :command="1" :disabled="row.status === 1">设为进行中</el-dropdown-item>
                  <el-dropdown-item :command="2" :disabled="row.status === 2">设为已完成</el-dropdown-item>
                  <el-dropdown-item :command="3" :disabled="row.status === 3">设为已归档</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="row.status !== 'DELETED'">
              <el-icon><Delete /></el-icon>
              删除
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
    <el-dialog v-model="viewDialogVisible" title="梦境详情" width="800px">
      <el-descriptions v-if="currentDream" :column="2" border>
        <el-descriptions-item label="梦境ID" :span="2">{{ currentDream.id }}</el-descriptions-item>
        <el-descriptions-item label="标题" :span="2">{{ currentDream.title }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">
          <div style="white-space: pre-wrap; max-height: 200px; overflow-y: auto;">{{ currentDream.description || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="封面" :span="2">
          <el-image
            v-if="currentDream.coverUrl"
            :src="currentDream.coverUrl"
            fit="contain"
            style="max-height: 300px;"
            :preview-src-list="[currentDream.coverUrl]"
            preview-teleported
          />
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="作者">
          <div class="author-cell">
            <el-avatar :size="24" :src="currentDream.userAvatar" />
            <span style="margin-left: 8px">{{ currentDream.userNickname || '-' }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDream.status)">
            {{ getStatusLabel(currentDream.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag :type="getReviewStatusType(currentDream.reviewStatus)">
            {{ getReviewStatusLabel(currentDream.reviewStatus) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="标识">
          <el-tag v-if="currentDream.isFeatured" type="warning" size="small" style="margin-right: 4px">精选</el-tag>
          <el-tag v-if="currentDream.isPinned" type="danger" size="small">置顶</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否公开">
          <el-tag :type="currentDream.isPublic ? 'success' : 'info'">
            {{ currentDream.isPublic ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="点赞数">{{ currentDream.likeCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="评论数">{{ currentDream.commentCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="分享数">{{ currentDream.shareCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="打赏金额">{{ currentDream.rewardAmount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="审核原因" :span="2">{{ currentDream.reviewReason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(currentDream.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间" :span="2">{{ formatDateTime(currentDream.updatedAt) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="reviewDialogVisible" :title="reviewAction === 'approve' ? '审核通过' : '审核驳回'" width="500px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="审核原因">
          <el-input
            v-model="reviewForm.reason"
            type="textarea"
            :rows="4"
            :placeholder="reviewAction === 'approve' ? '请输入审核通过原因（可选）' : '请输入审核驳回原因'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReview" :loading="reviewLoading">
          确认
        </el-button>
      </template>
    </el-dialog>

    <!-- 导出对话框 -->
    <el-dialog v-model="showExportDialog" title="导出梦境数据" width="500px">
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
import { Search, Refresh, View, Delete, ArrowDown, Star, Top, Check, Close, Download } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getDaydreamList as getDreamList,
  getDaydreamDetail as getDreamDetail,
  deleteDaydream as deleteDream,
  updateDaydreamStatus as updateDreamStatus,
  updateDaydreamPrivacy as updateDreamPrivacy,
  getDaydreamStats as getDreamStats,
  approveReview,
  rejectReview,
  setFeatured,
  unsetFeatured,
  setPinned,
  unsetPinned,
  exportDaydreams
} from '@/api/daydream'

const loading = ref(false)
const viewDialogVisible = ref(false)
const reviewDialogVisible = ref(false)
const currentDream = ref(null)
const dreamStats = ref({})
const reviewAction = ref('approve')
const reviewLoading = ref(false)
const currentReviewRow = ref(null)
const showExportDialog = ref(false)
const exportLoading = ref(false)
const exportForm = ref({
  startTime: '',
  endTime: ''
})

const reviewForm = ref({
  reason: ''
})

const queryForm = ref({
  keyword: '',
  status: null,
  reviewStatus: null,
  isPublic: null,
  page: 1,
  size: 20
})

const total = ref(0)
const dreamList = ref([])

function getStatusLabel(status) {
  const map = { 0: '草稿', 1: '进行中', 2: '已完成', 3: '已归档', 4: '已删除' }
  return map[status] || status || '未知'
}

function getStatusType(status) {
  const map = { 0: 'info', 1: 'success', 2: 'primary', 3: 'warning', 4: 'danger' }
  return map[status] || 'info'
}

function getReviewStatusLabel(status) {
  const map = { 0: '待审核', 1: '已通过', 2: '已驳回' }
  return map[status] ?? '待审核'
}

function getReviewStatusType(status) {
  const map = { 0: 'warning', 1: 'success', 2: 'danger' }
  return map[status] ?? 'info'
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    const res = await getDreamList(params)
    if (res.data) {
      dreamList.value = res.data.content || []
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
    status: null,
    reviewStatus: null,
    isPublic: null,
    page: 1,
    size: 20
  }
  handleSearch()
}

async function handleView(row) {
  try {
    const res = await getDreamDetail(row.id)
    if (res.data) {
      currentDream.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentDream.value = row
    viewDialogVisible.value = true
  }
}

async function handleUpdateStatus(row, status) {
  try {
    await ElMessageBox.confirm(`确定要将状态变更为"${getStatusLabel(status)}"吗？`, '提示', {
      type: 'warning'
    })
    await updateDreamStatus(row.id, status)
    ElMessage.success('状态更新成功')
    handleSearch()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('状态更新失败')
    }
  }
}

async function handleReview(row, action) {
  reviewAction.value = action
  currentReviewRow.value = row
  reviewForm.value.reason = ''
  reviewDialogVisible.value = true
}

async function handleSubmitReview() {
  if (reviewAction.value === 'reject' && !reviewForm.value.reason.trim()) {
    ElMessage.warning('请输入审核驳回原因')
    return
  }

  reviewLoading.value = true
  try {
    if (reviewAction.value === 'approve') {
      await approveReview(currentReviewRow.value.id, reviewForm.value.reason)
      ElMessage.success('审核通过成功')
    } else {
      await rejectReview(currentReviewRow.value.id, reviewForm.value.reason)
      ElMessage.success('审核驳回成功')
    }
    reviewDialogVisible.value = false
    handleSearch()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  } finally {
    reviewLoading.value = false
  }
}

async function handleFeaturedPinned(row, cmd) {
  try {
    let message = ''
    switch (cmd) {
      case 'setFeatured':
        await setFeatured(row.id)
        message = '已设为精选'
        break
      case 'unsetFeatured':
        await unsetFeatured(row.id)
        message = '已取消精选'
        break
      case 'setPinned':
        await setPinned(row.id)
        message = '已设为置顶'
        break
      case 'unsetPinned':
        await unsetPinned(row.id)
        message = '已取消置顶'
        break
    }
    ElMessage.success(message)
    handleSearch()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这个梦境吗？删除后无法恢复。', '提示', {
      type: 'warning'
    })
    await deleteDream(row.id)
    ElMessage.success('删除成功')
    handleSearch()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

async function loadStats() {
  try {
    const res = await getDreamStats()
    if (res.data) {
      dreamStats.value = res.data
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
    const res = await exportDaydreams({
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString()
    })

    // 处理文件下载
    const blob = new Blob([res], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `daydreams_${formatDateTimeForFile(startTime)}_${formatDateTimeForFile(endTime)}.csv`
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
.dream-page {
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
