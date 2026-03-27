<template>
  <div class="user-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryForm.keyword" placeholder="用户名/手机号/邮箱" clearable />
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
        <el-table-column prop="id" label="ID" width="200" show-overflow-tooltip />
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
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleWallet(row)">
              <el-icon><Wallet /></el-icon>
              钱包
            </el-button>
            <el-dropdown v-if="row.status !== 3" @command="(cmd) => handleUpdateStatus(row, cmd)">
              <el-button type="warning" link size="small">
                <el-icon><Setting /></el-icon>
                操作
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="2">禁言</el-dropdown-item>
                  <el-dropdown-item command="3">封号</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="success" link size="small" v-else @click="handleUpdateStatus(row, 1)">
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

    <!-- 钱包管理对话框 -->
    <el-dialog v-model="walletDialogVisible" title="钱包管理" width="700px">
      <div v-if="currentUser" class="wallet-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户">{{ currentUser.username }}</el-descriptions-item>
          <el-descriptions-item label="当前余额">
            <span style="color: #f56c6c; font-weight: bold; font-size: 18px;">
              {{ wallet?.balance || 0 }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="累计收入">{{ wallet?.totalEarned || 0 }}</el-descriptions-item>
          <el-descriptions-item label="累计支出">{{ wallet?.totalSpent || 0 }}</el-descriptions-item>
        </el-descriptions>

        <el-divider>梦想币操作</el-divider>
        <el-form :inline="true" :model="coinForm" class="coin-form">
          <el-form-item label="操作类型">
            <el-select v-model="coinForm.type" placeholder="请选择">
              <el-option label="发放" value="grant" />
              <el-option label="扣除" value="deduct" />
            </el-select>
          </el-form-item>
          <el-form-item label="金额">
            <el-input-number v-model="coinForm.amount" :min="1" :precision="2" />
          </el-form-item>
          <el-form-item label="说明">
            <el-input v-model="coinForm.description" placeholder="操作说明" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleCoinOperation" :loading="coinLoading">
              确认
            </el-button>
          </el-form-item>
        </el-form>

        <el-divider>交易记录</el-divider>
        <el-table :data="transactionList" style="width: 100%" border max-height="300">
          <el-table-column prop="transactionNo" label="交易号" width="180" show-overflow-tooltip />
          <el-table-column prop="transactionType" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTxTypeColor(row.transactionType)">
                {{ getTxTypeLabel(row.transactionType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="100">
            <template #default="{ row }">
              <span :style="{ color: isIncome(row.transactionType) ? '#67c23a' : '#f56c6c' }">
                {{ isIncome(row.transactionType) ? '+' : '-' }}{{ row.amount }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="balanceAfter" label="余额后" width="100" />
          <el-table-column prop="description" label="说明" show-overflow-tooltip />
          <el-table-column prop="createdAt" label="时间" width="170" />
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Wallet, Setting } from '@element-plus/icons-vue'
import { getUserList, updateUserStatus } from '@/api/user'
import { getUserWallet, getUserTransactions, grantCoins, deductCoins } from '@/api/wallet'

const loading = ref(false)
const walletDialogVisible = ref(false)
const coinLoading = ref(false)
const currentUser = ref(null)
const wallet = ref(null)
const transactionList = ref([])

const queryForm = ref({
  keyword: '',
  page: 1,
  size: 10
})

const coinForm = ref({
  type: 'grant',
  amount: 10,
  description: ''
})

const total = ref(0)
const userList = ref([])

function getGenderLabel(gender) {
  const map = { 0: '保密', 1: '男', 2: '女' }
  return map[gender] || '未知'
}

function getStatusLabel(status) {
  const map = { 0: '保密', 1: '正常', 2: '禁言', 3: '封号' }
  return map[status] || '未知'
}

function getStatusType(status) {
  const map = { 0: 'info', 1: 'success', 2: 'warning', 3: 'danger' }
  return map[status] || 'info'
}

function getTxTypeLabel(type) {
  const map = {
    'REWARD': '奖励', 'SHARE': '分享收益', 'CONSUME': '消费',
    'TRANSFER_IN': '转入', 'TRANSFER_OUT': '转出',
    'ADMIN_GRANT': '管理员发放', 'ADMIN_DEDUCT': '管理员扣除'
  }
  return map[type] || type || '未知'
}

function getTxTypeColor(type) {
  const map = {
    'REWARD': 'success', 'SHARE': 'success', 'CONSUME': 'danger',
    'TRANSFER_IN': 'primary', 'TRANSFER_OUT': 'warning',
    'ADMIN_GRANT': 'success', 'ADMIN_DEDUCT': 'danger'
  }
  return map[type] || 'info'
}

function isIncome(type) {
  return ['REWARD', 'SHARE', 'TRANSFER_IN', 'ADMIN_GRANT'].includes(type)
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
  queryForm.value.keyword = ''
  queryForm.value.page = 1
  handleSearch()
}

async function handleUpdateStatus(row, status) {
  try {
    await updateUserStatus(row.id, status)
    ElMessage.success('操作成功')
    handleSearch()
  } catch (e) {
    console.error(e)
  }
}

async function handleWallet(row) {
  currentUser.value = row
  walletDialogVisible.value = true
  await loadWalletData(row.id)
}

async function loadWalletData(userId) {
  try {
    const [walletRes, txRes] = await Promise.all([
      getUserWallet(userId),
      getUserTransactions(userId, { page: 0, size: 20 })
    ])
    if (walletRes.data) {
      wallet.value = walletRes.data
    }
    if (txRes.data) {
      transactionList.value = txRes.data.content || []
    }
  } catch (e) {
    console.error(e)
  }
}

async function handleCoinOperation() {
  if (!coinForm.value.amount) {
    ElMessage.warning('请填写金额')
    return
  }

  coinLoading.value = true
  try {
    if (coinForm.value.type === 'grant') {
      await grantCoins(currentUser.value.id, coinForm.value)
    } else {
      await deductCoins(currentUser.value.id, coinForm.value)
    }
    ElMessage.success('操作成功')
    await loadWalletData(currentUser.value.id)
    coinForm.value.amount = 10
    coinForm.value.description = ''
  } catch (e) {
    console.error(e)
  } finally {
    coinLoading.value = false
  }
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
.user-page {
  .card-header {
    font-weight: bold;
  }

  .search-form {
    margin-bottom: 20px;
  }

  .wallet-info {
    .coin-form {
      margin-bottom: 20px;
    }
  }
}
</style>
