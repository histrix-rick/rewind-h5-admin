<template>
  <div class="dashboard">
    <!-- 数据概览卡片 -->
    <el-row :gutter="20">
      <el-col :span="4">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon :size="40"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.userStats?.totalUsers || 0 }}</div>
              <div class="stat-label">总用户数</div>
              <div class="stat-trend" v-if="stats.userStats?.todayNewUsers">
                <span class="trend-up">今日新增 {{ stats.userStats.todayNewUsers }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a">
              <el-icon :size="40"><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.userStats?.todayActiveUsers || 0 }}</div>
              <div class="stat-label">活跃用户数</div>
              <div class="stat-trend">
                <span class="trend-info">今日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c">
              <el-icon :size="40"><Moon /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.dreamStats?.totalDreams || 0 }}</div>
              <div class="stat-label">梦境总数</div>
              <div class="stat-trend" v-if="stats.dreamStats?.todayNewDreams">
                <span class="trend-up">今日新增 {{ stats.dreamStats.todayNewDreams }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon :size="40"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.todayStats?.newDreams || 0 }}</div>
              <div class="stat-label">今日新增梦境</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background: #909399">
              <el-icon :size="40"><ChatDotRound /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.interactionStats?.totalInteractions || 0 }}</div>
              <div class="stat-label">互动总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card class="stat-card warning-card" shadow="hover" @click="goToPendingReview">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c">
              <el-icon :size="40"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value warning-value">{{ stats.dreamStats?.pendingReviewCount || 0 }}</div>
              <div class="stat-label">待审核内容</div>
              <div class="stat-trend">
                <span class="trend-warning">点击处理</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表区域 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户增长趋势</span>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="trends.userGrowthTrend?.dates" class="trend-chart">
              <div class="chart-bars">
                <div v-for="(date, index) in trends.userGrowthTrend.dates" :key="date" class="chart-bar-item">
                  <div class="bar-label">{{ date.slice(5) }}</div>
                  <div class="bar-wrapper">
                    <div
                      class="bar"
                      :style="{ height: getBarHeight(trends.userGrowthTrend.values[index], 'userGrowth') + '%' }"
                    ></div>
                  </div>
                  <div class="bar-value">{{ trends.userGrowthTrend.values[index] }}</div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>梦境发布趋势</span>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="trends.dreamPublishTrend?.dates" class="trend-chart">
              <div class="chart-bars">
                <div v-for="(date, index) in trends.dreamPublishTrend.dates" :key="date" class="chart-bar-item">
                  <div class="bar-label">{{ date.slice(5) }}</div>
                  <div class="bar-wrapper">
                    <div
                      class="bar bar-dream"
                      :style="{ height: getBarHeight(trends.dreamPublishTrend.values[index], 'dreamPublish') + '%' }"
                    ></div>
                  </div>
                  <div class="bar-value">{{ trends.dreamPublishTrend.values[index] }}</div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 互动活跃趋势 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>互动活跃趋势</span>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="trends.interactionTrend?.dates" class="trend-chart">
              <div class="chart-legend">
                <div class="legend-item">
                  <span class="legend-color legend-like"></span>
                  <span>点赞</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-comment"></span>
                  <span>评论</span>
                </div>
                <div class="legend-item">
                  <span class="legend-color legend-reward"></span>
                  <span>打赏</span>
                </div>
              </div>
              <div class="chart-bars-horizontal">
                <div v-for="(date, index) in trends.interactionTrend.dates" :key="date" class="chart-row-item">
                  <div class="row-label">{{ date.slice(5) }}</div>
                  <div class="row-bars">
                    <div
                      class="row-bar row-bar-like"
                      :style="{ width: getBarWidth(trends.interactionTrend.likes[index], 'interaction') + '%' }"
                    >
                      <span class="row-bar-value">{{ trends.interactionTrend.likes[index] }}</span>
                    </div>
                    <div
                      class="row-bar row-bar-comment"
                      :style="{ width: getBarWidth(trends.interactionTrend.comments[index], 'interaction') + '%' }"
                    >
                      <span class="row-bar-value">{{ trends.interactionTrend.comments[index] }}</span>
                    </div>
                    <div
                      class="row-bar row-bar-reward"
                      :style="{ width: getBarWidth(trends.interactionTrend.rewards[index], 'interaction') + '%' }"
                    >
                      <span class="row-bar-value">{{ trends.interactionTrend.rewards[index] }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>热门内容排行 TOP10</span>
            </div>
          </template>
          <div class="hot-content-list">
            <div v-if="trends.hotContentList?.length" class="content-list">
              <div v-for="(item, index) in trends.hotContentList" :key="item.dreamId" class="content-item">
                <div class="rank-number" :class="'rank-' + (index + 1)">{{ index + 1 }}</div>
                <el-image
                  v-if="item.coverUrl"
                  :src="item.coverUrl"
                  fit="cover"
                  class="content-cover"
                />
                <div class="content-info">
                  <div class="content-title">{{ item.title }}</div>
                  <div class="content-stats">
                    <span><el-icon><View /></el-icon> {{ item.viewCount || 0 }}</span>
                    <span><el-icon><Star /></el-icon> {{ item.likeCount || 0 }}</span>
                    <span><el-icon><ChatDotRound /></el-icon> {{ item.commentCount || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计详情区域 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>用户统计</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="今日新增">{{ stats.userStats?.todayNewUsers || 0 }}</el-descriptions-item>
            <el-descriptions-item label="正常用户">
              {{ (stats.userStats?.totalUsers || 0) - (stats.userStats?.bannedUsers || 0) }}
            </el-descriptions-item>
            <el-descriptions-item label="封禁用户">
              <span style="color: #f56c6c">{{ stats.userStats?.bannedUsers || 0 }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>梦境统计</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="今日新增">{{ stats.dreamStats?.todayNewDreams || 0 }}</el-descriptions-item>
            <el-descriptions-item label="公开梦境">
              <span style="color: #67c23a">{{ stats.dreamStats?.publicDreams || 0 }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="总点赞数">{{ stats.interactionStats?.totalLikes || 0 }}</el-descriptions-item>
            <el-descriptions-item label="总评论数">{{ stats.interactionStats?.totalComments || 0 }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>快捷入口</span>
            </div>
          </template>
          <div class="quick-actions">
            <div class="quick-action-item" @click="goToUser">
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </div>
            <div class="quick-action-item" @click="goToDream">
              <el-icon><Moon /></el-icon>
              <span>梦境管理</span>
            </div>
            <div class="quick-action-item" @click="goToPendingReview">
              <el-icon><Warning /></el-icon>
              <span>待审核内容</span>
            </div>
            <div class="quick-action-item" @click="goToSocial">
              <el-icon><Connection /></el-icon>
              <span>社交管理</span>
            </div>
            <div class="quick-action-item" @click="goToWallet">
              <el-icon><Wallet /></el-icon>
              <span>钱包管理</span>
            </div>
            <div class="quick-action-item" @click="goToComment">
              <el-icon><ChatDotRound /></el-icon>
              <span>评论管理</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
              <el-button type="primary" link @click="refreshAll">
                <el-icon><Refresh /></el-icon>
                刷新数据
              </el-button>
            </div>
          </template>
          <el-space wrap>
            <el-button type="primary" @click="goToUser">
              <el-icon><User /></el-icon>
              用户管理
            </el-button>
            <el-button type="success" @click="goToDream">
              <el-icon><Moon /></el-icon>
              梦境管理
            </el-button>
            <el-button type="warning" @click="goToSocial">
              <el-icon><Connection /></el-icon>
              社交管理
            </el-button>
            <el-button type="primary" @click="goToWallet">
              <el-icon><Wallet /></el-icon>
              钱包管理
            </el-button>
            <el-button type="danger" @click="goToPendingReview">
              <el-icon><Warning /></el-icon>
              待审核内容
            </el-button>
          </el-space>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  User,
  UserFilled,
  Moon,
  Document,
  ChatDotRound,
  Warning,
  Refresh,
  Connection,
  Wallet,
  View,
  Star
} from '@element-plus/icons-vue'
import { getDashboardStats, getDashboardTrends } from '@/api/dashboard'

const router = useRouter()

const stats = ref({
  userStats: {},
  dreamStats: {},
  interactionStats: {},
  todayStats: {}
})

const trends = ref({
  userGrowthTrend: null,
  dreamPublishTrend: null,
  interactionTrend: null,
  hotContentList: []
})

const maxValues = computed(() => ({
  userGrowth: Math.max(...(trends.value.userGrowthTrend?.values || [1])),
  dreamPublish: Math.max(...(trends.value.dreamPublishTrend?.values || [1])),
  interaction: Math.max(
    ...(trends.value.interactionTrend?.likes || []),
    ...(trends.value.interactionTrend?.comments || []),
    ...(trends.value.interactionTrend?.rewards || []),
    1
  )
}))

function getBarHeight(value, type) {
  const max = maxValues.value[type] || 1
  return (value / max) * 80 + 10
}

function getBarWidth(value, type) {
  const max = maxValues.value[type] || 1
  return (value / max) * 60 + 5
}

async function loadStats() {
  try {
    const res = await getDashboardStats()
    if (res.data) {
      stats.value = res.data
    }
  } catch (e) {
    console.error('加载统计数据失败', e)
  }
}

async function loadTrends() {
  try {
    const res = await getDashboardTrends()
    if (res.data) {
      trends.value = res.data
    }
  } catch (e) {
    console.error('加载趋势数据失败', e)
  }
}

function refreshAll() {
  loadStats()
  loadTrends()
}

function goToUser() {
  router.push('/user')
}

function goToDream() {
  router.push('/dream')
}

function goToPendingReview() {
  router.push('/dream')
}

function goToSocial() {
  router.push('/social')
}

function goToWallet() {
  router.push('/wallet')
}

function goToComment() {
  router.push('/comment')
}

onMounted(() => {
  loadStats()
  loadTrends()
})
</script>

<style scoped lang="scss">
.dashboard {
  min-height: 100%;
  width: 100%;

  .stat-card {
    cursor: pointer;
    transition: transform 0.3s;

    &:hover {
      transform: translateY(-5px);
    }

    &.warning-card {
      border: 2px solid #f56c6c;
    }

    .stat-content {
      display: flex;
      align-items: center;

      .stat-icon {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        margin-right: 20px;
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #333;

          &.warning-value {
            color: #f56c6c;
          }
        }

        .stat-label {
          font-size: 14px;
          color: #999;
          margin-top: 4px;
        }

        .stat-trend {
          font-size: 12px;
          margin-top: 4px;

          .trend-up {
            color: #67c23a;
          }

          .trend-info {
            color: #909399;
          }

          .trend-warning {
            color: #f56c6c;
            cursor: pointer;

            &:hover {
              text-decoration: underline;
            }
          }
        }
      }
    }
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }

  .chart-container {
    min-height: 300px;

    .trend-chart {
      .chart-bars {
        display: flex;
        justify-content: space-around;
        align-items: flex-end;
        height: 250px;
        padding: 20px 0;

        .chart-bar-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 40px;

          .bar-label {
            font-size: 12px;
            color: #909399;
            margin-bottom: 10px;
          }

          .bar-wrapper {
            flex: 1;
            display: flex;
            align-items: flex-end;
            width: 100%;
            min-height: 150px;

            .bar {
              width: 100%;
              background: linear-gradient(180deg, #409eff 0%, #79bbff 100%);
              border-radius: 4px 4px 0 0;
              transition: height 0.3s;
              min-height: 5px;

              &.bar-dream {
                background: linear-gradient(180deg, #67c23a 0%, #95d475 100%);
              }
            }
          }

          .bar-value {
            font-size: 12px;
            color: #606266;
            margin-top: 8px;
          }
        }
      }

      .chart-legend {
        display: flex;
        justify-content: center;
        gap: 30px;
        margin-bottom: 20px;

        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;

          .legend-color {
            width: 12px;
            height: 12px;
            border-radius: 2px;

            &.legend-like {
              background: #409eff;
            }

            &.legend-comment {
              background: #67c23a;
            }

            &.legend-reward {
              background: #e6a23c;
            }
          }
        }
      }

      .chart-bars-horizontal {
        .chart-row-item {
          display: flex;
          align-items: center;
          margin-bottom: 15px;

          .row-label {
            width: 50px;
            font-size: 12px;
            color: #909399;
          }

          .row-bars {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 5px;

            .row-bar {
              height: 24px;
              display: flex;
              align-items: center;
              padding: 0 8px;
              border-radius: 4px;
              min-width: 30px;
              transition: width 0.3s;

              .row-bar-value {
                font-size: 12px;
                color: white;
              }

              &.row-bar-like {
                background: linear-gradient(90deg, #409eff 0%, #79bbff 100%);
              }

              &.row-bar-comment {
                background: linear-gradient(90deg, #67c23a 0%, #95d475 100%);
              }

              &.row-bar-reward {
                background: linear-gradient(90deg, #e6a23c 0%, #f3d19e 100%);
              }
            }
          }
        }
      }
    }
  }

  .hot-content-list {
    max-height: 350px;
    overflow-y: auto;

    .content-list {
      .content-item {
        display: flex;
        align-items: center;
        padding: 12px;
        border-bottom: 1px solid #f0f0f0;
        transition: background 0.2s;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: #f5f7fa;
        }

        .rank-number {
          width: 28px;
          height: 28px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
          margin-right: 12px;
          background: #f0f2f5;
          color: #909399;

          &.rank-1 {
            background: #ffd700;
            color: white;
          }

          &.rank-2 {
            background: #c0c4cc;
            color: white;
          }

          &.rank-3 {
            background: #cd7f32;
            color: white;
          }
        }

        .content-cover {
          width: 60px;
          height: 45px;
          border-radius: 4px;
          margin-right: 12px;
        }

        .content-info {
          flex: 1;
          overflow: hidden;

          .content-title {
            font-size: 14px;
            color: #303133;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-bottom: 6px;
          }

          .content-stats {
            display: flex;
            gap: 15px;
            font-size: 12px;
            color: #909399;

            span {
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }
        }
      }
    }
  }

  .quick-actions {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;

    .quick-action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      background: #f5f7fa;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background: #e6f1ff;
        transform: translateY(-3px);
      }

      .el-icon {
        font-size: 32px;
        color: #409eff;
        margin-bottom: 10px;
      }

      span {
        font-size: 14px;
        color: #606266;
      }
    }
  }
}
</style>
