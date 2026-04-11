<template>
  <div class="storage-file-page">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="文件名">
          <el-input v-model="searchForm.fileName" placeholder="请输入文件名" clearable />
        </el-form-item>
        <el-form-item label="原始文件名">
          <el-input v-model="searchForm.originalName" placeholder="请输入原始文件名" clearable />
        </el-form-item>
        <el-form-item label="存储提供商">
          <el-select v-model="searchForm.storageProvider" placeholder="请选择" clearable style="width: 150px">
            <el-option label="阿里云OSS" value="ALIYUN_OSS" />
            <el-option label="腾讯云COS" value="TENCENT_COS" />
            <el-option label="七牛云" value="QINIU_KODO" />
            <el-option label="AWS S3" value="AWS_S3" />
            <el-option label="MinIO" value="MINIO" />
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
          <span>文件列表</span>
          <el-upload
            :show-file-list="false"
            :before-upload="handleBeforeUpload"
            :http-request="handleUpload"
          >
            <el-button type="primary">上传文件</el-button>
          </el-upload>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column label="预览" width="100">
          <template #default="{ row }">
            <el-image
              v-if="isImageFile(row.fileExt)"
              :src="row.fileUrl"
              fit="cover"
              style="width: 60px; height: 60px; border-radius: 4px;"
              :preview-src-list="[row.fileUrl]"
              preview-teleported
            />
            <span v-else style="font-size: 24px;">📄</span>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="ID" width="260" show-overflow-tooltip />
        <el-table-column prop="fileName" label="文件名" width="200" show-overflow-tooltip />
        <el-table-column prop="originalName" label="原始文件名" width="150" show-overflow-tooltip />
        <el-table-column prop="fileExt" label="扩展名" width="80" />
        <el-table-column prop="fileSize" label="文件大小" width="120">
          <template #default="{ row }">
            {{ formatFileSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="contentType" label="文件类型" width="150" show-overflow-tooltip />
        <el-table-column prop="storageProvider" label="存储提供商" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ row.storageProvider }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uploaderType" label="上传者类型" width="100" />
        <el-table-column label="上传时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handlePreview(row)">
              预览
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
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
        @size-change="loadData"
        @current-change="loadData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { formatDateTime } from '@/utils/format'
import { getFiles, deleteFile, uploadFile } from '@/api/storage'

const loading = ref(false)
const tableData = ref([])

const searchForm = reactive({
  fileName: '',
  originalName: '',
  storageProvider: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

async function loadData() {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size
    }
    const res = await getFiles(params)
    tableData.value = res.data?.content || []
    pagination.total = res.data?.totalElements || 0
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
  searchForm.fileName = ''
  searchForm.originalName = ''
  searchForm.storageProvider = ''
  pagination.page = 1
  loadData()
}

function handleBeforeUpload(file) {
  return true
}

async function handleUpload(options) {
  try {
    await uploadFile(options.file)
    ElMessage.success('上传成功')
    loadData()
  } catch (e) {
    ElMessage.error('上传失败')
  }
}

function handlePreview(row) {
  if (row.fileUrl) {
    window.open(row.fileUrl, '_blank')
  } else {
    ElMessage.warning('暂无预览地址')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除该文件吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteFile(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

function isImageFile(ext) {
  if (!ext) return false
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg']
  return imageExts.includes(ext.toLowerCase())
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.storage-file-page {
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
