<template>
  <div class="finance-config">
    <el-form ref="formRef" :model="form" label-width="160px" style="max-width: 600px">
      <el-divider content-position="left">汇率配置</el-divider>
      <el-form-item label="梦想币汇率">
        <el-input-number v-model="form.exchangeRate" :min="1" :max="10000" placeholder="请输入汇率" />
        <span style="margin-left: 10px; color: #909399">梦想币 / 1元人民币</span>
      </el-form-item>
      <el-divider content-position="left">提现配置</el-divider>
      <el-form-item label="启用提现">
        <el-switch v-model="form.withdrawalEnabled" />
      </el-form-item>
      <el-form-item label="提现最小金额">
        <el-input-number v-model="form.withdrawalMinAmount" :min="1" :max="1000000" placeholder="请输入提现最小金额" />
        <span style="margin-left: 10px; color: #909399">梦想币</span>
      </el-form-item>
      <el-divider content-position="left">分成配置</el-divider>
      <el-form-item label="打赏分成比例">
        <el-input-number v-model="form.rewardShareRatio" :min="0" :max="1" :step="0.01" :precision="2" placeholder="请输入分成比例" />
        <span style="margin-left: 10px; color: #909399">（作者获得的比例）</span>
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
  exchangeRate: 100,
  withdrawalEnabled: true,
  withdrawalMinAmount: 1000,
  rewardShareRatio: 0.7
})

async function loadData() {
  try {
    const res = await getConfigsByCategory('FINANCE')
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
    case 'finance.exchange.rate':
      form.exchangeRate = parseInt(value)
      break
    case 'finance.withdrawal.enabled':
      form.withdrawalEnabled = value === 'true'
      break
    case 'finance.withdrawal.min.amount':
      form.withdrawalMinAmount = parseInt(value)
      break
    case 'finance.reward.share.ratio':
      form.rewardShareRatio = parseFloat(value)
      break
  }
}

async function handleSave() {
  loading.value = true
  try {
    const configs = {
      'finance.exchange.rate': String(form.exchangeRate),
      'finance.withdrawal.enabled': String(form.withdrawalEnabled),
      'finance.withdrawal.min.amount': String(form.withdrawalMinAmount),
      'finance.reward.share.ratio': String(form.rewardShareRatio)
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
.finance-config {
  padding: 0 20px;
}
</style>
