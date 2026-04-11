<template>
  <div class="feedback-page">
    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>反馈管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="已提交" :value="feedbackStats.submittedCount || 0" value-style="color: #409eff" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="审核中" :value="feedbackStats.reviewingCount || 0" value-style="color: #e6a23c" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已采纳" :value="feedbackStats.acceptedCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已驳回" :value="feedbackStats.rejectedCount || 0" value-style="color: #f56c6c" />
        </el-col>
        <el-col :span="4">
          <el-statistic title="已实现" :value="feedbackStats.implementedCount || 0" value-style="color: #67c23a" />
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
            <el-option label="已提交" value="SUBMITTED" />
            <el-option label="审核中" value="REVIEWING" />
            <el-option label="已采纳" value="ACCEPTED" />
            <el-option label="已驳回" value="REJECTED" />
            <el-option label="已实现" value="IMPLEMENTED" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部" clearable style="width: 150px">
            <el-option
              v-for="cat in categories"
              :key="cat.code"
              :label="cat.name"
              :value="cat.code"
            />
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
          <span>反馈列表</span>
          <el-button type="primary" @click="showCategoryDialog">
            <el-icon><Setting /></el-icon>
            分类管理
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="userNickname" label="用户" width="120" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handlerName" label="处理人" width="120" />
        <el-table-column label="提交时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-dropdown @command="(cmd) => handleQuickAction(row, cmd)">
              <el-button type="warning" link size="small">
                <el-icon><Setting /></el-icon>
                操作
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="REVIEWING">审核中</el-dropdown-item>
                  <el-dropdown-item command="ACCEPTED">已采纳</el-dropdown-item>
                  <el-dropdown-item command="REJECTED">已驳回</el-dropdown-item>
                  <el-dropdown-item command="IMPLEMENTED">已实现</el-dropdown-item>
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

    <!-- 反馈详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="反馈详情" width="700px">
      <el-descriptions v-if="currentFeedback" :column="2" border>
        <el-descriptions-item label="反馈ID" :span="2">{{ currentFeedback.id }}</el-descriptions-item>
        <el-descriptions-item label="用户">{{ currentFeedback.userNickname || '-' }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ currentFeedback.category || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentFeedback.status)">
            {{ getStatusLabel(currentFeedback.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentFeedback.handlerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDateTime(currentFeedback.createdTime) }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ formatDateTime(currentFeedback.handleTime) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系方式">{{ currentFeedback.contactInfo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="标题" :span="2">{{ currentFeedback.title }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2">
          <div style="white-space: pre-wrap;">{{ currentFeedback.content }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="处理备注" :span="2" v-if="currentFeedback.handleNote">
          <div style="white-space: pre-wrap;">{{ currentFeedback.handleNote }}</div>
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="showHandleDialog">处理反馈</el-button>
      </template>
    </el-dialog>

    <!-- 处理反馈对话框 -->
    <el-dialog v-model="handleDialogVisible" title="处理反馈" width="500px">
      <el-form :model="handleForm" label-width="100px">
        <el-form-item label="处理状态">
          <el-select v-model="handleForm.status" placeholder="请选择" style="width: 100%">
            <el-option label="审核中" value="REVIEWING" />
            <el-option label="已采纳" value="ACCEPTED" />
            <el-option label="已驳回" value="REJECTED" />
            <el-option label="已实现" value="IMPLEMENTED" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input
            v-model="handleForm.handleNote"
            type="textarea"
            :rows="4"
            placeholder="请输入处理备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitHandle" :loading="handleLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 分类管理对话框 -->
    <el-dialog v-model="categoryDialogVisible" title="反馈分类管理" width="600px">
      <el-table :data="categories" stripe style="width: 100%">
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="code" label="分类编码" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isEnabled ? 'success' : 'info'" size="small">
              {{ row.isEnabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEditCategory(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="handleAddCategory">
          <el-icon><Plus /></el-icon>
          新增分类
        </el-button>
      </template>
    </el-dialog>

    <!-- 分类编辑对话框 -->
    <el-dialog v-model="categoryEditDialogVisible" :title="categoryEditForm.id ? '编辑分类' : '新增分类'" width="500px">
      <el-form :model="categoryEditForm" label-width="100px">
        <el-form-item label="分类名称">
          <el-input v-model="categoryEditForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码">
          <el-input v-model="categoryEditForm.code" placeholder="请输入分类编码" :disabled="!!categoryEditForm.id" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="categoryEditForm.description" type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="categoryEditForm.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="categoryEditForm.isEnabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryEditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCategory" :loading="categoryEditLoading">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Setting, Plus } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getFeedbackList,
  getFeedbackById,
  updateFeedbackStatus,
  handleFeedback,
  getFeedbackStats,
  getFeedbackCategories,
  createFeedbackCategory,
  updateFeedbackCategory,
  deleteFeedbackCategory
} from '@/api/feedback'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const handleLoading = ref(false)
const categoryEditLoading = ref(false)
const viewDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const categoryDialogVisible = ref(false)
const categoryEditDialogVisible = ref(false)
const currentFeedback = ref(null)
const feedbackStats = ref({})
const tableData = ref([])
const categories = ref([])

const searchForm = reactive({
  keyword: '',
  status: null,
  category: null
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const handleForm = reactive({
  status: '',
  handleNote: ''
})

const categoryEditForm = reactive({
  id: null,
  name: '',
  code: '',
  description: '',
  sortOrder: 0,
  isEnabled: true
})

function getStatusLabel(status) {
  const map = {
    'SUBMITTED': '已提交',
    'REVIEWING': '审核中',
    'ACCEPTED': '已采纳',
    'REJECTED': '已驳回',
    'IMPLEMENTED': '已实现'
  }
  return map[status] || status || '未知'
}

function getStatusType(status) {
  const map = {
    'SUBMITTED': 'primary',
    'REVIEWING': 'warning',
    'ACCEPTED': 'success',
    'REJECTED': 'danger',
    'IMPLEMENTED': 'success'
  }
  return map[status] || 'info'
}

async function loadStats() {
  try {
    const res = await getFeedbackStats()
    if (res.data) {
      feedbackStats.value = res.data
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
    const res = await getFeedbackList(params)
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

async function loadCategories() {
  try {
    const res = await getFeedbackCategories()
    if (res.data) {
      categories.value = res.data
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
  searchForm.keyword = ''
  searchForm.status = null
  searchForm.category = null
  pagination.page = 1
  loadData()
}

async function handleView(row) {
  try {
    const res = await getFeedbackById(row.id)
    if (res.data) {
      currentFeedback.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载详情失败')
  }
}

async function handleQuickAction(row, status) {
  try {
    await updateFeedbackStatus(row.id, status)
    ElMessage.success('操作成功')
    loadData()
    loadStats()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  }
}

function showHandleDialog() {
  handleForm.status = currentFeedback.value.status
  handleForm.handleNote = ''
  handleDialogVisible.value = true
}

async function handleSubmitHandle() {
  if (!handleForm.status) {
    ElMessage.warning('请选择处理状态')
    return
  }

  handleLoading.value = true
  try {
    const data = {
      handlerId: userStore.userInfo?.id,
      handlerName: userStore.userInfo?.username || '管理员',
      status: handleForm.status,
      handleNote: handleForm.handleNote
    }
    await handleFeedback(currentFeedback.value.id, data)
    ElMessage.success('处理成功')
    handleDialogVisible.value = false
    viewDialogVisible.value = false
    loadData()
    loadStats()
  } catch (e) {
    console.error(e)
    ElMessage.error('处理失败')
  } finally {
    handleLoading.value = false
  }
}

function showCategoryDialog() {
  loadCategories()
  categoryDialogVisible.value = true
}

function handleAddCategory() {
  categoryEditForm.id = null
  categoryEditForm.name = ''
  categoryEditForm.code = ''
  categoryEditForm.description = ''
  categoryEditForm.sortOrder = 0
  categoryEditForm.isEnabled = true
  categoryEditDialogVisible.value = true
}

function handleEditCategory(row) {
  categoryEditForm.id = row.id
  categoryEditForm.name = row.name
  categoryEditForm.code = row.code
  categoryEditForm.description = row.description
  categoryEditForm.sortOrder = row.sortOrder
  categoryEditForm.isEnabled = row.isEnabled
  categoryEditDialogVisible.value = true
}

async function handleSubmitCategory() {
  if (!categoryEditForm.name || !categoryEditForm.code) {
    ElMessage.warning('请填写完整信息')
    return
  }

  categoryEditLoading.value = true
  try {
    if (categoryEditForm.id) {
      await updateFeedbackCategory(categoryEditForm.id, categoryEditForm)
    } else {
      await createFeedbackCategory(categoryEditForm)
    }
    ElMessage.success('操作成功')
    categoryEditDialogVisible.value = false
    loadCategories()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  } finally {
    categoryEditLoading.value = false
  }
}

async function handleDeleteCategory(row) {
  try {
    await ElMessageBox.confirm('确定要删除这个分类吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteFeedbackCategory(row.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadStats()
  loadData()
  loadCategories()
})
</script>

<style scoped lang="scss">
.feedback-page {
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
