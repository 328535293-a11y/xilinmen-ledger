<template>
  <div class="page-container">
    <van-nav-bar title="记账本" fixed placeholder />
    
    <!-- 统计概览 -->
    <div class="xlm-card stats-overview">
      <van-grid :column-num="4" :border="false">
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value">{{ statistics.totalCount }}</div>
            <div class="stat-mini-label">总场次</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value success">{{ statistics.winCount }}</div>
            <div class="stat-mini-label">命中</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value danger">{{ statistics.lossCount }}</div>
            <div class="stat-mini-label">未中</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value primary">{{ statistics.winRate }}%</div>
            <div class="stat-mini-label">命中率</div>
          </div>
        </van-grid-item>
      </van-grid>
      
      <van-divider />
      
      <div class="profit-row">
        <div class="profit-item">
          <span class="profit-label">累计盈亏</span>
          <span :class="['profit-value', parseFloat(statistics.netProfit) >= 0 ? 'success' : 'danger']">
            {{ parseFloat(statistics.netProfit) >= 0 ? '+' : '' }}¥{{ statistics.netProfit }}
          </span>
        </div>
        <van-button type="primary" size="small" round icon="plus" @click="goToAdd">
          记一笔
        </van-button>
      </div>
    </div>

    <!-- 记录列表 -->
    <div class="xlm-card">
      <div class="section-header">
        <div class="section-title">
          <van-icon name="list" />
          <span>投注记录</span>
        </div>
        <span class="filter-link" @click="showFilter = true">
          <van-icon name="filter-o" />
          筛选
        </span>
      </div>
      
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <van-list
          v-model:loading="loading"
          :finished="finished"
          finished-text="没有更多了"
          @load="onLoad"
        >
          <div v-if="filteredRecords.length === 0" class="empty-state">
            <van-icon name="records-o" class="empty-icon" />
            <p class="empty-text">暂无投注记录</p>
            <van-button type="primary" size="small" round @click="goToAdd">
              记一笔
            </van-button>
          </div>
          
          <van-swipe-cell v-for="record in filteredRecords" :key="record.id">
            <div class="record-card" @click="showDetail(record)">
              <div class="record-header">
                <span class="record-date">{{ record.date }}</span>
                <span :class="['record-status', 'status-' + record.result]">
                  {{ getStatusText(record.result) }}
                </span>
              </div>
              <div class="record-body">
                <div class="match-info">
                  <div class="match-name">{{ record.matchName || '未知比赛' }}</div>
                  <div class="match-plan">方案：{{ record.plan }}</div>
                </div>
                <div class="amount-info">
                  <div class="bet-amount">-¥{{ record.amount }}</div>
                  <div v-if="record.result === 'win'" class="win-amount">+¥{{ record.winAmount }}</div>
                </div>
              </div>
              <div v-if="record.remark" class="record-footer">
                <van-icon name="notes-o" />
                <span>{{ record.remark }}</span>
              </div>
            </div>
            
            <template #right>
              <van-button
                square
                type="danger"
                text="删除"
                class="delete-button"
                @click="onDelete(record)"
              />
            </template>
          </van-swipe-cell>
        </van-list>
      </van-pull-refresh>
    </div>

    <!-- 筛选弹窗 -->
    <van-popup v-model:show="showFilter" position="bottom" round>
      <div class="filter-popup">
        <div class="filter-header">
          <span>筛选记录</span>
          <van-icon name="cross" @click="showFilter = false" />
        </div>
        
        <div class="filter-section">
          <div class="filter-title">时间范围</div>
          <div class="filter-options">
            <span
              v-for="opt in timeOptions"
              :key="opt.value"
              :class="['filter-option', filterTime === opt.value ? 'active' : '']"
              @click="filterTime = opt.value"
            >
              {{ opt.label }}
            </span>
          </div>
        </div>
        
        <div class="filter-section">
          <div class="filter-title">结果状态</div>
          <div class="filter-options">
            <span
              v-for="opt in resultOptions"
              :key="opt.value"
              :class="['filter-option', filterResult === opt.value ? 'active' : '']"
              @click="filterResult = opt.value"
            >
              {{ opt.label }}
            </span>
          </div>
        </div>
        
        <div class="filter-actions">
          <van-button block round @click="resetFilter">重置</van-button>
          <van-button type="primary" block round @click="applyFilter">确定</van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLedgerStore } from '../stores/ledger'
import { Dialog, Toast } from 'vant'
import dayjs from 'dayjs'

const router = useRouter()
const ledgerStore = useLedgerStore()

onMounted(() => {
  ledgerStore.loadFromStorage()
})

const loading = ref(false)
const finished = ref(true)
const refreshing = ref(false)
const showFilter = ref(false)
const filterTime = ref('all')
const filterResult = ref('all')

const statistics = computed(() => ledgerStore.statistics)

