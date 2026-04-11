<template>
  <div class="backup-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="备份任务" name="tasks">
        <div class="tasks-container">
          <div class="toolbar">
            <el-button type="primary" @click="handleCreateTask">创建任务</el-button>
          </div>

          <el-table :data="tasks" v-loading="tasksLoading" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="taskName" label="任务名称" width="150" />
            <el-table-column prop="taskType" label="任务类型" width="120" />
            <el-table-column prop="backupType" label="备份类型" width="120" />
            <el-table-column prop="cronExpression" label="Cron表达式" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'ACTIVE' ? 'success' : 'info'">
                  {{ row.status === 'ACTIVE' ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastExecutedAt" label="最后执行时间" width="180" />
            <el-table-column label="操作" width="250" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="handleExecute(row)">执行</el-button>
                <el-button link type="primary" size="small" @click="handleEditTask(row)">编辑</el-button>
                <el-button link type="danger" size="small" @click="handleDeleteTask(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="备份记录" name="records">
        <div class="records-container">
          <el-table :data="records" v-loading="recordsLoading" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="taskName" label="任务名称" width="150" />
            <el-table-column prop="backupType" label="备份类型" width="120" />
            <el-table-column prop="fileSize" label="文件大小" width="120">
              <template #default="{ row }">
                {{ formatFileSize(row.fileSize) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="startedAt" label="开始时间" width="180" />
            <el-table-column prop="completedAt" label="完成时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click="handleRestore(row)"
                  :disabled="row.status !== 'SUCCESS'"
                >
                  恢复
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="taskDialogVisible"
      :title="isEditTask ? '编辑任务' : '创建任务'"
      width="500px"
      destroy-on-close
    >
      <el-form :model="taskForm" :rules="taskFormRules" ref="taskFormRef" label-width="100px">
        <el-form-item label="任务名称" prop="taskName">
          <el-input v-model="taskForm.taskName" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务类型" prop="taskType">
          <el-select v-model="taskForm.taskType" placeholder="请选择任务类型" style="width: 100%">
            <el-option label="全量备份" value="FULL" />
            <el-option label="增量备份" value="INCREMENTAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="备份类型" prop="backupType">
          <el-select v-model="taskForm.backupType" placeholder="请选择备份类型" style="width: 100%">
            <el-option label="数据库" value="DATABASE" />
            <el-option label="文件" value="FILE" />
            <el-option label="全部" value="ALL" />
          </el-select>
        </el-form-item>
        <el-form-item label="Cron表达式" prop="cronExpression">
          <el-input v-model="taskForm.cronExpression" placeholder="例如: 0 0 2 * * ? (每天凌晨2点)" />
        </el-form-item>
        <el-form-item label="存储路径" prop="storagePath">
          <el-input v-model="taskForm.storagePath" placeholder="请输入存储路径" />
        </el-form-item>
        <el-form-item label="保留天数" prop="retentionDays">
          <el-input-number v-model="taskForm.retentionDays" :min="1" />
        </el-form-item>
        <el-form-item label="压缩" prop="compress">
          <el-switch v-model="taskForm.compress" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="taskForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="启用" value="ACTIVE" />
            <el-option label="禁用" value="INACTIVE" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitTask">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getBackupTasks,
  getBackupRecords,
  executeBackupTask,
  restoreBackup,
  createBackupTask,
  updateBackupTask,
  deleteBackupTask
} from '@/api/security'

const activeTab = ref('tasks')
const tasksLoading = ref(false)
const recordsLoading = ref(false)
const tasks = ref([])
const records = ref([])

const taskDialogVisible = ref(false)
const isEditTask = ref(false)
const taskFormRef = ref(null)
const taskForm = ref({
  taskName: '',
  taskType: '',
  backupType: '',
  cronExpression: '',
  storagePath: '',
  retentionDays: 30,
  compress: true,
  status: 'ACTIVE'
})
const taskFormRules = {
  taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  taskType: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  backupType: [{ required: true, message: '请选择备份类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const loadTasks = async () => {
  tasksLoading.value = true
  try {
    const res = await getBackupTasks({ page: 0, size: 50 })
    if (res.success) {
      tasks.value = res.data.content || []
    }
  } finally {
    tasksLoading.value = false
  }
}

const loadRecords = async () => {
  recordsLoading.value = true
  try {
    const res = await getBackupRecords({ page: 0, size: 50 })
    if (res.success) {
      records.value = res.data.content || []
    }
  } finally {
    recordsLoading.value = false
  }
}

const formatFileSize = (bytes) => {
  if (!bytes) return '-'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return size.toFixed(2) + ' ' + units[unitIndex]
}

const getStatusType = (status) => {
  const map = {
    PENDING: 'info',
    RUNNING: 'warning',
    SUCCESS: 'success',
    FAILED: 'danger',
    CANCELLED: 'info'
  }
  return map[status] || 'info'
}

const handleCreateTask = () => {
  isEditTask.value = false
  taskForm.value = {
    taskName: '',
    taskType: '',
    backupType: '',
    cronExpression: '',
    storagePath: '',
    retentionDays: 30,
    compress: true,
    status: 'ACTIVE'
  }
  taskDialogVisible.value = true
}

const handleEditTask = (row) => {
  isEditTask.value = true
  taskForm.value = { ...row }
  taskDialogVisible.value = true
}

const handleSubmitTask = async () => {
  if (!taskFormRef.value) return
  await taskFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        let res
        if (isEditTask.value) {
          res = await updateBackupTask(taskForm.value.id, taskForm.value)
        } else {
          res = await createBackupTask(taskForm.value)
        }
        if (res.success) {
          ElMessage.success(isEditTask.value ? '更新成功' : '创建成功')
          taskDialogVisible.value = false
          loadTasks()
        }
      } catch (error) {
        console.error(error)
      }
    }
  })
}

const handleExecute = async (row) => {
  try {
    await ElMessageBox.confirm('确定要立即执行该备份任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await executeBackupTask(row.id)
    if (res.success) {
      ElMessage.success('备份任务已开始执行')
      loadTasks()
      loadRecords()
    }
  } catch {
    // 用户取消
  }
}

const handleDeleteTask = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该备份任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const res = await deleteBackupTask(row.id)
    if (res.success) {
      ElMessage.success('删除成功')
      loadTasks()
    }
  } catch {
    // 用户取消
  }
}

const handleRestore = async (row) => {
  try {
    await ElMessageBox.confirm('确定要从该备份恢复数据吗？此操作将覆盖现有数据！', '警告', {
      confirmButtonText: '确定恢复',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    })
    const res = await restoreBackup(row.id)
    if (res.success) {
      ElMessage.success('数据恢复已开始')
      loadRecords()
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadTasks()
  loadRecords()
})
</script>

<style scoped lang="scss">
.backup-page {
  .tasks-container,
  .records-container {
    .toolbar {
      margin-bottom: 16px;
    }
  }
}
</style>
