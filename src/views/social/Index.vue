<template>
  <div class="social-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>社交互动管理</span>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="用户关注管理" name="follow">
          <Follow />
        </el-tab-pane>
        <el-tab-pane label="打赏记录管理" name="reward">
          <Reward />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Follow from './Follow.vue'
import Reward from './Reward.vue'

const activeTab = ref('follow')
</script>

<style scoped lang="scss">
.social-page {
  .card-header {
    font-weight: bold;
  }
}
</style>
