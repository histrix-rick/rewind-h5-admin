<template>
  <div class="push-config">
    <el-form ref="formRef" :model="form" label-width="160px" style="max-width: 600px">
      <el-divider content-position="left">推送开关</el-divider>
      <el-form-item label="启用推送">
        <el-switch v-model="form.pushEnabled" />
      </el-form-item>
      <el-divider content-position="left">推送时间</el-divider>
      <el-form-item label="推送开始时间">
        <el-time-picker
          v-model="form.pushTimeStart"
          format="HH:mm"
          value-format="HH:mm"
          placeholder="请选择开始时间"
        />
      </el-form-item>
      <el-form-item label="推送结束时间">
        <el-time-picker
          v-model="form.pushTimeEnd"
          format="HH:mm"
          value-format="HH:mm"
          placeholder="请选择结束时间"
        />
      </el-form-item>
      <el-divider content-position="left">推送频率</el-divider>
      <el-form-item label="每日推送次数限制">
        <el-input-number v-model="form.pushDailyLimit" :min="1" :max="100" placeholder="请输入每日推送次数限制" />
        <span style="margin-left: 10px; color: #909399">次</span>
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
  pushEnabled: true,
  pushTimeStart: '08:00',
  pushTimeEnd: '22:00',
  pushDailyLimit: 5
})

async function loadData() {
  try {
    const res = await getConfigsByCategory('PUSH')
    if (res.data) {
      res.data.forEach(config => {
        setFormValue(config.configKey, config.configValue)
      })
    }
  } catch (e) {
    ElMessage.error('加载配置失败')
  }
}

function setFormValue(key, value) {
  switch (key) {
    case 'push.enabled':
      form.pushEnabled = value === 'true'
      break
    case 'push.time.start':
      form.pushTimeStart = value
      break
    case 'push.time.end':
      form.pushTimeEnd = value
      break
    case 'push.daily.limit':
      form.pushDailyLimit = parseInt(value)
      break
  }
}

async function handleSave() {
  loading.value = true
  try {
    const configs = {
      'push.enabled': String(form.pushEnabled),
      'push.time.start': form.pushTimeStart,
      'push.time.end': form.pushTimeEnd,
      'push.daily.limit': String(form.pushDailyLimit)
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
.push-config {
  padding: 0 20px;
}
</style>
