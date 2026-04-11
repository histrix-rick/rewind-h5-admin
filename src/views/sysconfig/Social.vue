<template>
  <div class="social-config">
    <el-form ref="formRef" :model="form" label-width="160px" style="max-width: 600px">
      <el-divider content-position="left">关注配置</el-divider>
      <el-form-item label="关注上限">
        <el-input-number v-model="form.followMax" :min="1" :max="10000" placeholder="请输入关注上限" />
        <span style="margin-left: 10px; color: #909399">人</span>
      </el-form-item>
      <el-divider content-position="left">点赞配置</el-divider>
      <el-form-item label="每日点赞上限">
        <el-input-number v-model="form.likeDailyMax" :min="1" :max="10000" placeholder="请输入每日点赞上限" />
        <span style="margin-left: 10px; color: #909399">次</span>
      </el-form-item>
      <el-divider content-position="left">打赏配置</el-divider>
      <el-form-item label="打赏最小金额">
        <el-input-number v-model="form.rewardMinAmount" :min="1" :max="1000000" placeholder="请输入打赏最小金额" />
        <span style="margin-left: 10px; color: #909399">梦想币</span>
      </el-form-item>
      <el-form-item label="打赏最大金额">
        <el-input-number v-model="form.rewardMaxAmount" :min="1" :max="1000000" placeholder="请输入打赏最大金额" />
        <span style="margin-left: 10px; color: #909399">梦想币</span>
      </el-form-item>
      <el-divider content-position="left">评论配置</el-divider>
      <el-form-item label="评论最大长度">
        <el-input-number v-model="form.commentMaxLength" :min="10" :max="10000" placeholder="请输入评论最大长度" />
        <span style="margin-left: 10px; color: #909399">字符</span>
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
  followMax: 1000,
  likeDailyMax: 100,
  rewardMinAmount: 1,
  rewardMaxAmount: 10000,
  commentMaxLength: 1000
})

async function loadData() {
  try {
    const res = await getConfigsByCategory('SOCIAL')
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
    case 'social.follow.max':
      form.followMax = parseInt(value)
      break
    case 'social.like.daily.max':
      form.likeDailyMax = parseInt(value)
      break
    case 'social.reward.min.amount':
      form.rewardMinAmount = parseInt(value)
      break
    case 'social.reward.max.amount':
      form.rewardMaxAmount = parseInt(value)
      break
    case 'social.comment.max.length':
      form.commentMaxLength = parseInt(value)
      break
  }
}

async function handleSave() {
  loading.value = true
  try {
    const configs = {
      'social.follow.max': String(form.followMax),
      'social.like.daily.max': String(form.likeDailyMax),
      'social.reward.min.amount': String(form.rewardMinAmount),
      'social.reward.max.amount': String(form.rewardMaxAmount),
      'social.comment.max.length': String(form.commentMaxLength)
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
.social-config {
  padding: 0 20px;
}
</style>
