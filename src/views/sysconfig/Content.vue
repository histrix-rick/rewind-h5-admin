<template>
  <div class="content-config">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="内容审核配置" name="review">
        <el-form ref="reviewFormRef" :model="reviewForm" label-width="160px">
          <el-form-item label="启用内容审核">
            <el-switch v-model="reviewForm.contentReviewEnabled" />
          </el-form-item>
          <el-form-item label="推荐算法版本">
            <el-input v-model="reviewForm.recommendAlgorithmVersion" placeholder="请输入推荐算法版本" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSaveReviewConfig" :loading="loading">保存配置</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="敏感词库管理" name="sensitive">
        <el-card class="search-card">
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="关键词">
              <el-input v-model="searchForm.keyword" placeholder="请输入关键词" clearable />
            </el-form-item>
            <el-form-item label="类型">
              <el-select v-model="searchForm.wordType" placeholder="全部" clearable style="width: 120px">
                <el-option label="普通" value="NORMAL" />
                <el-option label="政治" value="POLITICAL" />
                <el-option label="色情" value="PORN" />
                <el-option label="暴力" value="VIOLENCE" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
        <el-card class="table-card">
          <template #header>
            <div class="card-header">
              <span>敏感词列表</span>
              <div>
                <el-upload
                  :show-file-list="false"
                  :before-upload="handleBeforeUpload"
                  :http-request="handleBatchImport"
                  accept=".txt,.csv"
                >
                  <el-button type="success">
                    <el-icon><Upload /></el-icon>
                    批量导入
                  </el-button>
                </el-upload>
                <el-button type="primary" @click="handleAdd">新增敏感词</el-button>
              </div>
            </div>
          </template>
          <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="word" label="敏感词" width="150" />
            <el-table-column prop="wordType" label="类型" width="120">
              <template #default="{ row }">
                <el-tag>{{ getWordTypeText(row.wordType) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="120">
              <template #default="{ row }">
                <el-tag :type="getSeverityType(row.severity)">{{ getSeverityText(row.severity) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" show-overflow-tooltip />
            <el-table-column label="创建时间" width="180">
              <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
                <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
              </template>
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
            style="margin-top: 20px; justify-content: flex-end"
          />
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑敏感词' : '新增敏感词'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="敏感词" prop="word">
          <el-input v-model="form.word" placeholder="请输入敏感词" />
        </el-form-item>
        <el-form-item label="类型" prop="wordType">
          <el-select v-model="form.wordType" placeholder="请选择类型" style="width: 100%">
            <el-option label="普通" value="NORMAL" />
            <el-option label="政治" value="POLITICAL" />
            <el-option label="色情" value="PORN" />
            <el-option label="暴力" value="VIOLENCE" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重程度" prop="severity">
          <el-select v-model="form.severity" placeholder="请选择严重程度" style="width: 100%">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Upload } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getConfigsByCategory,
  batchUpdateConfigs,
  getSensitiveWords,
  createSensitiveWord,
  updateSensitiveWord,
  deleteSensitiveWord,
  batchImportSensitiveWords
} from '@/api/sysconfig'

const loading = ref(false)
const submitLoading = ref(false)
const activeTab = ref('review')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const reviewFormRef = ref(null)
const tableData = ref([])

const searchForm = reactive({
  keyword: '',
  wordType: ''
})

const reviewForm = reactive({
  contentReviewEnabled: true,
  recommendAlgorithmVersion: ''
})

const form = reactive({
  id: null,
  word: '',
  wordType: 'NORMAL',
  severity: 'MEDIUM',
  remark: ''
})

const rules = {
  word: [{ required: true, message: '请输入敏感词', trigger: 'blur' }],
  wordType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  severity: [{ required: true, message: '请选择严重程度', trigger: 'change' }]
}

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

async function loadReviewConfig() {
  try {
    const res = await getConfigsByCategory('CONTENT')
    if (res.data) {
      res.data.forEach(config => {
        if (config.configKey === 'content.review.enabled') {
          reviewForm.contentReviewEnabled = config.configValue === 'true'
        }
        if (config.configKey === 'recommend.algorithm.version') {
          reviewForm.recommendAlgorithmVersion = config.configValue
        }
      })
    }
  } catch (e) {
    ElMessage.error('加载配置失败')
  }
}

async function handleSaveReviewConfig() {
  loading.value = true
  try {
    const configs = {
      'content.review.enabled': String(reviewForm.contentReviewEnabled),
      'recommend.algorithm.version': reviewForm.recommendAlgorithmVersion
    }
    await batchUpdateConfigs(configs)
    ElMessage.success('保存成功')
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}

async function loadData() {
  loading.value = true
  try {
    const params = {
      page: pagination.page - 1,
      size: pagination.size,
      ...searchForm
    }
    const res = await getSensitiveWords(params)
    if (res.data) {
      tableData.value = res.data.content || []
      pagination.total = res.data.totalElements || 0
    }
  } catch (e) {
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
  searchForm.keyword = ''
  searchForm.wordType = ''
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

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除该敏感词吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteSensitiveWord(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function handleBeforeUpload(file) {
  const isText = file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.csv')
  if (!isText) {
    ElMessage.error('只能上传txt或csv文件!')
  }
  return isText
}

async function handleBatchImport(options) {
  submitLoading.value = true
  try {
    await batchImportSensitiveWords(options.file, 'NORMAL', 'MEDIUM')
    ElMessage.success('导入成功')
    dialogVisible.value = false
    loadData()
  } catch (e) {
    ElMessage.error('导入失败')
  } finally {
    submitLoading.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (isEdit.value) {
          await updateSensitiveWord(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createSensitiveWord(form)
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
    word: '',
    wordType: 'NORMAL',
    severity: 'MEDIUM',
    remark: ''
  })
}

function getWordTypeText(type) {
  const map = {
    'NORMAL': '普通',
    'POLITICAL': '政治',
    'PORN': '色情',
    'VIOLENCE': '暴力'
  }
  return map[type] || type
}

function getSeverityType(severity) {
  const map = {
    'LOW': 'info',
    'MEDIUM': 'warning',
    'HIGH': 'danger'
  }
  return map[severity] || ''
}

function getSeverityText(severity) {
  const map = {
    'LOW': '低',
    'MEDIUM': '中',
    'HIGH': '高'
  }
  return map[severity] || severity
}

onMounted(() => {
  loadReviewConfig()
  loadData()
})
</script>

<style scoped lang="scss">
.content-config {
  padding: 0 20px;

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
