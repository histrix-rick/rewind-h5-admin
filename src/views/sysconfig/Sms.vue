<template>
  <div class="sms-config">
    <el-card class="config-card">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="运营商配置" name="provider">
          <template #label>
            <span class="tab-label">
              <el-icon><Setting /></el-icon>
              运营商配置
            </span>
          </template>
          <div class="tab-content">
            <div class="action-bar">
              <el-button type="primary" size="small" @click="handleAdd">添加配置</el-button>
            </div>
            <el-table :data="providers" style="width: 100%" v-loading="loading">
              <el-table-column prop="providerCode" label="运营商" width="150">
                <template #default="{ row }">
                  <el-tag :type="getProviderTagType(row.providerCode)">
                    {{ getProviderName(row.providerCode) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="providerName" label="配置名称" width="180" />
              <el-table-column prop="signName" label="短信签名" width="150" />
              <el-table-column label="模板编码">
                <template #default="{ row }">
                  <div class="template-codes">
                    <span v-if="row.templateCodeLogin">登录: {{ row.templateCodeLogin }}</span>
                    <span v-if="row.templateCodeRegister">注册: {{ row.templateCodeRegister }}</span>
                    <span v-if="row.templateCodeVerify">认证: {{ row.templateCodeVerify }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="isDefault" label="默认" width="80" align="center">
                <template #default="{ row }">
                  <el-tag v-if="row.isDefault" type="success" size="small">是</el-tag>
                  <el-tag v-else type="info" size="small">否</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="isActive" label="状态" width="80" align="center">
                <template #default="{ row }">
                  <el-tag v-if="row.isActive" type="success" size="small">启用</el-tag>
                  <el-tag v-else type="danger" size="small">禁用</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="280" align="center">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    size="small"
                    link
                    @click="handleSetDefault(row)"
                    v-if="!row.isDefault && row.isActive"
                  >
                    设为默认
                  </el-button>
                  <el-button type="primary" size="small" link @click="handleEdit(row)">
                    编辑
                  </el-button>
                  <el-button
                    type="danger"
                    size="small"
                    link
                    @click="handleDelete(row)"
                    :disabled="row.isDefault"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        <el-tab-pane label="系统设置" name="settings">
          <template #label>
            <span class="tab-label">
              <el-icon><Tools /></el-icon>
              系统设置
            </span>
          </template>
          <div class="tab-content">
            <SmsSettings />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
        <el-form-item label="运营商" prop="providerCode">
          <el-select v-model="form.providerCode" placeholder="请选择运营商" style="width: 100%">
            <el-option
              v-for="provider in providerOptions"
              :key="provider.code"
              :label="provider.name"
              :value="provider.code"
              :disabled="isProviderDisabled(provider.code)"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="配置名称" prop="providerName">
          <el-input v-model="form.providerName" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="Access Key ID" prop="accessKeyId">
          <el-input v-model="form.accessKeyId" placeholder="请输入Access Key ID" />
        </el-form-item>
        <el-form-item label="Access Key Secret" prop="accessKeySecret">
          <el-input v-model="form.accessKeySecret" type="password" placeholder="请输入Access Key Secret" show-password />
        </el-form-item>
        <el-form-item label="短信签名" prop="signName">
          <el-input v-model="form.signName" placeholder="请输入短信签名" />
        </el-form-item>
        <el-divider content-position="left">模板配置</el-divider>
        <el-form-item label="登录验证码模板">
          <el-input v-model="form.templateCodeLogin" placeholder="请输入登录验证码模板编码" />
        </el-form-item>
        <el-form-item label="注册验证码模板">
          <el-input v-model="form.templateCodeRegister" placeholder="请输入注册验证码模板编码" />
        </el-form-item>
        <el-form-item label="实名认证模板">
          <el-input v-model="form.templateCodeVerify" placeholder="请输入实名认证验证码模板编码" />
        </el-form-item>
        <el-divider content-position="left">其他配置</el-divider>
        <el-form-item label="API端点">
          <el-input v-model="form.endpoint" placeholder="留空使用默认端点" />
        </el-form-item>
        <el-form-item label="区域">
          <el-input v-model="form.region" placeholder="留空使用默认区域" />
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="form.isDefault" />
        </el-form-item>
        <el-form-item label="启用配置">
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Setting, Tools } from '@element-plus/icons-vue'
import {
  getAllSmsProviders,
  createSmsProvider,
  updateSmsProvider,
  setDefaultSmsProvider,
  deleteSmsProvider
} from '@/api/sms'
import SmsSettings from './SmsSettings.vue'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const formRef = ref(null)
const editingId = ref(null)
const activeTab = ref('provider')

const providers = ref([])

const providerOptions = [
  { code: 'ALIYUN', name: '阿里云短信服务' },
  { code: 'TENCENT', name: '腾讯云短信服务' },
  { code: 'YUNPIAN', name: '云片网短信服务' }
]

const form = reactive({
  providerCode: '',
  providerName: '',
  accessKeyId: '',
  accessKeySecret: '',
  signName: '',
  templateCodeLogin: '',
  templateCodeRegister: '',
  templateCodeVerify: '',
  endpoint: '',
  region: '',
  isDefault: false,
  isActive: true
})

const rules = {
  providerCode: [{ required: true, message: '请选择运营商', trigger: 'change' }],
  providerName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }]
}

