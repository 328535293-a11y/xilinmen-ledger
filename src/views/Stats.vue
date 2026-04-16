<template>
  <div class="page-container">
    <van-nav-bar title="收益统计" fixed placeholder />

    <!-- 总览卡片 -->
    <div class="xlm-card overview-card">
      <div class="overview-header">
        <span class="overview-title">累计收益</span>
        <span class="overview-period">全部时间</span>
      </div>
      <div :class="['overview-amount', parseFloat(statistics.netProfit) >= 0 ? 'positive' : 'negative']">
        {{ parseFloat(statistics.netProfit) >= 0 ? '+' : '' }}¥{{ statistics.netProfit }}
      </div>
      <div class="overview-sub">
        投注 {{ statistics.totalBet }} 元 · 中奖 {{ statistics.totalWin }} 元
      </div>
    </div>

    <!-- 统计网格 -->
    <div class="xlm-card">
      <van-grid :column-num="2" :border="false" :gutter="12">
        <van-grid-item>
          <div class="stat-box">
            <div class="stat-box-value">{{ statistics.totalCount }}</div>
            <div class="stat-box-label">总场次</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-box">
            <div class="stat-box-value primary">{{ statistics.winRate }}%</div>
            <div class="stat-box-label">命中率</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-box">
            <div class="stat-box-value success">{{ statistics.winCount }}</div>
            <div class="stat-box-label">中奖场次</div>
          </div>
        </van-grid-item>
        <van-grid-item>
          <div class="stat-box">
            <div class="stat-box-value danger">{{ statistics.lossCount }}</div>
            <div class="stat-box-label">未中场次</div>
          </div>
        </van-grid-item>
      </van-grid>
    </div>

    <!-- 趋势图表 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="chart-trending-o" />
        <span>收益趋势</span>
      </div>
      <div class="chart-container">
        <v-chart class="chart" :option="trendOption" autoresize />
      </div>
    </div>

    <!-- 方案统计 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="bar-chart-o" />
        <span>方案表现</span>
      </div>
      <div class="chart-container">
        <v-chart class="chart" :option="planOption" autoresize />
      </div>
    </div>

    <!-- 周报/月报入口 -->
    <div class="xlm-card">
      <div class="section-title">
        <van-icon name="description" />
        <span>定期报告</span>
      </div>
      <van-cell title="本周报告" is-link @click="showWeekReport">
        <template #label>
          <span :class="weekStats.profit >= 0 ? 'text-success' : 'text-danger'">
            {{ weekStats.profit >= 0 ? '+' : '' }}¥{{ weekStats.profit }}
          </span>
        </template>
      </van-cell>
      <van-cell title="本月报告" is-link @click="showMonthReport">
        <template #label>
          <span :class="monthStats.profit >= 0 ? 'text-success' : 'text-danger'">
            {{ monthStats.profit >= 0 ? '+' : '' }}¥{{ monthStats.profit }}
          </span>
        </template>
      </van-cell>
    </div>

    <!-- 周报弹窗 -->
    <van-popup v-model:show="showWeekPopup" position="bottom" round style="height: 80%">
      <div class="report-popup">
        <div class="report-header">
          <span>本周报告</span>
          <van-icon name="cross" @click="showWeekPopup = false" />
        </div>
        <div class="report-content">
          <div class="report-summary">
            <div class="report-item">
              <span class="report-label">投注场次</span>
              <span class="report-value">{{ weekStats.count }} 场</span>
            </div>
            <div class="report-item">
              <span class="report-label">投注金额</span>
              <span class="report-value">¥{{ weekStats.betAmount }}</span>
            </div>
            <div class="report-item">
              <span class="report-label">中奖金额</span>
              <span class="report-value text-success">¥{{ weekStats.winAmount }}</span>
            </div>
            <div class="report-item">
              <span class="report-label">本周盈亏</span>
              <span :class="['report-value', weekStats.profit >= 0 ? 'text-success' : 'text-danger']">
                {{ weekStats.profit >= 0 ? '+' : '' }}¥{{ weekStats.profit }}
              </span>
            </div>
          </div>
          <van-divider />
          <p class="report-tips">
            <van-icon name="info-o" />
            建议每周日复盘本周投注情况，分析命中规律
          </p>
        </div>
      </div>
    </van-popup>

    <!-- 月报弹窗 -->
    <van-popup v-model:show="showMonthPopup" position="bottom" round style="height: 80%">
      <div class="report-popup">
        <div class="report-header">
          <span>本月报告</span>
          <van-icon name="cross" @click="showMonthPopup = false" />
        </div>
        <div class="report-content">
          <div class="report-summary">
            <div class="report-item">
              <span class="report-label">投注场次</span>
              <span class="report-value">{{ monthStats.count }} 场</span>
            </div>
            <div class="report-item">
              <span class="report-label">投注金额</span>
              <span class="report-value">¥{{ monthStats.betAmount }}</span>
            </div>
            <div class="report-item">
              <span class="report-label">中奖金额</span>
              <span class="report-value text-success">¥{{ monthStats.winAmount }}</span>
            </div>
            <div class="report-item">
              <span class="report-label">本月盈亏</span>
              <span :class="['report-value', monthStats.profit >= 0 ? 'text-success' : 'text-danger']">
                {{ monthStats.profit >= 0 ? '+' : '' }}¥{{ monthStats.profit }}
              </span>
            </div>
          </div>
          <van-divider />
          <p class="report-tips">
            <van-icon name="info-o" />
            建议每月底总结当月表现，调整投注策略
          </p>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { useLedgerStore } from '../stores/ledger'
