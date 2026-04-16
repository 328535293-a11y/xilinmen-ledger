<template>
  <div class="page-container">
    <van-nav-bar
      title="我的客户"
      left-text="返回"
      left-arrow
      @click-left="onClickLeft"
      fixed
      placeholder
    />

    <!-- 客户统计 -->
    <div class="xlm-card stats-overview">
      <van-grid :column-num="3" :border="false">
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value">{{ customers.length }}</div>
            <div class="stat-mini-label">客户总数</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value primary">{{ activeCustomers }}</div>
            <div class="stat-mini-label">活跃客户</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-mini">
            <div class="stat-mini-value success">¥{{ totalSales }}</div>
            <div class="stat-mini-label">团队销售</div>
          </div>
        </van-grid-item>
      </van-grid>
    </div>

    <!-- 客户列表 -->
    <div class="xlm-card">
      <div class="section-header">
        <div class="section-title">
          <van-icon name="friends-o" />
          <span>客户列表</span>
        </div>
      </div>

      <div v-if="customers.length === 0" class="empty-state">
        <van-icon name="friends-o" class="empty-icon" />
        <p class="empty-text">暂无客户数据</p>
        <p class="empty-sub">客户投注后将自动显示</p>
      </div>

      <div v-else class="customer-list">
        <div v-for="customer in customers" :key="customer.id" class="customer-card">
          <div class="customer-header">
            <div class="customer-info">
              <div class="customer-avatar">
                <van-icon name="user-circle-o" />
              </div>
              <div class="customer-detail">
                <div class="customer-name">{{ customer.name }}</div>
                <div class="customer-phone">{{ maskPhone(customer.phone) }}</div>
              </div>
            </div>
            <span :class="['customer-status', customer.isActive ? 'active' : '']">
              {{ customer.isActive ? '活跃' : '沉默' }}
            </span>
          </div>
          <div class="customer-stats">
            <div class="customer-stat">
              <span class="stat-label">本月投注</span>
              <span class="stat-value">¥{{ customer.monthlyBet || 0 }}</span>
            </div>
            <div class="customer-stat">
              <span class="stat-label">累计投注</span>
              <span class="stat-value">¥{{ customer.totalBet || 0 }}</span>
            </div>
            <div class="customer-stat">
              <span class="stat-label">投注次数</span>
              <span class="stat-value">{{ customer.betCount || 0 }} 次</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="xlm-card tips-card">
      <div class="tips-title">
        <van-icon name="info-o" />
        <span>数据说明</span>
      </div>
      <p class="tips-content">
        1. 客户数据来源于您邀请的群成员投注记录<br>
        2. 活跃客户指近7天有投注行为的客户<br>
        3. 团队销售额为您所有客户的投注总额
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

onMounted(() => {
  userStore.loadFromStorage()
  loadCustomers()
})

// 模拟客户数据（实际应从后端获取）
const customers = ref([
  {
    id: '1',
    name: '张三',
    phone: '13800138001',
    isActive: true,
    monthlyBet: 1500,
    totalBet: 8500,
    betCount: 25
  },
  {
    id: '2',
    name: '李四',
    phone: '13800138002',
    isActive: false,
    monthlyBet: 0,
    totalBet: 3200,
    betCount: 12
  },
  {
    id: '3',
    name: '王五',
    phone: '13800138003',
    isActive: true,
    monthlyBet: 2800,
    totalBet: 12000,
    betCount: 38
  }
])

const activeCustomers = computed(() => {
  return customers.value.filter(c => c.isActive).length
})

const totalSales = computed(() => {
  return customers.value.reduce((sum, c) => sum + (c.totalBet || 0), 0)
})

const loadCustomers = () => {
  // 实际项目中这里调用API获取客户列表
  const stored = localStorage.getItem('xlm_customers')
  if (stored) {
    customers.value = JSON.parse(stored)
  }
}

const maskPhone = (phone) => {
  if (!phone) return ''
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

const onClickLeft = () => {
  router.back()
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

      &.primary {
        color: var(--xlm-primary);
      }

      &.success {
        color: var(--xlm-success);
      }
    }

    .stat-mini-label {
      font-size: 11px;
      color: var(--xlm-text-muted);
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
}

.empty-state {
  padding: 40px 20px;
  text-align: center;

  .empty-icon {
    font-size: 64px;
    color: var(--xlm-text-muted);
    margin-bottom: 16px;
  }

  .empty-text {
    color: var(--xlm-text);
    font-size: 15px;
    margin-bottom: 8px;
  }

  .empty-sub {
    color: var(--xlm-text-muted);
    font-size: 13px;
  }
}

.customer-list {
  .customer-card {
    padding: 16px;
    background: #fafafa;
    border-radius: 8px;
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }

    .customer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--xlm-border);

      .customer-info {
        display: flex;
        align-items: center;

        .customer-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--xlm-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;

          .van-icon {
            font-size: 24px;
            color: white;
          }
        }

        .customer-detail {
          .customer-name {
            font-size: 15px;
            font-weight: 500;
            color: var(--xlm-text);
            margin-bottom: 2px;
          }

          .customer-phone {
            font-size: 12px;
            color: var(--xlm-text-muted);
          }
        }
      }

      .customer-status {
        padding: 2px 8px;
        border-radius: 4px;
        font-size: 11px;
        background: #f5f5f5;
        color: var(--xlm-text-muted);

        &.active {
          background: rgba(76, 175, 80, 0.1);
          color: var(--xlm-success);
        }
      }
    }

    .customer-stats {
      display: flex;
      justify-content: space-between;

      .customer-stat {
        text-align: center;
        flex: 1;

        .stat-label {
          display: block;
          font-size: 11px;
          color: var(--xlm-text-muted);
          margin-bottom: 4px;
        }

        .stat-value {
          font-size: 14px;
          font-weight: 600;
          color: var(--xlm-text);
        }
      }
    }
  }
}

.tips-card {
  .tips-title {
    display: flex;
    align-items: center;
    font-size: 14px;
    font-weight: 500;
    color: var(--xlm-text);
    margin-bottom: 12px;

    .van-icon {
      margin-right: 8px;
      color: var(--xlm-primary);
    }
  }

  .tips-content {
    font-size: 12px;
    color: var(--xlm-text-secondary);
    line-height: 1.8;
  }
}
</style>
