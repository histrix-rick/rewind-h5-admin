<template>
  <div class="security-page">
    <el-card class="security-card">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="风控规则" name="rules">
          <RiskRules />
        </el-tab-pane>
        <el-tab-pane label="风险名单" name="list">
          <RiskList />
        </el-tab-pane>
        <el-tab-pane label="审计日志" name="audit">
          <AuditLog />
        </el-tab-pane>
        <el-tab-pane label="数据备份" name="backup">
          <Backup />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import RiskRules from './RiskRules.vue'
import RiskList from './RiskList.vue'
import AuditLog from './AuditLog.vue'
import Backup from './Backup.vue'

const activeTab = ref('rules')
</script>

<style scoped lang="scss">
.security-page {
  .security-card {
    :deep(.el-tabs__content) {
      padding: 20px 0;
    }
  }
}
</style>
