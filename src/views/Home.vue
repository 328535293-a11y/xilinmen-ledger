<template>
  <div class="page-container">
    <!-- 品牌头部 -->
    <div class="brand-header">
      <div class="brand-logo">
        <svg viewBox="0 0 100 100" width="36" height="36">
          <!-- 喜邻门LOGO简化版 -->
          <circle cx="50" cy="50" r="45" fill="#e53935"/>
          <path d="M30 55 Q50 35 70 55" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/>
          <circle cx="35" cy="45" r="5" fill="white"/>
          <circle cx="65" cy="45" r="5" fill="white"/>
          <path d="M40 65 Q50 75 60 65" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M50 20 L53 28 L50 26 L47 28 Z" fill="#FFD700"/>
        </svg>
      </div>
      <div class="brand-info">
        <div class="brand-name">喜邻门体彩</div>
        <div class="brand-slogan">记录每一次精彩</div>
      </div>
    </div>

    <!-- 今日概览 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="calendar-o" />
        <span>今日概览</span>
      </div>
      <van-grid :column-num="3" :border="false">
        <van-grid-item>
          <div class="stat-card">
            <div class="stat-value">{{ todayStats.count }}</div>
            <div class="stat-label">投注场次</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-card">
            <div class="stat-value">¥{{ todayStats.betAmount }}</div>
            <div class="stat-label">投注金额</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div :class="['stat-card', todayStats.profit >= 0 ? 'success' : 'danger']">
            <div class="stat-value">{{ todayStats.profit >= 0 ? '+' : '' }}¥{{ todayStats.profit }}</div>
            <div class="stat-label">今日盈亏</div>
          </div>
        </van-grid-item>
      </van-grid>
    </div>

    <!-- 快速入口 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="apps-o" />
        <span>快速入口</span>
      </div>
      <van-grid :column-num="4" :border="false">
        <van-grid-item @click="goToLedger">
          <div class="quick-item">
            <div class="quick-icon primary">
              <van-icon name="records" />
            </div>
            <span class="quick-text">记一笔</span>
          </div>
        </van-grid-item>
        <van-grid-item @click="goToStats">
          <div class="quick-item">
            <div class="quick-icon success">
              <van-icon name="chart-trending-o" />
            </div>
            <span class="quick-text">看统计</span>
          </div>
        </van-grid-item>
        <van-grid-item @click="showComingSoon">
          <div class="quick-item">
            <div class="quick-icon warning">
              <van-icon name="fire-o" />
            </div>
            <span class="quick-text">今日方案</span>
          </div>
        </van-grid-item>
        <van-grid-item @click="showComingSoon">
          <div class="quick-item">
            <div class="quick-icon info">
              <van-icon name="service-o" />
            </div>
            <span class="quick-text">联系店主</span>
          </div>
        </van-grid-item>
      </van-grid>
    </div>

    <!-- 近期记录 -->
    <div class="xlm-card">
      <div class="section-header">
        <div class="section-title">
          <van-icon name="clock-o" />
          <span>近期记录</span>
        </div>
        <span class="more-link" @click="goToLedger">查看更多</span>
      </div>
      
      <div v-if="recentRecords.length === 0" class="empty-state">
        <van-icon name="records-o" class="empty-icon" />
        <p class="empty-text">暂无投注记录</p>
        <van-button type="primary" size="small" round @click="goToAddRecord">
          去记账
        </van-button>
      </div>
      
      <div v-else class="record-list">
        <div v-for="record in recentRecords" :key="record.id" class="list-item">
          <div class="item-icon" :class="getResultClass(record.result)">
            <van-icon :name="getResultIcon(record.result)" />
          </div>
          <div class="item-content">
            <div class="item-title">{{ record.matchName || '未知比赛' }}</div>
            <div class="item-desc">{{ record.plan }} · {{ record.date }}</div>
          </div>
          <div class="item-extra">
            <div :class="['item-value', record.result === 'win' ? 'positive' : record.result === 'loss' ? 'negative' : '']">
              {{ record.result === 'win' ? '+' : '' }}¥{{ record.result === 'win' ? record.winAmount : record.amount }}
            </div>
            <div class="item-time">
              <span :class="['tag', 'tag-' + getResultType(record.result)]">
                {{ getResultText(record.result) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 本周统计 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="bar-chart-o" />
        <span>本周统计</span>
      </div>
      <div class="week-stats">
        <div class="week-item">
          <span class="week-label">投注场次</span>
          <span class="week-value">{{ weekStats.count }} 场</span>
        </div>
        <div class="week-item">
          <span class="week-label">投注金额</span>
          <span class="week-value">¥{{ weekStats.betAmount }}</span>
        </div>
        <div class="week-item">
          <span class="week-label">中奖金额</span>
          <span class="week-value success">¥{{ weekStats.winAmount }}</span>
        </div>
        <div class="week-item">
          <span class="week-label">本周盈亏</span>
          <span :class="['week-value', weekStats.profit >= 0 ? 'success' : 'danger']">
            {{ weekStats.profit >= 0 ? '+' : '' }}¥{{ weekStats.profit }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLedgerStore } from '../stores/ledger'
import { showToast } from 'vant'

const router = useRouter()
const ledgerStore = useLedgerStore()

onMounted(() => {
  ledgerStore.loadFromStorage()
})

const todayStats = computed(() => ledgerStore.todayStats)
const weekStats = computed(() => ledgerStore.weekStats)

const recentRecords = computed(() => {
  return ledgerStore.records.slice(0, 5)
})

const goToLedger = () => {
  router.push('/ledger')
}

const goToStats = () => {
  router.push('/stats')
}

const goToAddRecord = () => {
  router.push('/ledger/add')
}

const showComingSoon = () => {
  showToast('功能开发中，敬请期待')
}

const getResultClass = (result) => {
  const map = {
    win: 'success',
    loss: 'danger',
    pending: 'warning'
  }
  return map[result] || 'warning'
}

const getResultIcon = (result) => {
  const map = {
    win: 'success',
    loss: 'cross',
    pending: 'clock-o'
  }
  return map[result] || 'clock-o'
}

const getResultType = (result) => {
  const map = {
    win: 'success',
    loss: 'danger',
    pending: 'warning'
  }
  return map[result] || 'warning'
}

const getResultText = (result) => {
  const map = {
    win: '中奖',
    loss: '未中',
    pending: '待开奖'
  }
  return map[result] || '待开奖'
}
</script>

<style lang="scss" scoped>
.section-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: var(--xlm-text);
  margin-bottom: 16px;
  
  .van-icon {
    margin-right: 8px;
    color: var(--xlm-primary);
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  .section-title {
    margin-bottom: 0;
  }
  
  .more-link {
    font-size: 13px;
    color: var(--xlm-primary);
  }
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  
  .quick-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 8px;
    
    .van-icon {
      font-size: 24px;
      color: white;
    }
    
    &.primary {
      background: linear-gradient(135deg, var(--xlm-primary) 0%, var(--xlm-primary-light) 100%);
    }
    
    &.success {
      background: linear-gradient(135deg, var(--xlm-success) 0%, #81c784 100%);
    }
    
    &.warning {
      background: linear-gradient(135deg, var(--xlm-warning) 0%, #ffb74d 100%);
    }
    
    &.info {
      background: linear-gradient(135deg, var(--xlm-info) 0%, #64b5f6 100%);
    }
  }
  
  .quick-text {
    font-size: 12px;
    color: var(--xlm-text);
  }
}

.record-list {
  .list-item {
    .item-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;
      
      &.success {
        background: rgba(76, 175, 80, 0.1);
        color: var(--xlm-success);
      }
      
      &.danger {
        background: rgba(244, 67, 54, 0.1);
        color: var(--xlm-danger);
      }
      
      &.warning {
        background: rgba(255, 152, 0, 0.1);
        color: var(--xlm-warning);
      }
      
      .van-icon {
        font-size: 20px;
      }
    }
  }
}

.week-stats {
  .week-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid var(--xlm-border);
    
    &:last-child {
      border-bottom: none;
    }
    
    .week-label {
      font-size: 14px;
      color: var(--xlm-text-secondary);
    }
    
    .week-value {
      font-size: 15px;
      font-weight: 600;
      color: var(--xlm-text);
      
      &.success {
        color: var(--xlm-success);
      }
      
      &.danger {
        color: var(--xlm-danger);
      }
    }
  }
}
</style>
