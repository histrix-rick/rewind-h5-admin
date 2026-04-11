<template>
  <div class="follow-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户关注管理</span>
          <el-button type="primary" link @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新统计
          </el-button>
        </div>
      </template>

      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-statistic title="总关注数" :value="followStats.totalCount || 0" />
        </el-col>
      </el-row>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关注者ID">
          <el-input v-model="queryForm.followerId" placeholder="关注者UUID" clearable style="width: 300px;" />
        </el-form-item>
        <el-form-item label="被关注者ID">
          <el-input v-model="queryForm.followingId" placeholder="被关注者UUID" clearable style="width: 300px;" />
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

      <el-table :data="followList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" show-overflow-tooltip />
        <el-table-column label="关注者" width="180">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" :src="row.followerAvatar" />
              <div class="user-info">
                <div class="user-nickname">{{ row.followerNickname || '-' }}</div>
                <div class="user-id" style="font-size: 12px; color: #999;">{{ row.followerId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="被关注者" width="180">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" :src="row.followingAvatar" />
              <div class="user-info">
                <div class="user-nickname">{{ row.followingNickname || '-' }}</div>
                <div class="user-id" style="font-size: 12px; color: #999;">{{ row.followingId }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="关注时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              解除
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
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Delete } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { getFollowList, deleteFollow, getFollowStats } from '@/api/social'

const loading = ref(false)
const followStats = ref({})

const queryForm = ref({
  followerId: '',
  followingId: '',
  page: 1,
  size: 20
})

const total = ref(0)
const followList = ref([])

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    if (!params.followerId) delete params.followerId
    if (!params.followingId) delete params.followingId
    const res = await getFollowList(params)
    if (res.data) {
      followList.value = res.data.content || []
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
    followerId: '',
    followingId: '',
    page: 1,
    size: 20
  }
  handleSearch()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要解除这个关注关系吗？', '提示', {
      type: 'warning'
    })
    await deleteFollow(row.id)
    ElMessage.success('解除关注成功')
    handleSearch()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('操作失败')
    }
  }
}

async function loadStats() {
  try {
    const res = await getFollowStats()
    if (res.data) {
      followStats.value = res.data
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
.follow-page {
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
