<template>
  <div class="risk-list-page">
    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">添加黑名单</el-button>
      <el-button @click="handleClean">清理过期</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="listType" label="类型" width="120">
        <template #default="{ row }">
          <el-tag :type="getListTypeColor(row.listType)">{{ getListTypeName(row.listType) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="targetValue" label="目标值" width="200" />
      <el-table-column prop="riskLevel" label="风险等级" width="120">
        <template #default="{ row }">
          <el-tag :type="getRiskLevelType(row.riskLevel)">{{ row.riskLevel }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="reason" label="原因" show-overflow-tooltip />
      <el-table-column prop="expiresAt" label="过期时间" width="180" />
      <el-table-column prop="createdAt" label="创建时间" width="180" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleRemove(row)">移除</el-button>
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
    />

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑黑名单' : '添加黑名单'"
      width="500px"
      destroy-on-close
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="类型" prop="listType">
          <el-select v-model="formData.listType" placeholder="请选择类型" style="width: 100%">
            <el-option label="IP黑名单" value="IP" />
            <el-option label="设备黑名单" value="DEVICE" />
            <el-option label="用户黑名单" value="USER" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标值" prop="targetValue">
          <el-input v-model="formData.targetValue" :placeholder="getTargetPlaceholder()" />
        </el-form-item>
        <el-form-item label="风险等级" prop="riskLevel">
          <el-select v-model="formData.riskLevel" placeholder="请选择风险等级" style="width: 100%">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
            <el-option label="严重" value="CRITICAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="原因" prop="reason">
          <el-input
            v-model="formData.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入原因"
          />
        </el-form-item>
        <el-form-item label="过期时间" prop="expiresAt">
          <el-date-picker
            v-model="formData.expiresAt"
            type="datetime"
            placeholder="选择过期时间（不选则永久）"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getRiskList, removeFromRiskList, cleanExpiredRiskList, addToRiskList, updateRiskList } from '@/api/security'

const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const formData = ref({
  listType: '',
  targetValue: '',
  riskLevel: '',
  reason: '',
  expiresAt: null
})
const formRules = {
  listType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  targetValue: [{ required: true, message: '请输入目标值', trigger: 'blur' }],
  riskLevel: [{ required: true, message: '请选择风险等级', trigger: 'change' }]
}
const pagination = ref({
  page: 1,
  size: 20,
  total: 0
})

const getTargetPlaceholder = computed(() => {
  switch (formData.value.listType) {
    case 'IP':
      return '请输入IP地址'
    case 'DEVICE':
      return '请输入设备标识'
    case 'USER':
      return '请输入用户ID'
    default:
      return '请输入目标值'
  }
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getRiskList({
      page: pagination.value.page - 1,
      size: pagination.value.size
    })
    if (res.success) {
      tableData.value = res.data.content
      pagination.value.total = res.data.totalElements
    }
  } finally {
    loading.value = false
  }
}

const getListTypeName = (type) => {
  const map = {
    IP: 'IP黑名单',
    DEVICE: '设备黑名单',
    USER: '用户黑名单'
  }
  return map[type] || type
}

const getListTypeColor = (type) => {
  const map = {
    IP: 'danger',
    DEVICE: 'warning',
    USER: 'info'
  }
  return map[type] || ''
}

const getRiskLevelType = (level) => {
  const map = {
    LOW: 'info',
    MEDIUM: 'warning',
    HIGH: 'danger',
    CRITICAL: 'danger'
  }
  return map[level] || 'info'
}

const handleAdd = () => {
  isEdit.value = false
  formData.value = {
    listType: '',
    targetValue: '',
    riskLevel: '',
    reason: '',
    expiresAt: null
  }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  formData.value = {
    ...row
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (isEdit.value) {
          res = await updateRiskList(formData.value.id, formData.value)
        } else {
          res = await addToRiskList(formData.value)
        }
        if (res.success) {
          ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
          dialogVisible.value = false
          loadData()
        }
      } catch (error) {
        console.error(error)
      }
    }
  })
}

const handleRemove = async (row) => {
  try {
    await ElMessageBox.confirm('确定要从黑名单移除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await removeFromRiskList(row.id)
    if (res.success) {
      ElMessage.success('移除成功')
      loadData()
    }
  } catch {
    // 用户取消
  }
}

const handleClean = async () => {
  try {
    await ElMessageBox.confirm('确定要清理所有过期的风险名单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await cleanExpiredRiskList()
    if (res.success) {
      ElMessage.success(`清理了 ${res.data} 条记录`)
      loadData()
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.risk-list-page {
  .toolbar {
    margin-bottom: 16px;
  }
}
</style>
