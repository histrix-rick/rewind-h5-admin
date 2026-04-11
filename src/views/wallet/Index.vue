<template>
  <div class="wallet-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>钱包管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-statistic title="总钱包数" :value="walletStats.totalCount || 0" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总余额" :value="walletStats.totalBalance || 0" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总收入" :value="walletStats.totalEarned || 0" value-style="color: #409eff" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总支出" :value="walletStats.totalSpent || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="钱包列表" name="list">
          <WalletList @view-transactions="handleViewTransactions" />
        </el-tab-pane>
        <el-tab-pane label="交易记录" name="transactions">
          <TransactionList :userId="currentUserId" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import WalletList from './WalletList.vue'
import TransactionList from './TransactionList.vue'
import { getWalletStats } from '@/api/wallet'

const activeTab = ref('list')
const currentUserId = ref(null)
const walletStats = ref({})

function handleViewTransactions(userId) {
  currentUserId.value = userId
  activeTab.value = 'transactions'
}

async function loadStats() {
  try {
    const res = await getWalletStats()
    if (res.data) {
      walletStats.value = res.data
    }
  } catch (e) {
    console.error(e)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped lang="scss">
.wallet-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }
}
</style>