const dialogTitle = computed(() => {
  return editingId.value ? '编辑配置' : '添加配置'
})

function getProviderName(code) {
  const provider = providerOptions.find(p => p.code === code)
  return provider ? provider.name : code
}

function getProviderTagType(code) {
  switch (code) {
    case 'ALIYUN':
      return ''
    case 'TENCENT':
      return 'primary'
    case 'YUNPIAN':
      return 'warning'
    default:
      return 'info'
  }
}

function isProviderDisabled(code) {
  if (!editingId.value) {
    return providers.value.some(p => p.providerCode === code)
  }
  return false
}

async function loadData() {
  loading.value = true
  try {
    const res = await getAllSmsProviders()
    if (res.data) {
      providers.value = res.data
    }
  } catch (e) {
    ElMessage.error('加载配置失败')
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    providerCode: row.providerCode,
    providerName: row.providerName,
    accessKeyId: '',
    accessKeySecret: '',
    signName: row.signName || '',
    templateCodeLogin: row.templateCodeLogin || '',
    templateCodeRegister: row.templateCodeRegister || '',
    templateCodeVerify: row.templateCodeVerify || '',
    endpoint: row.endpoint || '',
    region: row.region || '',
    isDefault: row.isDefault,
    isActive: row.isActive
  })
  dialogVisible.value = true
}

async function handleSetDefault(row) {
  try {
    await ElMessageBox.confirm('确定要设为默认吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await setDefaultSmsProvider(row.id)
    ElMessage.success('设置成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('设置失败')
    }
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteSmsProvider(row.id)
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
        if (editingId.value) {
          await updateSmsProvider(editingId.value, form)
        } else {
          await createSmsProvider(form)
        }
        ElMessage.success('保存成功')
        dialogVisible.value = false
        loadData()
      } catch (e) {
        ElMessage.error('保存失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

function handleDialogClose() {
  resetForm()
}

function resetForm() {
  Object.assign(form, {
    providerCode: '',
    providerName: '',
    accessKeyId: '',
    accessKeySecret: '',
    signName: '',
    templateCodeLogin: '',
    templateCodeRegister: '',
    templateCodeVerify: '',
    endpoint: '',
    region: '',
    isDefault: false,
    isActive: true
  })
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.sms-config {
  .config-card {
    :deep(.el-tabs__content) {
      padding: 20px 0;
    }
  }

  .tab-label {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .tab-content {
    padding: 0 20px;
  }

  .action-bar {
    margin-bottom: 16px;
  }

  .template-codes {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
    color: #666;
  }
}
</style>
