<template>
  <div class="sysconfig-page">
    <el-card class="config-card">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="基础配置" name="basic">
          <BasicConfig />
        </el-tab-pane>
        <el-tab-pane label="内容配置" name="content">
          <ContentConfig />
        </el-tab-pane>
        <el-tab-pane label="社交配置" name="social">
          <SocialConfig />
        </el-tab-pane>
        <el-tab-pane label="财务配置" name="finance">
          <FinanceConfig />
        </el-tab-pane>
        <el-tab-pane label="推送配置" name="push">
          <PushConfig />
        </el-tab-pane>
        <el-tab-pane label="短信配置" name="sms">
          <SmsConfig />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BasicConfig from './Basic.vue'
import ContentConfig from './Content.vue'
import SocialConfig from './Social.vue'
import FinanceConfig from './Finance.vue'
import PushConfig from './Push.vue'
import SmsConfig from './Sms.vue'

const activeTab = ref('basic')
</script>

<style scoped lang="scss">
.sysconfig-page {
  .config-card {
    :deep(.el-tabs__content) {
      padding: 20px 0;
    }
  }
}
</style>