const timeOptions = [
  { label: '全部', value: 'all' },
  { label: '今天', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' }
]

const resultOptions = [
  { label: '全部', value: 'all' },
  { label: '中奖', value: 'win' },
  { label: '未中', value: 'loss' },
  { label: '待开奖', value: 'pending' }
]

const filteredRecords = computed(() => {
  let records = [...ledgerStore.records]
  
  // 时间筛选
  if (filterTime.value === 'today') {
    const today = dayjs().format('YYYY-MM-DD')
    records = records.filter(r => r.date === today)
  } else if (filterTime.value === 'week') {
    const startOfWeek = dayjs().startOf('week')
    records = records.filter(r => dayjs(r.date).isAfter(startOfWeek) || dayjs(r.date).isSame(startOfWeek))
  } else if (filterTime.value === 'month') {
    const startOfMonth = dayjs().startOf('month')
    records = records.filter(r => dayjs(r.date).isAfter(startOfMonth) || dayjs(r.date).isSame(startOfMonth))
  }
  
  // 结果筛选
  if (filterResult.value !== 'all') {
    records = records.filter(r => r.result === filterResult.value)
  }
  
  return records
})

const onLoad = () => {
  loading.value = false
  finished.value = true
}

const onRefresh = () => {
  ledgerStore.loadFromStorage()
  refreshing.value = false
  Toast.success('刷新成功')
}

const goToAdd = () => {
  router.push('/ledger/add')
}

const onDelete = (record) => {
  Dialog.confirm({
    title: '确认删除',
    message: '删除后无法恢复，是否继续？'
  }).then(() => {
    ledgerStore.deleteRecord(record.id)
    Toast.success('删除成功')
  }).catch(() => {})
}

const showDetail = (record) => {
  // 显示详情或编辑
  Dialog.confirm({
    title: '更新结果',
    message: `${record.matchName}\n投注：¥${record.amount}`,
    confirmButtonText: '中奖',
    cancelButtonText: '未中',
    showCancelButton: true
  }).then(() => {
    // 中奖
    const winAmount = prompt('请输入中奖金额：', record.amount * 2)
    if (winAmount) {
      ledgerStore.updateResult(record.id, 'win')
      const r = ledgerStore.records.find(item => item.id === record.id)
      if (r) r.winAmount = parseFloat(winAmount)
      ledgerStore.saveToStorage()
      Toast.success('已标记为中奖')
    }
  }).catch(() => {
    // 未中
    ledgerStore.updateResult(record.id, 'loss')
    Toast.success('已标记为未中')
  })
}

const getStatusText = (result) => {
  const map = { win: '中奖', loss: '未中', pending: '待开奖' }
  return map[result] || '待开奖'
}

const resetFilter = () => {
  filterTime.value = 'all'
  filterResult.value = 'all'
}

const applyFilter = () => {
  showFilter.value = false
}
</script>

<style lang="scss" scoped>
.stats-overview {
  margin-top: 12px;
  
  .stat-mini {
    text-align: center;
    
    .stat-mini-value {
      font-size: 20px;
      font-weight: 700;
      color: var(--xlm-text);
      margin-bottom: 4px;
      
      &.success {
        color: var(--xlm-success);
      }
      
      &.danger {
        color: var(--xlm-danger);
      }
      
      &.primary {
        color: var(--xlm-primary);
      }
    }
    
    .stat-mini-label {
      font-size: 11px;
      color: var(--xlm-text-muted);
    }
  }
  
  .profit-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    
    .profit-item {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .profit-label {
        font-size: 14px;
        color: var(--xlm-text-secondary);
      }
      
      .profit-value {
        font-size: 20px;
        font-weight: 700;
        
        &.success {
          color: var(--xlm-success);
        }
        
        &.danger {
          color: var(--xlm-danger);
        }
      }
    }
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  .section-title {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    
    .van-icon {
      margin-right: 8px;
      color: var(--xlm-primary);
    }
  }
  
  .filter-link {
    display: flex;
    align-items: center;
    font-size: 13px;
    color: var(--xlm-primary);
    
    .van-icon {
      margin-right: 4px;
    }
  }
}

.record-card {
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 8px;
  
  .record-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    
    .record-date {
      font-size: 12px;
      color: var(--xlm-text-muted);
    }
    
    .record-status {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 4px;
      
      &.status-win {
        background: rgba(76, 175, 80, 0.1);
        color: var(--xlm-success);
      }
      
      &.status-loss {
        background: rgba(244, 67, 54, 0.1);
        color: var(--xlm-danger);
      }
      
      &.status-pending {
        background: rgba(255, 152, 0, 0.1);
        color: var(--xlm-warning);
      }
    }
  }
  
  .record-body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .match-info {
      flex: 1;
      
      .match-name {
        font-size: 15px;
        font-weight: 500;
        color: var(--xlm-text);
        margin-bottom: 4px;
      }
      
      .match-plan {
        font-size: 12px;
        color: var(--xlm-text-muted);
      }
    }
    
    .amount-info {
      text-align: right;
      
      .bet-amount {
        font-size: 15px;
        color: var(--xlm-text);
        font-weight: 500;
      }
      
      .win-amount {
        font-size: 13px;
        color: var(--xlm-success);
        margin-top: 4px;
      }
    }
  }
  
  .record-footer {
    display: flex;
    align-items: center;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--xlm-border);
    font-size: 12px;
    color: var(--xlm-text-muted);
    
    .van-icon {
      margin-right: 4px;
    }
  }
}

.delete-button {
  height: 100%;
}

.filter-popup {
  padding: 16px;
  
  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 20px;
  }
  
  .filter-section {
    margin-bottom: 20px;
    
    .filter-title {
      font-size: 14px;
      color: var(--xlm-text-secondary);
      margin-bottom: 12px;
    }
    
    .filter-options {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      
      .filter-option {
        padding: 8px 16px;
        border-radius: 16px;
        font-size: 13px;
        background: #f5f5f5;
        color: var(--xlm-text);
        
        &.active {
          background: var(--xlm-primary);
          color: white;
        }
      }
    }
  }
  
  .filter-actions {
    display: flex;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid var(--xlm-border);
    
    .van-button {
      flex: 1;
    }
  }
}
</style>
