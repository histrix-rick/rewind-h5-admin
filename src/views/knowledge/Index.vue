<template>
  <div class="knowledge-page">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="标题/内容/摘要" clearable style="width: 250px" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部" clearable style="width: 150px">
            <el-option
              v-for="cat in categories"
              :key="cat.code"
              :label="cat.name"
              :value="cat.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.publishedOnly" placeholder="全部" clearable style="width: 120px">
            <el-option label="已发布" :value="true" />
            <el-option label="全部" :value="false" />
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

    <el-card class="table-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>知识库列表</span>
          <div>
            <el-button type="primary" @click="showCategoryDialog" style="margin-right: 10px;">
              <el-icon><Setting /></el-icon>
              分类管理
            </el-button>
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增文档
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="summary" label="摘要" min-width="200" show-overflow-tooltip />
        <el-table-column prop="viewCount" label="浏览量" width="100" sortable />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isPublished ? 'success' : 'info'" size="small">
              {{ row.isPublished ? '已发布' : '未发布' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creatorName" label="创建者" width="120" />
        <el-table-column label="创建时间" width="180">
          <template #default="{ row }">{{ formatDateTime(row.createdTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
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

    <!-- 编辑对话框 -->
    <el-dialog v-model="editDialogVisible" :title="editForm.id ? '编辑文档' : '新增文档'" width="700px">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="editForm.title" placeholder="请输入标题" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="editForm.category" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="cat in categories"
              :key="cat.code"
              :label="cat.name"
              :value="cat.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="摘要">
          <el-input v-model="editForm.summary" type="textarea" :rows="2" placeholder="请输入摘要" maxlength="500" show-word-limit />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="editForm.content" type="textarea" :rows="10" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="editForm.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="发布状态">
          <el-switch v-model="editForm.isPublished" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitEdit" :loading="editLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 分类管理对话框 -->
    <el-dialog v-model="categoryDialogVisible" title="知识库分类管理" width="600px">
      <el-table :data="categories" stripe style="width: 100%">
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="code" label="分类编码" />
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isEnabled ? 'success' : 'info'" size="small">
              {{ row.isEnabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEditCategory(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="handleAddCategory">
          <el-icon><Plus /></el-icon>
          新增分类
        </el-button>
      </template>
    </el-dialog>

    <!-- 分类编辑对话框 -->
    <el-dialog v-model="categoryEditDialogVisible" :title="categoryEditForm.id ? '编辑分类' : '新增分类'" width="500px">
      <el-form :model="categoryEditForm" label-width="100px">
        <el-form-item label="分类名称">
          <el-input v-model="categoryEditForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码">
          <el-input v-model="categoryEditForm.code" placeholder="请输入分类编码" :disabled="!!categoryEditForm.id" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="categoryEditForm.description" type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="categoryEditForm.sortOrder" :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="categoryEditForm.isEnabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryEditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitCategory" :loading="categoryEditLoading">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Setting } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import {
  getKnowledgeList,
  getKnowledgeById,
  createKnowledge,
  updateKnowledge,
  deleteKnowledge,
  getKnowledgeCategories,
  createKnowledgeCategory,
  updateKnowledgeCategory,
  deleteKnowledgeCategory
} from '@/api/knowledge'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const editLoading = ref(false)
const categoryEditLoading = ref(false)
const editDialogVisible = ref(false)
const categoryDialogVisible = ref(false)
const categoryEditDialogVisible = ref(false)
const editFormRef = ref(null)
const tableData = ref([])
const categories = ref([])

const searchForm = reactive({
  keyword: '',
  category: null,
  publishedOnly: false
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const editForm = reactive({
  id: null,
  title: '',
  category: '',
  summary: '',
  content: '',
  sortOrder: 0,
  isPublished: true
})

const editRules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

const categoryEditForm = reactive({
  id: null,
  name: '',
  code: '',
  description: '',
  sortOrder: 0,
  isEnabled: true
})

async function loadData() {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size
    }
    const res = await getKnowledgeList(params)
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

async function loadCategories() {
  try {
    const res = await getKnowledgeCategories()
    if (res.data) {
      categories.value = res.data
    }
  } catch (e) {
    console.error(e)
  }
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.keyword = ''
  searchForm.category = null
  searchForm.publishedOnly = false
  pagination.page = 1
  loadData()
}

function handleAdd() {
  editForm.id = null
  editForm.title = ''
  editForm.category = ''
  editForm.summary = ''
  editForm.content = ''
  editForm.sortOrder = 0
  editForm.isPublished = true
  editDialogVisible.value = true
}

async function handleEdit(row) {
  try {
    const res = await getKnowledgeById(row.id)
    if (res.data) {
      editForm.id = res.data.id
      editForm.title = res.data.title
      editForm.category = res.data.category
      editForm.summary = res.data.summary
      editForm.content = res.data.content
      editForm.sortOrder = res.data.sortOrder
      editForm.isPublished = res.data.isPublished
      editDialogVisible.value = true
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载详情失败')
  }
}

async function handleSubmitEdit() {
  if (!editFormRef.value) return
  await editFormRef.value.validate(async (valid) => {
    if (valid) {
      editLoading.value = true
      try {
        const data = {
          ...editForm,
          creatorId: userStore.userInfo?.id,
          creatorName: userStore.userInfo?.username || '管理员'
        }
        if (editForm.id) {
          await updateKnowledge(editForm.id, data)
        } else {
          await createKnowledge(data)
        }
        ElMessage.success('操作成功')
        editDialogVisible.value = false
        loadData()
      } catch (e) {
        console.error(e)
        ElMessage.error('操作失败')
      } finally {
        editLoading.value = false
      }
    }
  })
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这篇文档吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteKnowledge(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

function showCategoryDialog() {
  loadCategories()
  categoryDialogVisible.value = true
}

function handleAddCategory() {
  categoryEditForm.id = null
  categoryEditForm.name = ''
  categoryEditForm.code = ''
  categoryEditForm.description = ''
  categoryEditForm.sortOrder = 0
  categoryEditForm.isEnabled = true
  categoryEditDialogVisible.value = true
}

function handleEditCategory(row) {
  categoryEditForm.id = row.id
  categoryEditForm.name = row.name
  categoryEditForm.code = row.code
  categoryEditForm.description = row.description
  categoryEditForm.sortOrder = row.sortOrder
  categoryEditForm.isEnabled = row.isEnabled
  categoryEditDialogVisible.value = true
}

async function handleSubmitCategory() {
  if (!categoryEditForm.name || !categoryEditForm.code) {
    ElMessage.warning('请填写完整信息')
    return
  }

  categoryEditLoading.value = true
  try {
    if (categoryEditForm.id) {
      await updateKnowledgeCategory(categoryEditForm.id, categoryEditForm)
    } else {
      await createKnowledgeCategory(categoryEditForm)
    }
    ElMessage.success('操作成功')
    categoryEditDialogVisible.value = false
    loadCategories()
  } catch (e) {
    console.error(e)
    ElMessage.error('操作失败')
  } finally {
    categoryEditLoading.value = false
  }
}

async function handleDeleteCategory(row) {
  try {
    await ElMessageBox.confirm('确定要删除这个分类吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteKnowledgeCategory(row.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch (e) {
    if (e !== 'cancel') {
      console.error(e)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  loadData()
  loadCategories()
})
</script>

<style scoped lang="scss">
.knowledge-page {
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
