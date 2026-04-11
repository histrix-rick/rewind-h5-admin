<template>
  <div class="transaction-list">
    <el-form :inline="true" :model="queryForm" class="search-form">
      <el-form-item label="交易类型">
        <el-select v-model="queryForm.type" placeholder="全部" clearable style="width: 150px">
          <el-option label="充值" :value="0" />
          <el-option label="消费" :value="1" />
          <el-option label="打赏支出" :value="2" />
          <el-option label="打赏收入" :value="3" />
          <el-option label="管理员发放" :value="4" />
          <el-option label="管理员扣除" :value="5" />
          <el-option label="退款" :value="6" />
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

    <el-table :data="transactionList" style="width: 100%" border v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
      <el-table-column prop="transactionType" label="类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getTransactionType(row.transactionType)" size="small">
            {{ getTransactionLabel(row.transactionType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="amount" label="金额" width="120" sortable>
        <template #default="{ row }">
          <span :style="{ color: getAmountColor(row.transactionType), fontWeight: 'bold' }">
            {{ getAmountPrefix(row.transactionType) }}{{ row.amount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="balanceAfter" label="变动后余额" width="120">
        <template #default="{ row }">
          <span style="color: #67c23a;">{{ row.balanceAfter }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
      <el-table-column prop="referenceId" label="关联ID" width="200" show-overflow-tooltip />
      <el-table-column label="交易时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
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
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getAllTransactions, getUserTransactions } from '@/api/wallet'

const props = defineProps(['userId'])

const loading = ref(false)

const queryForm = ref({
  type: null,
  page: 1,
  size: 20
})

const total = ref(0)
const transactionList = ref([])

function getTransactionLabel(type) {
  const map = {
    0: '充值',
    1: '消费',
    2: '打赏支出',
    3: '打赏收入',
    4: '管理员发放',
    5: '管理员扣除',
    6: '退款'
  }
  return map[type] || type || '未知'
}

function getTransactionType(type) {
  const map = {
    0: 'success',
    1: 'danger',
    2: 'danger',
    3: 'success',
    4: 'success',
    5: 'danger',
    6: 'warning'
  }
  return map[type] || 'info'
}

function getAmountColor(type) {
  const incomeTypes = [0, 3, 4, 6]
  return incomeTypes.includes(type) ? '#67c23a' : '#f56c6c'
}

function getAmountPrefix(type) {
  const incomeTypes = [0, 3, 4, 6]
  return incomeTypes.includes(type) ? '+' : '-'
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    if (params.type === null || params.type === '') delete params.type

    let res
    if (props.userId) {
      res = await getUserTransactions(props.userId, params)
    } else {
      res = await getAllTransactions(params)
    }

    if (res.data) {
      transactionList.value = res.data.content || []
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
    type: null,
    page: 1,
    size: 20
  }
  handleSearch()
}

watch(() => props.userId, () => {
  queryForm.value.page = 1
  handleSearch()
})

onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
.transaction-list {
  .search-form {
    margin-bottom: 20px;
  }
}
</style>
