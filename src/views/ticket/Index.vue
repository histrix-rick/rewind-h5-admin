<template>
  <div class="ticket-page">
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="工单管理" name="ticket">
          <TicketList />
        </el-tab-pane>
        <el-tab-pane label="反馈管理" name="feedback">
          <FeedbackList />
        </el-tab-pane>
        <el-tab-pane label="知识库" name="knowledge">
          <KnowledgeList />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TicketList from './TicketList.vue'
import FeedbackList from '../feedback/FeedbackList.vue'
import KnowledgeList from '../knowledge/KnowledgeList.vue'

const activeTab = ref('ticket')
</script>

<style scoped lang="scss">
.ticket-page {
  // 样式
}
</style>
