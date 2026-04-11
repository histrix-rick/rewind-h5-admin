<template>
  <div class="storage-config-page">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="配置Key">
          <el-input v-model="searchForm.configKey" placeholder="请输入配置Key" clearable />
        </el-form-item>
        <el-form-item label="桶名称">
          <el-input v-model="searchForm.bucketName" placeholder="请输入桶名称" clearable />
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
          <span>云存储配置列表</span>
          <el-button type="primary" @click="handleAdd">新增配置</el-button>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="configKey" label="配置Key" width="150" />
        <el-table-column prop="accessEndpoint" label="访问站点" width="200" />
        <el-table-column prop="bucketName" label="桶名称" width="150" />
        <el-table-column prop="provider" label="存储提供商" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.provider }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bucketAccessType" label="权限类型" width="100" />
        <el-table-column prop="isDefault" label="是否默认" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.isDefault" type="success">是</el-tag>
            <el-tag v-else type="info">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleSetDefault(row)" v-if="!row.isDefault">
              设为默认
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑云存储配置' : '新增云存储配置'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="配置Key" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入配置Key" />
        </el-form-item>
        <el-form-item label="存储提供商" prop="provider">
          <el-select v-model="form.provider" placeholder="请选择存储提供商" style="width: 100%">
            <el-option label="阿里云OSS" value="ALIYUN_OSS" />
            <el-option label="腾讯云COS" value="TENCENT_COS" />
            <el-option label="七牛云" value="QINIU_KODO" />
            <el-option label="AWS S3" value="AWS_S3" />
            <el-option label="MinIO" value="MINIO" />
          </el-select>
        </el-form-item>
        <el-form-item label="访问站点" prop="accessEndpoint">
          <el-input v-model="form.accessEndpoint" placeholder="例如: cos.ap-guangzhou.myqcloud.com" />
        </el-form-item>
        <el-form-item label="自定义域名">
          <el-input v-model="form.customDomain" placeholder="可选，例如: static.example.com" />
        </el-form-item>
        <el-form-item label="AccessKey" prop="accessKey">
          <el-input v-model="form.accessKey" placeholder="请输入AccessKey" />
        </el-form-item>
        <el-form-item label="SecretKey" prop="secretKey">
          <el-input v-model="form.secretKey" type="password" placeholder="请输入SecretKey" show-password />
        </el-form-item>
        <el-form-item label="桶名称" prop="bucketName">
          <el-input v-model="form.bucketName" placeholder="请输入桶名称" />
        </el-form-item>
        <el-form-item label="路径前缀">
          <el-input v-model="form.pathPrefix" placeholder="可选，例如: uploads" />
        </el-form-item>
        <el-form-item label="是否HTTPS">
          <el-switch v-model="form.isHttps" />
        </el-form-item>
        <el-form-item label="桶权限类型" prop="bucketAccessType">
          <el-select v-model="form.bucketAccessType" placeholder="请选择" style="width: 100%">
            <el-option label="私有" value="PRIVATE" />
            <el-option label="公开读" value="PUBLIC_READ" />
            <el-option label="公开读写" value="PUBLIC_READ_WRITE" />
          </el-select>
        </el-form-item>
        <el-form-item label="区域">
          <el-input v-model="form.region" placeholder="例如: ap-guangzhou" />
        </el-form-item>
        <el-form-item label="是否默认">
          <el-switch v-model="form.isDefault" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { formatDateTime } from '@/utils/format'
import {
  getAllStorageConfigs,
  searchStorageConfigs,
  createStorageConfig,
  updateStorageConfig,
  deleteStorageConfig,
  setDefaultStorageConfig
} from '@/api/storage'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const tableData = ref([])

const searchForm = reactive({
  configKey: '',
  bucketName: ''
})

const form = reactive({
  id: null,
  configKey: '',
  provider: '',
  accessEndpoint: '',
  customDomain: '',
  accessKey: '',
  secretKey: '',
  bucketName: '',
  pathPrefix: '',
  isHttps: true,
  bucketAccessType: 'PRIVATE',
  region: '',
  isDefault: false,
  remark: ''
})

const rules = {
  configKey: [{ required: true, message: '请输入配置Key', trigger: 'blur' }],
  provider: [{ required: true, message: '请选择存储提供商', trigger: 'change' }],
  accessEndpoint: [{ required: true, message: '请输入访问站点', trigger: 'blur' }],
  accessKey: [{ required: true, message: '请输入AccessKey', trigger: 'blur' }],
  secretKey: [{ required: true, message: '请输入SecretKey', trigger: 'blur' }],
  bucketName: [{ required: true, message: '请输入桶名称', trigger: 'blur' }],
  bucketAccessType: [{ required: true, message: '请选择桶权限类型', trigger: 'change' }]
}

async function loadData() {
  loading.value = true
  try {
    const res = await getAllStorageConfigs()
    tableData.value = res.data || []
  } catch (e) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

async function handleSearch() {
  loading.value = true
  try {
    const res = await searchStorageConfigs(searchForm)
    tableData.value = res.data || []
  } catch (e) {
    ElMessage.error('搜索失败')
  } finally {
    loading.value = false
  }
}

function handleReset() {
  searchForm.configKey = ''
  searchForm.bucketName = ''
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

async function handleSetDefault(row) {
  try {
    await setDefaultStorageConfig(row.id)
    ElMessage.success('设置成功')
    loadData()
  } catch (e) {
    ElMessage.error('设置失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除该配置吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteStorageConfig(row.id)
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
          await updateStorageConfig(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createStorageConfig(form)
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
    configKey: '',
    provider: '',
    accessEndpoint: '',
    customDomain: '',
    accessKey: '',
    secretKey: '',
    bucketName: '',
    pathPrefix: '',
    isHttps: true,
    bucketAccessType: 'PRIVATE',
    region: '',
    isDefault: false,
    remark: ''
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.storage-config-page {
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
