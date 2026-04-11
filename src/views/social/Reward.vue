<template>
  <div class="reward-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>打赏记录管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-statistic title="总打赏数" :value="rewardStats.totalCount || 0" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="总打赏金额" :value="rewardStats.totalAmount || 0" value-style="color: #f56c6c" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="梦境ID">
          <el-input v-model="queryForm.dreamId" placeholder="梦境UUID" clearable style="width: 300px;" />
        </el-form-item>
        <el-form-item label="打赏者ID">
          <el-input v-model="queryForm.senderId" placeholder="打赏者UUID" clearable style="width: 300px;" />
        </el-form-item>
        <el-form-item label="接收者ID">
          <el-input v-model="queryForm.receiverId" placeholder="接收者UUID" clearable style="width: 300px;" />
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

      <el-table :data="rewardList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column prop="dreamTitle" label="梦境标题" min-width="150" show-overflow-tooltip />
        <el-table-column label="打赏者" width="180">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" :src="row.senderAvatar" />
              <div class="user-info">
                <div class="user-nickname">{{ row.senderNickname || '-' }}</div>
                <div class="user-id" style="font-size: 12px; color: #999;">{{ row.senderId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="接收者" width="180">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" :src="row.receiverAvatar" />
              <div class="user-info">
                <div class="user-nickname">{{ row.receiverNickname || '-' }}</div>
                <div class="user-id" style="font-size: 12px; color: #999;">{{ row.receiverId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100" sortable>
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: bold;">{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="留言" min-width="150" show-overflow-tooltip />
        <el-table-column label="打赏时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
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

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="打赏详情" width="600px">
      <el-descriptions v-if="currentReward" :column="1" border>
        <el-descriptions-item label="打赏ID">{{ currentReward.id }}</el-descriptions-item>
        <el-descriptions-item label="梦境标题">{{ currentReward.dreamTitle || '-' }}</el-descriptions-item>
        <el-descriptions-item label="梦境ID">{{ currentReward.dreamId }}</el-descriptions-item>
        <el-descriptions-item label="打赏者">
          <div class="user-cell">
            <el-avatar :size="24" :src="currentReward.senderAvatar" />
            <span style="margin-left: 8px">{{ currentReward.senderNickname || '-' }}</span>
            <span style="margin-left: 8px; color: #999; font-size: 12px;">{{ currentReward.senderId }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="接收者">
          <div class="user-cell">
            <el-avatar :size="24" :src="currentReward.receiverAvatar" />
            <span style="margin-left: 8px">{{ currentReward.receiverNickname || '-' }}</span>
            <span style="margin-left: 8px; color: #999; font-size: 12px;">{{ currentReward.receiverId }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="打赏金额">
          <span style="color: #f56c6c; font-weight: bold; font-size: 18px;">{{ currentReward.amount }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="留言">{{ currentReward.message || '-' }}</el-descriptions-item>
        <el-descriptions-item label="打赏时间">{{ formatDateTime(currentReward.createdAt) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, View } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getRewardList, getRewardDetail, getRewardStats } from '@/api/social'

const loading = ref(false)
const viewDialogVisible = ref(false)
const currentReward = ref(null)
const rewardStats = ref({})

const queryForm = ref({
  dreamId: '',
  senderId: '',
  receiverId: '',
  page: 1,
  size: 20
})

const total = ref(0)
const rewardList = ref([])

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    if (!params.dreamId) delete params.dreamId
    if (!params.senderId) delete params.senderId
    if (!params.receiverId) delete params.receiverId
    const res = await getRewardList(params)
    if (res.data) {
      rewardList.value = res.data.content || []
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
    dreamId: '',
    senderId: '',
    receiverId: '',
    page: 1,
    size: 20
  }
  handleSearch()
}

async function handleView(row) {
  try {
    const res = await getRewardDetail(row.id)
    if (res.data) {
      currentReward.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentReward.value = row
    viewDialogVisible.value = true
  }
}

async function loadStats() {
  try {
    const res = await getRewardStats()
    if (res.data) {
      rewardStats.value = res.data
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
.reward-page {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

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
