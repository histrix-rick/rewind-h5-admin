<template>
  <div class="operation-log-page">
    <div class="toolbar">
      <el-date-picker
        v-model="dateRange"
        type="datetimerange"
        range-separator="至"
        start-placeholder="开始时间"
        end-placeholder="结束时间"
        style="width: 400px; margin-right: 16px"
      />
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button @click="handleExport">导出</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" border stripe max-height="500">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="adminId" label="管理员ID" width="100" />
      <el-table-column prop="adminUsername" label="管理员" width="120" />
      <el-table-column prop="operationType" label="操作类型" width="150" />
      <el-table-column prop="module" label="模块" width="120" />
      <el-table-column prop="description" label="描述" show-overflow-tooltip />
      <el-table-column prop="clientIp" label="客户端IP" width="130" />
      <el-table-column label="创建时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.size"
      :total="pagination.total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="loadData"
      @current-change="loadData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { formatDateTime } from '@/utils/format'
import { getAdminOperationLogs } from '@/api/admin'

const loading = ref(false)
const tableData = ref([])
const dateRange = ref([])

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const loadData = async () => {
  loading.value = true
  try {
    const params = { page: pagination.page - 1, size: pagination.size }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    const res = await getAdminOperationLogs(params)
    if (res.success) {
      tableData.value = res.data.content || []
      pagination.total = res.data.totalElements || 0
    }
  } finally {
    loading.value = false
  }
}

const handleExport = () => {
  if (!dateRange.value || dateRange.value.length !== 2) {
    ElMessage.warning('请先选择导出时间范围')
    return
  }
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.operation-log-page {
  .toolbar {
    margin-bottom: 16px;
  }
}
</style>
