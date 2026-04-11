<template>
  <div class="wallet-list">
    <el-form :inline="true" :model="queryForm" class="search-form">
      <el-form-item label="用户ID">
        <el-input v-model="queryForm.userId" placeholder="用户UUID" clearable style="width: 300px;" />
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

    <el-table :data="walletList" style="width: 100%" border v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
      <el-table-column label="用户" width="180">
        <template #default="{ row }">
          <div class="user-cell">
            <el-avatar :size="32" :src="row.userAvatar" />
            <div class="user-info">
              <div class="user-nickname">{{ row.userNickname || '-' }}</div>
              <div class="user-id" style="font-size: 12px; color: #999;">{{ row.userId }}</div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="balance" label="余额" width="120" sortable>
        <template #default="{ row }">
          <span style="color: #67c23a; font-weight: bold;">{{ row.balance }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="totalEarned" label="总收入" width="120" sortable>
        <template #default="{ row }">
          <span style="color: #409eff;">{{ row.totalEarned }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="totalSpent" label="总支出" width="120" sortable>
        <template #default="{ row }">
          <span style="color: #f56c6c;">{{ row.totalSpent }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="$emit('view-transactions', row.userId)">
            <el-icon><Document /></el-icon>
            交易记录
          </el-button>
          <el-button type="success" link size="small" @click="handleGrant(row)">
            <el-icon><Plus /></el-icon>
            发放
          </el-button>
          <el-button type="warning" link size="small" @click="handleDeduct(row)">
            <el-icon><Minus /></el-icon>
            扣除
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

    <!-- 发放梦想币对话框 -->
    <el-dialog v-model="grantDialogVisible" title="发放梦想币" width="500px">
      <el-form :model="grantForm" label-width="100px">
        <el-form-item label="用户">
          <span>{{ currentWallet?.userNickname || '-' }}</span>
        </el-form-item>
        <el-form-item label="发放金额" required>
          <el-input-number v-model="grantForm.amount" :min="0.01" :precision="2" :step="1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="grantForm.description" type="textarea" :rows="3" placeholder="请输入备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="grantDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitGrant" :loading="grantLoading">
          确认发放
        </el-button>
      </template>
    </el-dialog>

    <!-- 扣除梦想币对话框 -->
    <el-dialog v-model="deductDialogVisible" title="扣除梦想币" width="500px">
      <el-form :model="deductForm" label-width="100px">
        <el-form-item label="用户">
          <span>{{ currentWallet?.userNickname || '-' }}</span>
        </el-form-item>
        <el-form-item label="当前余额">
          <span style="color: #67c23a; font-weight: bold;">{{ currentWallet?.balance || 0 }}</span>
        </el-form-item>
        <el-form-item label="扣除金额" required>
          <el-input-number v-model="deductForm.amount" :min="0.01" :max="currentWallet?.balance || 0" :precision="2" :step="1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="deductForm.description" type="textarea" :rows="3" placeholder="请输入备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deductDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitDeduct" :loading="deductLoading">
          确认扣除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Document, Plus, Minus } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getWalletList, grantCoins, deductCoins } from '@/api/wallet'

const props = defineProps(['userId'])
const emit = defineEmits(['view-transactions'])

const loading = ref(false)
const grantDialogVisible = ref(false)
const deductDialogVisible = ref(false)
const grantLoading = ref(false)
const deductLoading = ref(false)
const currentWallet = ref(null)

const queryForm = ref({
  userId: '',
  page: 1,
  size: 20
})

const grantForm = ref({
  amount: 0,
  description: ''
})

const deductForm = ref({
  amount: 0,
  description: ''
})

const total = ref(0)
const walletList = ref([])

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    if (!params.userId) delete params.userId
    const res = await getWalletList(params)
    if (res.data) {
      walletList.value = res.data.content || []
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
    userId: '',
    page: 1,
    size: 20
  }
  handleSearch()
}

function handleGrant(row) {
  currentWallet.value = row
  grantForm.value = {
    amount: 0,
    description: ''
  }
  grantDialogVisible.value = true
}

async function handleSubmitGrant() {
  if (!grantForm.value.amount || grantForm.value.amount <= 0) {
    ElMessage.warning('请输入有效的发放金额')
    return
  }

  grantLoading.value = true
  try {
    await grantCoins(currentWallet.value.userId, grantForm.value.amount, grantForm.value.description)
    ElMessage.success('发放成功')
    grantDialogVisible.value = false
    handleSearch()
  } catch (e) {
    console.error(e)
    ElMessage.error('发放失败')
  } finally {
    grantLoading.value = false
  }
}

function handleDeduct(row) {
  currentWallet.value = row
  deductForm.value = {
    amount: 0,
    description: ''
  }
  deductDialogVisible.value = true
}

async function handleSubmitDeduct() {
  if (!deductForm.value.amount || deductForm.value.amount <= 0) {
    ElMessage.warning('请输入有效的扣除金额')
    return
  }
  if (deductForm.value.amount > currentWallet.value.balance) {
    ElMessage.warning('扣除金额不能超过当前余额')
    return
  }

  deductLoading.value = true
  try {
    await deductCoins(currentWallet.value.userId, deductForm.value.amount, deductForm.value.description)
    ElMessage.success('扣除成功')
    deductDialogVisible.value = false
    handleSearch()
  } catch (e) {
    console.error(e)
    ElMessage.error('扣除失败')
  } finally {
    deductLoading.value = false
  }
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
.wallet-list {
  .search-form {
    margin-bottom: 20px;
  }

  .user-cell {
    display: flex;
    align-items: center;

    .user-info {
      margin-left: 10px;
      overflow: hidden;

      .user-nickname {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100px;
      }
    }
  }
}
</style>
