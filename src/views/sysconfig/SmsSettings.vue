<template>
  <div class="sms-settings">
    <el-form ref="formRef" :model="form" label-width="180px">
      <el-divider content-position="left">短信服务开关</el-divider>
      <el-form-item label="启用短信服务">
        <el-switch v-model="form.smsEnabled" />
        <div class="form-tip">关闭后将使用测试验证码 123456</div>
      </el-form-item>
      <el-form-item label="默认短信运营商">
        <el-select v-model="form.smsDefaultProvider" placeholder="请选择默认运营商" style="width: 200px">
          <el-option label="阿里云短信服务" value="ALIYUN" />
          <el-option label="腾讯云短信服务" value="TENCENT" />
          <el-option label="云片网短信服务" value="YUNPIAN" />
        </el-select>
      </el-form-item>
      <el-form-item label="测试验证码">
        <el-input v-model="form.smsTestCode" placeholder="请输入测试验证码" style="width: 200px" />
      </el-form-item>
      <el-divider content-position="left">验证码配置</el-divider>
      <el-form-item label="验证码长度">
        <el-input-number v-model="form.smsCodeLength" :min="4" :max="8" style="width: 200px" />
      </el-form-item>
      <el-form-item label="验证码有效期(分钟)">
        <el-input-number v-model="form.smsCodeExpireMinutes" :min="1" :max="60" style="width: 200px" />
      </el-form-item>
      <el-form-item label="发送间隔(秒)">
        <el-input-number v-model="form.smsSendIntervalSeconds" :min="30" :max="300" style="width: 200px" />
      </el-form-item>
      <el-form-item label="每日发送上限">
        <el-input-number v-model="form.smsDailyLimit" :min="1" :max="100" style="width: 200px" />
      </el-form-item>
      <el-divider content-position="left">实名认证配置</el-divider>
      <el-form-item label="启用实名认证验证">
        <el-switch v-model="form.realnameVerifyEnabled" />
        <div class="form-tip">关闭后将跳过实名认证接口调用</div>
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
  smsEnabled: true,
  smsDefaultProvider: 'ALIYUN',
  smsTestCode: '123456',
  smsCodeLength: 6,
  smsCodeExpireMinutes: 5,
  smsSendIntervalSeconds: 60,
  smsDailyLimit: 20,
  realnameVerifyEnabled: true
})

const configMap = ref(new Map())

async function loadData() {
  try {
    const [smsRes, realnameRes] = await Promise.all([
      getConfigsByCategory('SMS'),
      getConfigsByCategory('REALNAME')
    ])

    const allConfigs = [
      ...(smsRes.data || []),
      ...(realnameRes.data || [])
    ]

    allConfigs.forEach(config => {
      configMap.value.set(config.configKey, config)
      setFormValue(config.configKey, config.configValue)
    })
  } catch (e) {
    ElMessage.error('加载配置失败')
  }
}

function setFormValue(key, value) {
  switch (key) {
    case 'sms.enabled':
      form.smsEnabled = value === 'true'
      break
    case 'sms.default.provider':
      form.smsDefaultProvider = value
      break
    case 'sms.test.code':
      form.smsTestCode = value
      break
    case 'sms.code.length':
      form.smsCodeLength = parseInt(value)
      break
    case 'sms.code.expire.minutes':
      form.smsCodeExpireMinutes = parseInt(value)
      break
    case 'sms.send.interval.seconds':
      form.smsSendIntervalSeconds = parseInt(value)
      break
    case 'sms.daily.limit':
      form.smsDailyLimit = parseInt(value)
      break
    case 'realname.verify.enabled':
      form.realnameVerifyEnabled = value === 'true'
      break
  }
}

async function handleSave() {
  loading.value = true
  try {
    const configs = {
      'sms.enabled': String(form.smsEnabled),
      'sms.default.provider': form.smsDefaultProvider,
      'sms.test.code': form.smsTestCode,
      'sms.code.length': String(form.smsCodeLength),
      'sms.code.expire.minutes': String(form.smsCodeExpireMinutes),
      'sms.send.interval.seconds': String(form.smsSendIntervalSeconds),
      'sms.daily.limit': String(form.smsDailyLimit),
      'realname.verify.enabled': String(form.realnameVerifyEnabled)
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
.sms-settings {
  padding: 0 20px;
  max-width: 800px;

  .form-tip {
    margin-left: 10px;
    font-size: 12px;
    color: #909399;
  }
}
</style>
