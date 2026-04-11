<template>
  <div class="financial-report-page">
    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>财务报表</span>
          <el-button type="primary" link @click="loadData">
            <el-icon><Refresh /></el-icon>
            刷新数据
          </el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="总流水" :value="report.overallStats?.totalTransactionAmount || 0" :precision="2" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总收入" :value="report.overallStats?.totalIncome || 0" :precision="2" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总支出" :value="report.overallStats?.totalExpense || 0" :precision="2" value-style="color: #f56c6c" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总交易笔数" :value="report.overallStats?.totalTransactionCount || 0" />
        </el-col>
      </el-row>

      <el-divider />

      <el-row :gutter="20">
        <el-col :span="8">
          <el-statistic title="今日收入" :value="report.overallStats?.todayIncome || 0" :precision="2" value-style="color: #67c23a" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="今日支出" :value="report.overallStats?.todayExpense || 0" :precision="2" value-style="color: #f56c6c" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="今日交易笔数" :value="report.overallStats?.todayTransactionCount || 0" />
        </el-col>
      </el-row>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>收入趋势 (最近7天)</span>
          </template>
          <div class="chart-container">
            <div class="chart-title">梦想币</div>
            <div class="chart-bars">
              <div
                v-for="(amount, index) in report.incomeTrend?.amounts || []"
                :key="index"
                class="chart-bar-item"
              >
                <div class="chart-bar-wrapper">
                  <div
                    class="chart-bar income"
                    :style="{ height: getBarHeight(amount, maxIncomeValue) + '%' }"
                  ></div>
                </div>
                <div class="chart-label">{{ report.incomeTrend?.dates?.[index] || '' }}</div>
                <div class="chart-value">{{ amount }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <span>支出趋势 (最近7天)</span>
          </template>
          <div class="chart-container">
            <div class="chart-title">梦想币</div>
            <div class="chart-bars">
              <div
                v-for="(amount, index) in report.expenseTrend?.amounts || []"
                :key="index"
                class="chart-bar-item"
              >
                <div class="chart-bar-wrapper">
                  <div
                    class="chart-bar expense"
                    :style="{ height: getBarHeight(amount, maxExpenseValue) + '%' }"
                  ></div>
                </div>
                <div class="chart-label">{{ report.expenseTrend?.dates?.[index] || '' }}</div>
                <div class="chart-value">{{ amount }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px;">
      <template #header>
        <span>交易类型统计</span>
      </template>

      <el-table :data="report.typeStats || []" stripe style="width: 100%">
        <el-table-column prop="transactionType" label="交易类型" width="150" />
        <el-table-column prop="typeName" label="类型名称" width="150" />
        <el-table-column prop="amount" label="金额" width="150">
          <template #default="{ row }">
            <span :style="{ color: getAmountColor(row.transactionType) }">
              {{ row.amount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="count" label="笔数" width="100" />
        <el-table-column label="占比" width="200">
          <template #default="{ row }">
            <el-progress
              :percentage="row.percentage?.toFixed(2) || 0"
              :color="getProgressColor(row.transactionType)"
              :stroke-width="10"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { getFinancialReport } from '@/api/finance'

const loading = ref(false)
const report = ref({})

const maxIncomeValue = computed(() => {
  const amounts = report.value.incomeTrend?.amounts || []
  if (amounts.length === 0) return 100
  const max = Math.max(...amounts.map(a => a ? parseFloat(a) : 0))
  return max > 0 ? max : 100
})

const maxExpenseValue = computed(() => {
  const amounts = report.value.expenseTrend?.amounts || []
  if (amounts.length === 0) return 100
  const max = Math.max(...amounts.map(a => a ? parseFloat(a) : 0))
  return max > 0 ? max : 100
})

function getBarHeight(amount, maxValue) {
  if (!amount || maxValue <= 0) return 5
  const value = parseFloat(amount)
  return Math.max((value / maxValue) * 100, 5)
}

function getAmountColor(type) {
  const incomeTypes = ['REWARD', 'SHARE', 'TRANSFER_IN', 'ADMIN_GRANT', 'REWARD_RECEIVE']
  return incomeTypes.includes(type) ? '#67c23a' : '#f56c6c'
}

function getProgressColor(type) {
  const colors = {
    'REWARD': '#67c23a',
    'SHARE': '#409eff',
    'CONSUME': '#f56c6c',
    'TRANSFER_IN': '#e6a23c',
    'TRANSFER_OUT': '#909399',
    'ADMIN_GRANT': '#67c23a',
    'ADMIN_DEDUCT': '#f56c6c',
    'REWARD_SEND': '#f56c6c',
    'REWARD_RECEIVE': '#67c23a'
  }
  return colors[type] || '#409eff'
}

async function loadData() {
  loading.value = true
  try {
    const res = await getFinancialReport()
    if (res.data) {
      report.value = res.data
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.financial-report-page {
  .stats-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: bold;
    }
  }

  .chart-container {
    padding: 20px 0;

    .chart-title {
      text-align: center;
      margin-bottom: 20px;
      color: #909399;
      font-size: 14px;
    }

    .chart-bars {
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      height: 200px;
      padding: 0 10px;

      .chart-bar-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 1;
        max-width: 80px;

        .chart-bar-wrapper {
          height: 150px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          width: 100%;

          .chart-bar {
            width: 30px;
            border-radius: 4px 4px 0 0;
            transition: height 0.3s ease;

            &.income {
              background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
            }

            &.expense {
              background: linear-gradient(180deg, #f56c6c 0%, #f78989 100%);
            }
          }
        }

        .chart-label {
          margin-top: 8px;
          font-size: 12px;
          color: #909399;
        }

        .chart-value {
          margin-top: 4px;
          font-size: 12px;
          font-weight: bold;
          color: #303133;
        }
      }
    }
  }
}
</style>
