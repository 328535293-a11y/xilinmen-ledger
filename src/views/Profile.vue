<template>
  <div class="page-container">
    <van-nav-bar title="我的" fixed placeholder />

    <!-- 用户信息卡片 -->
    <div class="xlm-card user-card">
      <div class="user-info">
        <div class="user-avatar">
          <van-icon name="user-circle-o" />
        </div>
        <div class="user-detail">
          <div class="user-name">{{ userInfo.nickname || '未设置昵称' }}</div>
          <div class="user-role">
            <span class="role-tag">{{ roleName }}</span>
            <span v-if="userInfo.joinDate" class="join-date">
              加入 {{ formatJoinDate(userInfo.joinDate) }}
            </span>
          </div>
        </div>
      </div>
      <div v-if="hasTeamPermission" class="user-stats">
        <div class="user-stat">
          <div class="user-stat-value">¥{{ userInfo.monthlySales || 0 }}</div>
          <div class="user-stat-label">本月销售</div>
        </div>
        <div class="user-stat">
          <div class="user-stat-value">¥{{ userInfo.totalSales || 0 }}</div>
          <div class="user-stat-label">累计销售</div>
        </div>
      </div>
    </div>

    <!-- 我的收益 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="balance-o" />
        <span>我的收益</span>
      </div>
      <div class="profit-overview">
        <div class="profit-item">
          <span class="profit-label">累计盈亏</span>
          <span :class="['profit-value', parseFloat(statistics.netProfit) >= 0 ? 'success' : 'danger']">
            {{ parseFloat(statistics.netProfit) >= 0 ? '+' : '' }}¥{{ statistics.netProfit }}
          </span>
        </div>
        <div class="profit-item">
          <span class="profit-label">命中率</span>
          <span class="profit-value primary">{{ statistics.winRate }}%</span>
        </div>
        <div class="profit-item">
          <span class="profit-label">总投注</span>
          <span class="profit-value">¥{{ statistics.totalBet }}</span>
        </div>
        <div class="profit-item">
          <span class="profit-label">总中奖</span>
          <span class="profit-value success">¥{{ statistics.totalWin }}</span>
        </div>
      </div>
    </div>

    <!-- 功能菜单 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="apps-o" />
        <span>功能菜单</span>
      </div>
      <van-cell-group :border="false">
        <van-cell title="投注记录" is-link to="/ledger">
          <template #icon>
            <div class="menu-icon primary">
              <van-icon name="records" />
            </div>
          </template>
        </van-cell>
        <van-cell title="收益统计" is-link to="/stats">
          <template #icon>
            <div class="menu-icon success">
              <van-icon name="chart-trending-o" />
            </div>
          </template>
        </van-cell>
        <van-cell v-if="hasTeamPermission" title="我的客户" is-link to="/profile/customers">
          <template #icon>
            <div class="menu-icon warning">
              <van-icon name="friends-o" />
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 设置 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="setting-o" />
        <span>设置</span>
      </div>
      <van-cell-group :border="false">
        <van-cell title="编辑资料" is-link @click="showEditProfile = true">
          <template #icon>
            <div class="menu-icon info">
              <van-icon name="edit" />
            </div>
          </template>
        </van-cell>
        <van-cell title="清除缓存" is-link @click="clearCache">
          <template #icon>
            <div class="menu-icon">
              <van-icon name="delete-o" />
            </div>
          </template>
        </van-cell>
        <van-cell title="关于我们" is-link @click="showAbout = true">
          <template #icon>
            <div class="menu-icon">
              <van-icon name="info-o" />
            </div>
          </template>
        </van-cell>
      </van-cell-group>
    </div>

    <!-- 编辑资料弹窗 -->
    <van-popup v-model:show="showEditProfile" position="bottom" round>
      <div class="edit-popup">
        <div class="edit-header">
          <span>编辑资料</span>
          <van-icon name="cross" @click="showEditProfile = false" />
        </div>
        <van-form @submit="onSaveProfile">
          <van-field
            v-model="editForm.nickname"
            name="nickname"
            label="昵称"
            placeholder="请输入昵称"
            :rules="[{ required: true, message: '请输入昵称' }]"
          />
          <van-field
            v-model="editForm.phone"
            name="phone"
            label="手机号"
            placeholder="请输入手机号"
            type="tel"
          />
          <div class="edit-actions">
            <van-button block round type="primary" native-type="submit">
              保存
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>

    <!-- 关于弹窗 -->
    <van-popup v-model:show="showAbout" position="center" round style="width: 80%">
      <div class="about-popup">
        <div class="about-logo">
          <svg viewBox="0 0 100 100" width="64" height="64">
            <circle cx="50" cy="50" r="45" fill="#e53935"/>
            <path d="M30 55 Q50 35 70 55" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/>
            <circle cx="35" cy="45" r="5" fill="white"/>
            <circle cx="65" cy="45" r="5" fill="white"/>
            <path d="M40 65 Q50 75 60 65" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M50 20 L53 28 L50 26 L47 28 Z" fill="#FFD700"/>
          </svg>
        </div>
        <div class="about-name">喜邻门体彩记账本</div>
        <div class="about-version">版本 1.0.0</div>
        <div class="about-desc">
          个人投注记录与收益统计工具<br>
          记录每一次精彩
        </div>
        <van-button round block type="primary" @click="showAbout = false">
          知道了
        </van-button>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/user'
