<template>
  <div class="reward-config-page">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="奖励类型">
          <el-input v-model="searchForm.rewardType" placeholder="请输入奖励类型" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.isActive" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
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
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>奖励配置列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增配置
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="rewardType" label="奖励类型" width="150" />
        <el-table-column prop="rewardName" label="奖励名称" width="150" />
        <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
        <el-table-column prop="rewardAmount" label="奖励金额" width="120">
          <template #default="{ row }">
            <span style="color: #67c23a; font-weight: bold;">{{ row.rewardAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="dailyLimit" label="每日限制" width="100">
          <template #default="{ row }">
            {{ row.dailyLimit || '无限制' }}
          </template>
        </el-table-column>
        <el-table-column prop="totalLimit" label="总限制" width="100">
          <template #default="{ row }">
            {{ row.totalLimit || '无限制' }}
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'">
              {{ row.isActive ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleToggle(row)">
              {{ row.isActive ? '禁用' : '启用' }}
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑奖励配置' : '新增奖励配置'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="奖励类型" prop="rewardType">
          <el-input v-model="form.rewardType" placeholder="例如: DAILY_LOGIN" />
        </el-form-item>
        <el-form-item label="奖励名称" prop="rewardName">
          <el-input v-model="form.rewardName" placeholder="例如: 每日登录奖励" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="奖励金额" prop="rewardAmount">
          <el-input-number v-model="form.rewardAmount" :min="0" :precision="2" :step="1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="每日限制">
          <el-input-number v-model="form.dailyLimit" :min="0" placeholder="留空表示无限制" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="总限制">
          <el-input-number v-model="form.totalLimit" :min="0" placeholder="留空表示无限制" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="最低等级">
          <el-input-number v-model="form.minLevel" :min="0" placeholder="留空表示无限制" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortOrder" :min="0" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="是否启用">
          <el-switch v-model="form.isActive" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getRewardConfigs,
  createRewardConfig,
  updateRewardConfig,
  deleteRewardConfig,
  toggleRewardConfig
} from '@/api/finance'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const tableData = ref([])

const searchForm = reactive({
  rewardType: '',
  isActive: null
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const form = reactive({
  id: null,
  rewardType: '',
  rewardName: '',
  description: '',
  rewardAmount: 0,
  dailyLimit: null,
  totalLimit: null,
  minLevel: null,
  sortOrder: 0,
  isActive: true
})

const rules = {
  rewardType: [{ required: true, message: '请输入奖励类型', trigger: 'blur' }],
  rewardName: [{ required: true, message: '请输入奖励名称', trigger: 'blur' }],
  rewardAmount: [{ required: true, message: '请输入奖励金额', trigger: 'blur' }]
}

async function loadData() {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size
    }
    const res = await getRewardConfigs(params)
    if (res.data) {
      tableData.value = res.data.content || []
      pagination.total = res.data.totalElements || 0
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.rewardType = ''
  searchForm.isActive = null
  pagination.page = 1
  loadData()
}

function handleAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row) {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

async function handleToggle(row) {
  try {
    await toggleRewardConfig(row.id)
    ElMessage.success(row.isActive ? '已禁用' : '已启用')
    loadData()
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除该配置吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteRewardConfig(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          await updateRewardConfig(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createRewardConfig(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        loadData()
      } catch (e) {
        ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

function resetForm() {
  Object.assign(form, {
    id: null,
    rewardType: '',
    rewardName: '',
    description: '',
    rewardAmount: 0,
    dailyLimit: null,
    totalLimit: null,
    minLevel: null,
    sortOrder: 0,
    isActive: true
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.reward-config-page {
  .search-card {
    margin-bottom: 20px;
  }

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
