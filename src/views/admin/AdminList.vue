<template>
  <div class="admin-list-page">
    <div class="toolbar">
      <el-input
        v-model="keyword"
        placeholder="搜索用户名/昵称/邮箱"
        style="width: 300px; margin-right: 16px"
        clearable
        @keyup.enter="loadData"
      />
      <el-select v-model="status" placeholder="状态" clearable style="width: 120px; margin-right: 16px">
        <el-option label="正常" value="1" />
        <el-option label="禁用" value="2" />
        <el-option label="待首次改密" value="3" />
      </el-select>
      <el-button type="primary" @click="loadData">查询</el-button>
      <el-button @click="handleCreate">新增管理员</el-button>
    </div>

    <el-table :data="tableData" v-loading="loading" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" width="120" />
      <el-table-column prop="nickname" label="昵称" width="120" />
      <el-table-column prop="email" label="邮箱" width="180" />
      <el-table-column prop="phoneNumber" label="手机号" width="130" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="最后登录" width="180">
        <template #default="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
      </el-table-column>
      <el-table-column label="创建时间" width="180">
        <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="300" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="primary" size="small" @click="handleResetPassword(row)">重置密码</el-button>
          <el-button
            link
            :type="row.status === '2' ? 'success' : 'warning'"
            size="small"
            @click="handleToggleStatus(row)"
          >
            {{ row.status === '2' ? '启用' : '禁用' }}
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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
      :title="isEdit ? '编辑管理员' : '新增管理员'"
      width="550px"
      destroy-on-close
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phoneNumber">
          <el-input v-model="formData.phoneNumber" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="正常" value="1" />
            <el-option label="禁用" value="2" />
            <el-option label="待首次改密" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色" prop="roleIds">
          <el-select v-model="formData.roleIds" multiple placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in allRoles"
              :key="role.id"
              :label="role.roleName"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="passwordDialogVisible" title="重置密码" width="400px">
      <el-form :model="passwordForm" :rules="passwordFormRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitPassword">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { formatDateTime } from '@/utils/format'
import {
  getAdminList,
  getAdminDetail,
  createAdmin,
  updateAdmin,
  updateAdminStatus,
  resetAdminPassword,
  deleteAdmin,
  getAllRoles
} from '@/api/admin'

const loading = ref(false)
const tableData = ref([])
const keyword = ref('')
const status = ref('')
const dialogVisible = ref(false)
const passwordDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const passwordFormRef = ref(null)
const allRoles = ref([])

const formData = reactive({
  username: '',
  nickname: '',
  email: '',
  phoneNumber: '',
  status: '1',
  roleIds: []
})

const passwordForm = reactive({
  newPassword: ''
})

const formRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }]
}

const passwordFormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 32, message: '密码长度必须在6-32位之间', trigger: 'blur' }
  ]
}

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const getStatusType = (status) => {
  const map = {
    '1': 'success',
    '2': 'danger',
    '3': 'warning'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    '1': '正常',
    '2': '禁用',
    '3': '待首次改密'
  }
  return map[status] || status
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getAdminList({
      keyword: keyword.value,
      status: status.value,
      page: pagination.page - 1,
      size: pagination.size
    })
    if (res.success) {
      tableData.value = res.data.content
      pagination.total = res.data.totalElements
    }
  } finally {
    loading.value = false
  }
}

const loadAllRoles = async () => {
  try {
    const res = await getAllRoles()
    if (res.success) {
      allRoles.value = res.data
    }
  } catch (error) {
    console.error(error)
  }
}

const handleCreate = () => {
  isEdit.value = false
  Object.assign(formData, {
    username: '',
    nickname: '',
    email: '',
    phoneNumber: '',
    status: '1',
    roleIds: []
  })
  dialogVisible.value = true
}

const handleEdit = async (row) => {
  isEdit.value = true
  try {
    const res = await getAdminDetail(row.id)
    if (res.success) {
      Object.assign(formData, res.data)
      dialogVisible.value = true
    }
  } catch (error) {
    console.error(error)
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (isEdit.value) {
          res = await updateAdmin(formData.id, formData)
        } else {
          res = await createAdmin({
            username: formData.username,
            email: formData.email,
            realName: formData.nickname
          })
          if (res.success && formData.roleIds.length > 0) {
            await updateAdmin(formData.id, formData)
          }
        }
        if (res.success) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          dialogVisible.value = false
          loadData()
        }
      } catch (error) {
        console.error(error)
      }
    }
  })
}

const handleToggleStatus = async (row) => {
  const newStatus = row.status === '2' ? 1 : 2
  try {
    await ElMessageBox.confirm(
      `确定要${newStatus === 1 ? '启用' : '禁用'}该管理员吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    const res = await updateAdminStatus(row.id, newStatus)
    if (res.success) {
      ElMessage.success('操作成功')
      loadData()
    }
  } catch {
    // 用户取消
  }
}

const handleResetPassword = (row) => {
  passwordForm.newPassword = ''
  passwordForm.currentAdminId = row.id
  passwordDialogVisible.value = true
}

const handleSubmitPassword = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await resetAdminPassword(passwordForm.currentAdminId, passwordForm.newPassword)
        if (res.success) {
          ElMessage.success('密码重置成功')
          passwordDialogVisible.value = false
        }
      } catch (error) {
        console.error(error)
      }
    }
  })
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该管理员吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await deleteAdmin(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadData()
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData()
  loadAllRoles()
})
</script>

<style scoped lang="scss">
.admin-list-page {
  .toolbar {
    margin-bottom: 16px;
  }
}
</style>