import { useLedgerStore } from '../stores/ledger'
import { Dialog, Toast } from 'vant'
import dayjs from 'dayjs'

const userStore = useUserStore()
const ledgerStore = useLedgerStore()

onMounted(() => {
  userStore.loadFromStorage()
  ledgerStore.loadFromStorage()
})

const userInfo = userStore.userInfo
const roleName = userStore.roleName
const hasTeamPermission = userStore.hasTeamPermission
const statistics = ledgerStore.statistics

const showEditProfile = ref(false)
const showAbout = ref(false)

const editForm = ref({
  nickname: userInfo.nickname,
  phone: userInfo.phone
})

const formatJoinDate = (date) => {
  if (!date) return ''
  return dayjs(date).format('YYYY-MM-DD')
}

const onSaveProfile = () => {
  userStore.setUserInfo({
    nickname: editForm.value.nickname,
    phone: editForm.value.phone
  })
  showEditProfile.value = false
  Toast.success('保存成功')
}

const clearCache = () => {
  Dialog.confirm({
    title: '清除缓存',
    message: '清除后需要重新登录，是否继续？'
  }).then(() => {
    localStorage.clear()
    Toast.success('缓存已清除')
    location.reload()
  }).catch(() => {})
}
</script>

<style lang="scss" scoped>
.user-card {
  margin-top: 12px;

  .user-info {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .user-avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--xlm-primary) 0%, var(--xlm-primary-light) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;

      .van-icon {
        font-size: 36px;
        color: white;
      }
    }

    .user-detail {
      flex: 1;

      .user-name {
        font-size: 18px;
        font-weight: 600;
        color: var(--xlm-text);
        margin-bottom: 8px;
      }

      .user-role {
        display: flex;
        align-items: center;
        gap: 8px;

        .role-tag {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          background: rgba(229, 57, 53, 0.1);
          color: var(--xlm-primary);
        }

        .join-date {
          font-size: 12px;
          color: var(--xlm-text-muted);
        }
      }
    }
  }

  .user-stats {
    display: flex;
    gap: 16px;
    padding-top: 16px;
    border-top: 1px solid var(--xlm-border);

    .user-stat {
      flex: 1;
      text-align: center;

      .user-stat-value {
        font-size: 20px;
        font-weight: 700;
        color: var(--xlm-primary);
        margin-bottom: 4px;
      }

      .user-stat-label {
        font-size: 12px;
        color: var(--xlm-text-muted);
      }
    }
  }
}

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

.profit-overview {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  .profit-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .profit-label {
      font-size: 12px;
      color: var(--xlm-text-muted);
    }

    .profit-value {
      font-size: 18px;
      font-weight: 600;
      color: var(--xlm-text);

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
  }
}

.menu-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  background: #f5f5f5;

  .van-icon {
    font-size: 18px;
    color: var(--xlm-text-secondary);
  }

  &.primary {
    background: rgba(229, 57, 53, 0.1);
    .van-icon { color: var(--xlm-primary); }
  }

  &.success {
    background: rgba(76, 175, 80, 0.1);
    .van-icon { color: var(--xlm-success); }
  }

  &.warning {
    background: rgba(255, 152, 0, 0.1);
    .van-icon { color: var(--xlm-warning); }
  }

  &.info {
    background: rgba(33, 150, 243, 0.1);
    .van-icon { color: var(--xlm-info); }
  }
}

.edit-popup {
  padding: 16px;

  .edit-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 20px;
  }

  .edit-actions {
    padding-top: 16px;
  }
}

.about-popup {
  padding: 24px;
  text-align: center;

  .about-logo {
    margin-bottom: 16px;
  }

  .about-name {
    font-size: 18px;
    font-weight: 600;
    color: var(--xlm-text);
    margin-bottom: 4px;
  }

  .about-version {
    font-size: 13px;
    color: var(--xlm-text-muted);
    margin-bottom: 16px;
  }

  .about-desc {
    font-size: 13px;
    color: var(--xlm-text-secondary);
    line-height: 1.6;
    margin-bottom: 24px;
  }
}
</style>
