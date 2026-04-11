<template>
  <div class="report-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>内容举报管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-statistic title="待处理举报" :value="reportStats.pendingCount || 0" value-style="color: #e6a23c" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="处理中" :value="reportStats.processingCount || 0" value-style="color: #409eff" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="已解决" :value="reportStats.resolvedCount || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="今日新增" :value="reportStats.todayNewCount || 0" value-style="color: #909399" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待处理" value="PENDING" />
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已解决" value="RESOLVED" />
            <el-option label="已驳回" value="DISMISSED" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标类型">
          <el-select v-model="queryForm.targetType" placeholder="全部" clearable style="width: 120px">
            <el-option label="梦境" value="DAYDREAM" />
            <el-option label="评论" value="COMMENT" />
            <el-option label="用户" value="USER" />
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

      <el-table :data="reportList" style="width: 100%" border v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="举报目标" width="140">
          <template #default="{ row }">
            <el-tag size="small">{{ getTargetTypeLabel(row.targetType) }}</el-tag>
            <span style="margin-left: 8px">{{ row.targetId?.substring(0, 8) }}...</span>
          </template>
        </el-table-column>
        <el-table-column label="举报分类" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="getCategoryType(row.reportCategory)">
              {{ getCategoryLabel(row.reportCategory) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportReason" label="举报原因" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="处理人" width="120">
          <template #default="{ row }">{{ row.handlerName || '-' }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="warning" link size="small" @click="handleProcess(row)" v-if="row.status === 'PENDING'">
              开始处理
            </el-button>
            <el-button type="success" link size="small" @click="handleHandle(row)" v-if="row.status === 'PENDING' || row.status === 'PROCESSING'">
              处理
            </el-button>
            <el-button type="info" link size="small" @click="handleDismiss(row)" v-if="row.status === 'PENDING' || row.status === 'PROCESSING'">
              驳回
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 20px; display: flex; justify-content: space-between;">
        <el-button type="danger" @click="handleBatchDelete" :disabled="selectedIds.length === 0">
          批量删除
        </el-button>
        <el-pagination
          v-model:current-page="queryForm.page"
          v-model:page-size="queryForm.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSearch"
          @current-change="handleSearch"
        />
      </div>
    </el-card>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="举报详情" width="800px">
      <el-descriptions v-if="currentReport" :column="2" border>
        <el-descriptions-item label="举报ID" :span="2">{{ currentReport.id }}</el-descriptions-item>
        <el-descriptions-item label="举报人ID">{{ currentReport.reporterId }}</el-descriptions-item>
        <el-descriptions-item label="举报目标">
          <el-tag size="small">{{ getTargetTypeLabel(currentReport.targetType) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="目标ID" :span="2">{{ currentReport.targetId }}</el-descriptions-item>
        <el-descriptions-item label="举报分类">
          <el-tag :type="getCategoryType(currentReport.reportCategory)">
            {{ getCategoryLabel(currentReport.reportCategory) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentReport.status)">
            {{ getStatusLabel(currentReport.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报原因" :span="2">{{ currentReport.reportReason }}</el-descriptions-item>
        <el-descriptions-item label="详细描述" :span="2">
          <div style="white-space: pre-wrap;">{{ currentReport.description || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentReport.handlerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ formatDateTime(currentReport.handledAt) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理结果" :span="2">{{ currentReport.handleResult || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理备注" :span="2">{{ currentReport.handleRemark || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(currentReport.createdAt) }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">操作记录</el-divider>
      <el-timeline>
        <el-timeline-item
          v-for="action in reportActions"
          :key="action.id"
          :timestamp="formatDateTime(action.createdAt)"
          placement="top"
        >
          <p><strong>{{ getActionTypeLabel(action.actionType) }}</strong></p>
          <p>{{ action.actionDetails }}</p>
          <p v-if="action.operatorName" style="color: #909399; font-size: 12px;">操作人: {{ action.operatorName }}</p>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>

    <!-- 处理举报对话框 -->
    <el-dialog v-model="handleDialogVisible" title="处理举报" width="600px">
      <el-form :model="handleForm" label-width="100px">
        <el-form-item label="处理结果">
          <el-radio-group v-model="handleForm.status">
            <el-radio value="RESOLVED">已解决</el-radio>
            <el-radio value="DISMISSED">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理结果描述">
          <el-input v-model="handleForm.handleResult" type="textarea" :rows="3" placeholder="请填写处理结果描述" />
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input v-model="handleForm.handleRemark" type="textarea" :rows="2" placeholder="请填写处理备注" />
        </el-form-item>
        <el-divider content-position="left">后续操作</el-divider>
        <el-form-item label="警告用户">
          <el-switch v-model="handleForm.warnUser" />
        </el-form-item>
        <el-form-item label="删除内容">
          <el-switch v-model="handleForm.deleteContent" />
        </el-form-item>
        <el-form-item label="封禁用户">
          <el-switch v-model="handleForm.banUser" />
        </el-form-item>
        <el-form-item label="封禁时长(天)" v-if="handleForm.banUser">
          <el-input-number v-model="handleForm.banDays" :min="1" :max="365" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getReportList,
  getReportDetail,
  getReportActions,
  startProcessingReport,
  handleReport,
  dismissReport,
  getReportStats,
  batchDeleteReports
} from '@/api/report'

const loading = ref(false)
const viewDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentReport = ref(null)
const reportActions = ref([])
const reportStats = ref({})
const selectedIds = ref([])

const queryForm = ref({
  status: null,
  targetType: null,
  page: 1,
  size: 20
})

const handleForm = ref({
  status: 'RESOLVED',
  handleResult: '',
  handleRemark: '',
  warnUser: false,
  deleteContent: false,
  banUser: false,
  banDays: 7
})

const total = ref(0)
const reportList = ref([])

const statusLabels = {
  PENDING: '待处理',
  PROCESSING: '处理中',
  RESOLVED: '已解决',
  DISMISSED: '已驳回'
}

const statusTypes = {
  PENDING: 'warning',
  PROCESSING: 'primary',
  RESOLVED: 'success',
  DISMISSED: 'info'
}

const targetTypeLabels = {
  DAYDREAM: '梦境',
  COMMENT: '评论',
  USER: '用户'
}

const categoryLabels = {
  SPAM: '垃圾内容',
  PORN: '色情内容',
  VIOLENCE: '暴力内容',
  HATE_SPEECH: '仇恨言论',
  IMPERSONATION: '冒充他人',
  COPYRIGHT: '版权问题',
  PRIVACY: '侵犯隐私',
  FRAUD: '欺诈行为',
  OTHER: '其他'
}

const categoryTypes = {
  SPAM: 'info',
  PORN: 'danger',
  VIOLENCE: 'danger',
  HATE_SPEECH: 'danger',
  IMPERSONATION: 'warning',
  COPYRIGHT: 'warning',
  PRIVACY: 'warning',
  FRAUD: 'danger',
  OTHER: 'info'
}

const actionTypeLabels = {
  CREATE: '创建举报',
  ASSIGN: '分配处理人',
  PROCESS: '开始处理',
  RESOLVE: '处理完成',
  DISMISS: '驳回举报',
  ESCALATE: '升级处理'
}

function getStatusLabel(status) {
  return statusLabels[status] || status
}

function getStatusType(status) {
  return statusTypes[status] || 'info'
}

function getTargetTypeLabel(type) {
  return targetTypeLabels[type] || type
}

function getCategoryLabel(category) {
  return categoryLabels[category] || category
}

function getCategoryType(category) {
  return categoryTypes[category] || 'info'
}

function getActionTypeLabel(type) {
  return actionTypeLabels[type] || type
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    const res = await getReportList(params)
    if (res.data) {
      reportList.value = res.data.content || []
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
    status: null,
    targetType: null,
    page: 1,
    size: 20
  }
  handleSearch()
}

function handleSelectionChange(selection) {
  selectedIds.value = selection.map(item => item.id)
}

async function handleView(row) {
  try {
    const [detailRes, actionsRes] = await Promise.all([
      getReportDetail(row.id),
      getReportActions(row.id)
    ])
    if (detailRes.data) {
      currentReport.value = detailRes.data
    }
    if (actionsRes.data) {
      reportActions.value = actionsRes.data
    }
    viewDialogVisible.value = true
  } catch (e) {
    console.error(e)
    currentReport.value = row
    viewDialogVisible.value = true
  }
}

async function handleProcess(row) {
  try {
    await startProcessingReport(row.id)
    ElMessage.success('已开始处理')
    handleSearch()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  }
}

async function handleHandle(row) {
  currentReport.value = row
  handleForm.value = {
    status: 'RESOLVED',
    handleResult: '',
    handleRemark: '',
    warnUser: false,
    deleteContent: false,
    banUser: false,
    banDays: 7
  }
  handleDialogVisible.value = true
}

async function submitHandle() {
  try {
    await handleReport(currentReport.value.id, handleForm.value)
    ElMessage.success('处理成功')
    handleDialogVisible.value = false
    handleSearch()
    await loadStats()
  } catch (e) {
    console.error(e)
    ElMessage.error('处理失败')
  }
}

async function handleDismiss(row) {
  try {
    const { value: reason } = await ElMessageBox.prompt('请输入驳回原因', '驳回举报', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '请输入驳回原因'
    })
    await dismissReport(row.id, reason)
    ElMessage.success('驳回成功')
    handleSearch()
    await loadStats()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('操作失败')
    }
  }
}

async function handleBatchDelete() {
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 条举报记录吗？`, '提示', {
      type: 'warning'
    })
    await batchDeleteReports(selectedIds.value)
    ElMessage.success('删除成功')
    selectedIds.value = []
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
    const res = await getReportStats()
    if (res.data) {
      reportStats.value = res.data
    }
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  handleSearch()
  loadStats()
})
</script>

<style scoped lang="scss">
.report-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

  .search-form {
    margin-bottom: 20px;
  }
}
</style>