import dayjs from 'dayjs'

use([CanvasRenderer, LineChart, BarChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

const ledgerStore = useLedgerStore()

onMounted(() => {
  ledgerStore.loadFromStorage()
})

const statistics = computed(() => ledgerStore.statistics)
const weekStats = computed(() => ledgerStore.weekStats)
const monthStats = computed(() => ledgerStore.monthStats)

const showWeekPopup = ref(false)
const showMonthPopup = ref(false)

const showWeekReport = () => {
  showWeekPopup.value = true
}

const showMonthReport = () => {
  showMonthPopup.value = true
}

// 收益趋势图配置
const trendOption = computed(() => {
  const grouped = {}
  ledgerStore.records.forEach(r => {
    if (!grouped[r.date]) grouped[r.date] = 0
    const profit = r.result === 'win' ? parseFloat(r.winAmount) : -parseFloat(r.amount)
    grouped[r.date] += profit
  })

  const dates = Object.keys(grouped).sort()
  const values = dates.map(d => grouped[d])

  // 计算累计收益
  let cumulative = 0
  const cumulativeValues = values.map(v => {
    cumulative += v
    return cumulative.toFixed(2)
  })

  return {
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: dates.map(d => dayjs(d).format('MM-DD')),
      axisLine: { lineStyle: { color: '#999' } }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#999' } },
      splitLine: { lineStyle: { color: '#eee' } }
    },
    series: [{
      name: '累计收益',
      type: 'line',
      data: cumulativeValues,
      smooth: true,
      lineStyle: { color: '#e53935', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(229, 57, 53, 0.3)' },
            { offset: 1, color: 'rgba(229, 57, 53, 0.05)' }
          ]
        }
      },
      itemStyle: { color: '#e53935' }
    }]
  }
})

// 方案统计图配置
const planOption = computed(() => {
  const planStats = {}
  ledgerStore.records.forEach(r => {
    if (!planStats[r.plan]) {
      planStats[r.plan] = { count: 0, win: 0, loss: 0 }
    }
    planStats[r.plan].count++
    if (r.result === 'win') planStats[r.plan].win++
    else if (r.result === 'loss') planStats[r.plan].loss++
  })

  const plans = Object.keys(planStats)
  const data = plans.map(p => ({
    name: p,
    value: planStats[p].count,
    winRate: planStats[p].count > 0
      ? ((planStats[p].win / (planStats[p].win + planStats[p].loss)) * 100).toFixed(1)
      : 0
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}场 (命中率{d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center'
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold'
        }
      },
      data: data,
      color: ['#e53935', '#4caf50', '#ff9800', '#2196f3']
    }]
  }
})
</script>

<style lang="scss" scoped>
.overview-card {
  margin-top: 12px;
  text-align: center;
  padding: 24px;

  .overview-header {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;

    .overview-title {
      font-size: 14px;
      color: var(--xlm-text-secondary);
    }

    .overview-period {
      font-size: 12px;
      color: var(--xlm-text-muted);
      background: #f5f5f5;
      padding: 2px 8px;
      border-radius: 4px;
    }
  }

  .overview-amount {
    font-size: 36px;
    font-weight: 700;
    margin-bottom: 8px;

    &.positive {
      color: var(--xlm-success);
    }

    &.negative {
      color: var(--xlm-danger);
    }
  }

  .overview-sub {
    font-size: 13px;
    color: var(--xlm-text-muted);
  }
}

.stat-box {
  text-align: center;
  padding: 16px 8px;
  background: #fafafa;
  border-radius: 8px;

  .stat-box-value {
    font-size: 24px;
    font-weight: 700;
    color: var(--xlm-text);
    margin-bottom: 4px;

    &.primary {
      color: var(--xlm-primary);
    }

    &.success {
      color: var(--xlm-success);
    }

    &.danger {
      color: var(--xlm-danger);
    }
  }

  .stat-box-label {
    font-size: 12px;
    color: var(--xlm-text-muted);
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

.chart-container {
  height: 200px;

  .chart {
    width: 100%;
    height: 100%;
  }
}

.text-success {
  color: var(--xlm-success);
}

.text-danger {
  color: var(--xlm-danger);
}

.report-popup {
  height: 100%;
  display: flex;
  flex-direction: column;

  .report-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    font-size: 16px;
    font-weight: 600;
    border-bottom: 1px solid var(--xlm-border);
  }

  .report-content {
    flex: 1;
    padding: 16px;
    overflow-y: auto;

    .report-summary {
      .report-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid var(--xlm-border);

        &:last-child {
          border-bottom: none;
        }

        .report-label {
          font-size: 14px;
          color: var(--xlm-text-secondary);
        }

        .report-value {
          font-size: 16px;
          font-weight: 600;
          color: var(--xlm-text);
        }
      }
    }

    .report-tips {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #f5f7fa;
      border-radius: 8px;
      font-size: 13px;
      color: var(--xlm-text-secondary);

      .van-icon {
        color: var(--xlm-primary);
      }
    }
  }
}
</style>
