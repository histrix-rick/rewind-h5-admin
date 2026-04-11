<template>
  <div class="ticket-page">
    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>工单管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="待处理" :value="ticketStats.pendingCount || 0" value-style="color: #f56c6c" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="处理中" :value="ticketStats.processingCount || 0" value-style="color: #e6a23c" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已解决" :value="ticketStats.resolvedCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已关闭" :value="ticketStats.closedCount || 0" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="未分配" :value="ticketStats.unassignedCount || 0" value-style="color: #909399" />
        </el-col>
      </el-row>
    </el-card>

    <el-card class="search-card" style="margin-top: 20px;">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="标题/内容/用户" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待处理" value="PENDING" />
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已解决" value="RESOLVED" />
            <el-option label="已关闭" value="CLOSED" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部" clearable style="width: 120px">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
            <el-option label="紧急" value="URGENT" />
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
    </el-card>

    <el-card class="table-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>工单列表</span>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userNickname" label="用户" width="120" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ getCategoryLabel(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)" size="small">
              {{ getPriorityLabel(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="assignedAdminName" label="处理人" width="120" />
        <el-table-column prop="replyCount" label="回复数" width="80" />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-dropdown @command="(cmd) => handleQuickAction(row, cmd)" v-if="row.status !== 'CLOSED'">
              <el-button type="warning" link size="small">
                <el-icon><Setting /></el-icon>
                操作
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="PROCESSING" :disabled="row.status === 'PROCESSING'">开始处理</el-dropdown-item>
                  <el-dropdown-item command="RESOLVED" :disabled="row.status === 'RESOLVED'">标记解决</el-dropdown-item>
                  <el-dropdown-item command="CLOSED">关闭工单</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 工单详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="工单详情" width="800px" :close-on-click-modal="false">
      <el-descriptions v-if="currentTicket" :column="2" border>
        <el-descriptions-item label="工单ID" :span="2">{{ currentTicket.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentTicket.userNickname || '-' }}</el-descriptions-item>
        <el-descriptions-item label="分类">
          <el-tag>{{ getCategoryLabel(currentTicket.category) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityType(currentTicket.priority)">
            {{ getPriorityLabel(currentTicket.priority) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentTicket.status)">
            {{ getStatusLabel(currentTicket.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentTicket.assignedAdminName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="回复数">{{ currentTicket.replyCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(currentTicket.createdTime) }}</el-descriptions-item>
        <el-descriptions-item label="最后回复">{{ formatDateTime(currentTicket.lastReplyTime) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="标题" :span="2">{{ currentTicket.title }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2">
          <div style="white-space: pre-wrap;">{{ currentTicket.content }}</div>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">回复记录</el-divider>
      <div class="reply-list">
        <div v-for="reply in replies" :key="reply.id" class="reply-item">
          <div class="reply-header">
            <el-tag :type="reply.isAdmin ? 'primary' : 'info'" size="small">
              {{ reply.isAdmin ? '管理员' : '用户' }}
            </el-tag>
            <span class="replyer-name">{{ reply.replyerName }}</span>
            <span class="reply-time">{{ formatDateTime(reply.createdTime) }}</span>
          </div>
          <div class="reply-content">{{ reply.content }}</div>
        </div>
        <el-empty v-if="replies.length === 0" description="暂无回复" />
      </div>

      <el-divider content-position="left">添加回复</el-divider>
      <el-form :model="replyForm">
        <el-form-item>
          <el-input
            v-model="replyForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddReply" :loading="replyLoading">
            发送回复
          </el-button>
          <el-select v-model="replyForm.status" placeholder="更新状态" clearable style="margin-left: 10px;">
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已解决" value="RESOLVED" />
            <el-option label="已关闭" value="CLOSED" />
          </el-select>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, View, Setting } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getTicketList,
  getTicketById,
  getTicketReplies,
  updateTicketStatus,
  addTicketReply,
  getTicketStats
} from '@/api/ticket'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const replyLoading = ref(false)
const viewDialogVisible = ref(false)
const currentTicket = ref(null)
const ticketStats = ref({})
const tableData = ref([])
const replies = ref([])

const searchForm = reactive({
  keyword: '',
  status: null,
  priority: null
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const replyForm = reactive({
  content: '',
  status: null
})

function getCategoryLabel(category) {
  const map = {
    'ACCOUNT': '账号问题',
    'PAYMENT': '支付问题',
    'CONTENT': '内容问题',
    'TECHNICAL': '技术问题',
    'SUGGESTION': '建议反馈',
    'OTHER': '其他'
  }
  return map[category] || category || '其他'
}

function getPriorityLabel(priority) {
  const map = {
    'LOW': '低',
    'MEDIUM': '中',
    'HIGH': '高',
    'URGENT': '紧急'
  }
  return map[priority] || priority || '中'
}

function getPriorityType(priority) {
  const map = {
    'LOW': 'info',
    'MEDIUM': '',
    'HIGH': 'warning',
    'URGENT': 'danger'
  }
  return map[priority] || ''
}

function getStatusLabel(status) {
  const map = {
    'PENDING': '待处理',
    'PROCESSING': '处理中',
    'RESOLVED': '已解决',
    'CLOSED': '已关闭'
  }
  return map[status] || status || '未知'
}

function getStatusType(status) {
  const map = {
    'PENDING': 'danger',
    'PROCESSING': 'warning',
    'RESOLVED': 'success',
    'CLOSED': 'info'
  }
  return map[status] || 'info'
}

async function loadStats() {
  try {
    const res = await getTicketStats()
    if (res.data) {
      ticketStats.value = res.data
    }
  } catch (e) {
    console.error(e)
  }
}

async function loadData() {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size
    }
    const res = await getTicketList(params)
    if (res.data) {
      tableData.value = res.data.content || []
      pagination.total = res.data.totalElements || 0
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.keyword = ''
  searchForm.status = null
  searchForm.priority = null
  pagination.page = 1
  loadData()
}

async function handleView(row) {
  try {
    const [ticketRes, repliesRes] = await Promise.all([
      getTicketById(row.id),
      getTicketReplies(row.id)
    ])
    if (ticketRes.data) {
      currentTicket.value = ticketRes.data
    }
    if (repliesRes.data) {
      replies.value = repliesRes.data
    }
    replyForm.content = ''
    replyForm.status = null
    viewDialogVisible.value = true
  } catch (e) {
    console.error(e)
    ElMessage.error('加载详情失败')
  }
}

async function handleQuickAction(row, status) {
  try {
    await updateTicketStatus(row.id, status)
    ElMessage.success('操作成功')
    loadData()
    loadStats()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  }
}

async function handleAddReply() {
  if (!replyForm.content.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }

  replyLoading.value = true
  try {
    const data = {
      replyerId: userStore.userInfo?.id,
      replyerName: userStore.userInfo?.username || '管理员',
      isAdmin: true,
      content: replyForm.content
    }
    await addTicketReply(currentTicket.value.id, data)

    if (replyForm.status) {
      await updateTicketStatus(currentTicket.value.id, replyForm.status)
    }

    ElMessage.success('回复成功')
    viewDialogVisible.value = false
    loadData()
    loadStats()
  } catch (e) {
    console.error(e)
    ElMessage.error('回复失败')
  } finally {
    replyLoading.value = false
  }
}

onMounted(() => {
  loadStats()
  loadData()
})
</script>

<style scoped lang="scss">
.ticket-page {
  .stats-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: bold;
    }
  }

  .search-card {
    margin-bottom: 20px;
  }

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }

  .reply-list {
    max-height: 400px;
    overflow-y: auto;

    .reply-item {
      margin-bottom: 16px;
      padding: 12px;
      background-color: #f5f7fa;
      border-radius: 4px;

      .reply-header {
        display: flex;
        align-items: center;
        margin-bottom: 8px;

        .replyer-name {
          margin-left: 8px;
          font-weight: bold;
        }

        .reply-time {
          margin-left: auto;
          color: #909399;
          font-size: 12px;
        }
      }

      .reply-content {
        white-space: pre-wrap;
      }
    }
  }
}
</style>
