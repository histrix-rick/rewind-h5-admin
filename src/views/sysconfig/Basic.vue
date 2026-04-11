<template>
  <div class="basic-config">
    <el-form ref="formRef" :model="form" label-width="140px">
      <el-divider content-position="left">站点信息</el-divider>
      <el-form-item label="站点名称">
        <el-input v-model="form.siteName" placeholder="请输入站点名称" />
      </el-form-item>
      <el-form-item label="站点描述">
        <el-input v-model="form.siteDescription" type="textarea" :rows="3" placeholder="请输入站点描述" />
      </el-form-item>
      <el-divider content-position="left">注册配置</el-divider>
      <el-form-item label="启用注册">
        <el-switch v-model="form.registrationEnabled" />
      </el-form-item>
      <el-form-item label="需要邀请码">
        <el-switch v-model="form.inviteCodeRequired" />
      </el-form-item>
      <el-divider content-position="left">协议内容</el-divider>
      <el-form-item label="用户协议">
        <el-input v-model="form.userAgreement" type="textarea" :rows="6" placeholder="请输入用户协议内容" />
      </el-form-item>
      <el-form-item label="隐私政策">
        <el-input v-model="form.privacyPolicy" type="textarea" :rows="6" placeholder="请输入隐私政策内容" />
      </el-form-item>
      <el-divider content-position="left">客服信息</el-divider>
      <el-form-item label="客服邮箱">
        <el-input v-model="form.customerServiceEmail" placeholder="请输入客服邮箱" />
      </el-form-item>
      <el-form-item label="客服电话">
        <el-input v-model="form.customerServicePhone" placeholder="请输入客服电话" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSave" :loading="loading">保存配置</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getConfigsByCategory, batchUpdateConfigs } from '@/api/sysconfig'

const loading = ref(false)
const formRef = ref(null)

const form = reactive({
  siteName: '',
  siteDescription: '',
  registrationEnabled: true,
  inviteCodeRequired: false,
  userAgreement: '',
  privacyPolicy: '',
  customerServiceEmail: '',
  customerServicePhone: ''
})

const configMap = ref(new Map())

async function loadData() {
  try {
    const res = await getConfigsByCategory('BASIC')
    if (res.data) {
      res.data.forEach(config => {
        configMap.value.set(config.configKey, config)
        setFormValue(config.configKey, config.configValue)
      })
    }
  } catch (e) {
    ElMessage.error('加载配置失败')
  }
}

function setFormValue(key, value) {
  switch (key) {
    case 'site.name':
      form.siteName = value
      break
    case 'site.description':
      form.siteDescription = value
      break
    case 'registration.enabled':
      form.registrationEnabled = value === 'true'
      break
    case 'invite.code.required':
      form.inviteCodeRequired = value === 'true'
      break
    case 'user.agreement':
      form.userAgreement = value
      break
    case 'privacy.policy':
      form.privacyPolicy = value
      break
    case 'customer.service.email':
      form.customerServiceEmail = value
      break
    case 'customer.service.phone':
      form.customerServicePhone = value
      break
  }
}

async function handleSave() {
  loading.value = true
  try {
    const configs = {
      'site.name': form.siteName,
      'site.description': form.siteDescription,
      'registration.enabled': String(form.registrationEnabled),
      'invite.code.required': String(form.inviteCodeRequired),
      'user.agreement': form.userAgreement,
      'privacy.policy': form.privacyPolicy,
      'customer.service.email': form.customerServiceEmail,
      'customer.service.phone': form.customerServicePhone
    }
    await batchUpdateConfigs(configs)
    ElMessage.success('保存成功')
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}

function handleReset() {
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.basic-config {
  padding: 0 20px;
  max-width: 800px;
}
</style>
