<template>
  <div class="notification-page">
    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>通知管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-statistic title="总通知数" :value="notificationStats.totalCount || 0" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="未读通知数" :value="notificationStats.unreadCount || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-divider v-if="notificationStats.typeStats" />

      <el-row :gutter="20" v-if="notificationStats.typeStats">
        <el-col :span="6" v-for="(count, type) in notificationStats.typeStats" :key="type">
          <el-statistic :title="type" :value="count" />
        </el-col>
      </el-row>
    </el-card>

    <el-card class="search-card" style="margin-top: 20px;">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="通知类型">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 150px">
            <el-option label="系统通知" value="SYSTEM" />
            <el-option label="梦境点赞" value="DREAM_LIKE" />
            <el-option label="节点点赞" value="NODE_LIKE" />
            <el-option label="梦境评论" value="DREAM_COMMENT" />
            <el-option label="评论回复" value="COMMENT_REPLY" />
            <el-option label="梦境打赏" value="DREAM_REWARD" />
            <el-option label="用户关注" value="USER_FOLLOW" />
            <el-option label="梦境关注" value="DREAM_FOLLOW" />
          </el-select>
        </el-form-item>
        <el-form-item label="已读状态">
          <el-select v-model="searchForm.isRead" placeholder="全部" clearable style="width: 120px">
            <el-option label="未读" :value="false" />
            <el-option label="已读" :value="true" />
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
          <span>通知列表</span>
          <el-button type="primary" @click="handleSend">
            <el-icon><Plus /></el-icon>
            发送系统通知
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="260" show-overflow-tooltip />
        <el-table-column prop="userNickname" label="用户" width="120" />
        <el-table-column prop="typeName" label="类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.typeName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" width="200" show-overflow-tooltip />
        <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="isRead" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isRead ? 'info' : 'warning'" size="small">
              {{ row.isRead ? '已读' : '未读' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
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

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="通知详情" width="600px">
      <el-descriptions v-if="currentNotification" :column="1" border>
        <el-descriptions-item label="通知ID">{{ currentNotification.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentNotification.userNickname || '-' }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag>{{ currentNotification.typeName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentNotification.isRead ? 'info' : 'warning'">
            {{ currentNotification.isRead ? '已读' : '未读' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="标题">{{ currentNotification.title }}</el-descriptions-item>
        <el-descriptions-item label="内容">
          {{ currentNotification.content || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="关联ID">{{ currentNotification.relatedId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关联类型">{{ currentNotification.relatedType || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(currentNotification.createdAt) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 发送系统通知对话框 -->
    <el-dialog v-model="sendDialogVisible" title="发送系统通知" width="600px">
      <el-form ref="sendFormRef" :model="sendForm" :rules="sendRules" label-width="100px">
        <el-form-item label="发送范围">
          <el-radio-group v-model="sendScope">
            <el-radio label="all">所有用户</el-radio>
            <el-radio label="specific">指定用户</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="指定用户" v-if="sendScope === 'specific'">
          <el-select
            v-model="sendForm.userIds"
            multiple
            filterable
            placeholder="请选择用户"
            style="width: 100%;"
          >
            <el-option
              v-for="user in userOptions"
              :key="user.id"
              :label="user.nickname || user.username"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="sendForm.title" placeholder="请输入通知标题" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="内容">
          <el-input v-model="sendForm.content" type="textarea" :rows="4" placeholder="请输入通知内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sendDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmSend" :loading="sendLoading">
          发送
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, View, Delete } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getNotificationList,
  getNotificationById,
  deleteNotification,
  sendSystemNotification,
  getNotificationStats
} from '@/api/notification'
import { getUserList } from '@/api/user'

const loading = ref(false)
const sendLoading = ref(false)
const viewDialogVisible = ref(false)
const sendDialogVisible = ref(false)
const sendFormRef = ref(null)
const currentNotification = ref(null)
const notificationStats = ref({})
const tableData = ref([])
const userOptions = ref([])
const sendScope = ref('all')

const searchForm = reactive({
  type: null,
  isRead: null
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const sendForm = reactive({
  userIds: [],
  title: '',
  content: ''
})

const sendRules = {
  title: [{ required: true, message: '请输入通知标题', trigger: 'blur' }]
}

async function loadStats() {
  try {
    const res = await getNotificationStats()
    if (res.data) {
      notificationStats.value = res.data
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
    const res = await getNotificationList(params)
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

async function loadUsers() {
  try {
    const res = await getUserList({ page: 0, size: 1000 })
    if (res.data?.content) {
      userOptions.value = res.data.content
    }
  } catch (e) {
    console.error(e)
  }
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.type = null
  searchForm.isRead = null
  pagination.page = 1
  loadData()
}

async function handleView(row) {
  try {
    const res = await getNotificationById(row.id)
    if (res.data) {
      currentNotification.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentNotification.value = row
    viewDialogVisible.value = true
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这条通知吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteNotification(row.id)
    ElMessage.success('删除成功')
    loadData()
    loadStats()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function handleSend() {
  sendScope.value = 'all'
  sendForm.userIds = []
  sendForm.title = ''
  sendForm.content = ''
  sendDialogVisible.value = true
}

async function handleConfirmSend() {
  if (!sendFormRef.value) return
  await sendFormRef.value.validate(async (valid) => {
    if (valid) {
      sendLoading.value = true
      try {
        const data = {
          title: sendForm.title,
          content: sendForm.content
        }
        if (sendScope.value === 'specific' && sendForm.userIds.length > 0) {
          data.userIds = sendForm.userIds
        }
        await sendSystemNotification(data)
        ElMessage.success('发送成功')
        sendDialogVisible.value = false
        loadData()
        loadStats()
      } catch (e) {
        ElMessage.error('发送失败')
      } finally {
        sendLoading.value = false
      }
    }
  })
}

onMounted(() => {
  loadStats()
  loadData()
  loadUsers()
})
</script>

<style scoped lang="scss">
.notification-page {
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
}
</style>
