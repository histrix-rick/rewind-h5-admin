<template>
  <div class="daydream-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>白日梦管理</span>
        </div>
      </template>

      <el-form :inline="true" :model="queryForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryForm.keyword" placeholder="标题/描述" clearable style="width: 200px;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryForm.status" placeholder="全部" clearable>
            <el-option label="活跃" :value="1" />
            <el-option label="已归档" :value="2" />
            <el-option label="已删除" :value="3" />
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

      <el-table :data="daydreamList" style="width: 100%" border v-loading="loading">
        <el-table-column prop="id" label="ID" width="200" show-overflow-tooltip />
        <el-table-column prop="userId" label="用户ID" width="200" show-overflow-tooltip />
        <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
        <el-table-column prop="coverUrl" label="封面" width="100">
          <template #default="{ row }">
            <el-image
              v-if="row.coverUrl"
              :src="row.coverUrl"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px;"
              :preview-src-list="[row.coverUrl]"
              preview-teleported
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="起始日期" width="120" />
        <el-table-column prop="currentDate" label="当前日期" width="120" />
        <el-table-column prop="isActive" label="活跃" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'">
              {{ row.isActive ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isFinished" label="已结束" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isFinished ? 'warning' : 'success'">
              {{ row.isFinished ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="viewCount" label="浏览" width="80" sortable />
        <el-table-column prop="likeCount" label="点赞" width="80" sortable />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-dropdown v-if="row.status !== 2" @command="(status) => handleUpdateStatus(row, status)">
              <el-button type="info" link size="small">
                变更状态
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="1" v-if="row.status !== 1">设为活跃</el-dropdown-item>
                  <el-dropdown-item :command="2" v-if="row.status !== 2">设为归档</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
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
    <el-dialog v-model="viewDialogVisible" title="白日梦详情" width="800px">
      <el-descriptions v-if="currentDaydream" :column="2" border>
        <el-descriptions-item label="标题" :span="2">{{ currentDaydream.title }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">
          <div style="white-space: pre-wrap; max-height: 200px; overflow-y: auto;">{{ currentDaydream.description || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="封面" :span="2">
          <el-image
            v-if="currentDaydream.coverUrl"
            :src="currentDaydream.coverUrl"
            fit="contain"
            style="max-height: 300px;"
            :preview-src-list="[currentDaydream.coverUrl]"
            preview-teleported
          />
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="起始日期">{{ currentDaydream.startDate }}</el-descriptions-item>
        <el-descriptions-item label="当前日期">{{ currentDaydream.currentDate }}</el-descriptions-item>
        <el-descriptions-item label="是否活跃">
          <el-tag :type="currentDaydream.isActive ? 'success' : 'info'">
            {{ currentDaydream.isActive ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否结束">
          <el-tag :type="currentDaydream.isFinished ? 'warning' : 'success'">
            {{ currentDaydream.isFinished ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDaydream.status)">
            {{ getStatusLabel(currentDaydream.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否公开">
          <el-tag :type="currentDaydream.isPublic ? 'success' : 'info'">
            {{ currentDaydream.isPublic ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="浏览量">{{ currentDaydream.viewCount }}</el-descriptions-item>
        <el-descriptions-item label="点赞数">{{ currentDaydream.likeCount }}</el-descriptions-item>
        <el-descriptions-item label="分享数">{{ currentDaydream.shareCount }}</el-descriptions-item>
        <el-descriptions-item label="评论数">{{ currentDaydream.commentCount }}</el-descriptions-item>
        <el-descriptions-item label="奖励金币">{{ currentDaydream.rewardAmount }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ currentDaydream.createdAt }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, View, Delete, ArrowDown } from '@element-plus/icons-vue'
import { getDaydreamList, getDaydreamDetail, updateDaydreamStatus, deleteDaydream } from '@/api/daydream'

const loading = ref(false)
const viewDialogVisible = ref(false)
const currentDaydream = ref(null)

const queryForm = ref({
  keyword: '',
  status: null,
  page: 1,
  size: 10
})

const total = ref(0)
const daydreamList = ref([])

function getStatusLabel(status) {
  const map = { 1: '活跃', 2: '已归档', 3: '已删除' }
  return map[status] || '未知'
}

function getStatusType(status) {
  const map = { 1: 'success', 2: 'primary', 3: 'danger' }
  return map[status] || 'info'
}

async function handleSearch() {
  loading.value = true
  try {
    const params = {
      ...queryForm.value,
      page: queryForm.value.page - 1
    }
    const res = await getDaydreamList(params)
    if (res.data) {
      daydreamList.value = res.data.content || []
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
    keyword: '',
    status: null,
    page: 1,
    size: 10
  }
  handleSearch()
}

async function handleView(row) {
  try {
    const res = await getDaydreamDetail(row.id)
    if (res.data) {
      currentDaydream.value = res.data
      viewDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    currentDaydream.value = row
    viewDialogVisible.value = true
  }
}

async function handleUpdateStatus(row, status) {
  try {
    await ElMessageBox.confirm(`确定要将状态变更为"${getStatusLabel(status)}"吗？`, '提示', {
      type: 'warning'
    })
    await updateDaydreamStatus(row.id, status)
    ElMessage.success('状态更新成功')
    handleSearch()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('状态更新失败')
    }
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这个白日梦吗？', '提示', {
      type: 'warning'
    })
    await deleteDaydream(row.id)
    ElMessage.success('删除成功')
    handleSearch()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  handleSearch()
})
</script>

<style scoped lang="scss">
.daydream-page {
  .card-header {
    font-weight: bold;
  }

  .search-form {
    margin-bottom: 20px;
  }
}
</style>
