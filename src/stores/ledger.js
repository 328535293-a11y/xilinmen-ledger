import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'

// 记账状态管理
export const useLedgerStore = defineStore('ledger', () => {
  // 投注记录列表
  const records = ref([])

  // 从本地存储加载
  const loadFromStorage = () => {
    const stored = localStorage.getItem('xlm_ledger_records')
    if (stored) {
      records.value = JSON.parse(stored)
    }
  }

  // 保存到本地存储
  const saveToStorage = () => {
    localStorage.setItem('xlm_ledger_records', JSON.stringify(records.value))
  }

  // 添加记录
  const addRecord = (record) => {
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }
    records.value.unshift(newRecord)
    saveToStorage()
    return newRecord
  }

  // 删除记录
  const deleteRecord = (id) => {
    const index = records.value.findIndex(r => r.id === id)
    if (index > -1) {
      records.value.splice(index, 1)
      saveToStorage()
      return true
    }
    return false
  }

  // 更新记录结果
  const updateResult = (id, result) => {
    const record = records.value.find(r => r.id === id)
    if (record) {
      record.result = result
      record.status = result === 'pending' ? 'pending' : 'settled'
      record.settledAt = result === 'pending' ? null : dayjs().format('YYYY-MM-DD HH:mm:ss')
      saveToStorage()
      return record
    }
    return null
  }

  // 统计数据
  const statistics = computed(() => {
    const settled = records.value.filter(r => r.status === 'settled')
    const won = settled.filter(r => r.result === 'win')
    const lost = settled.filter(r => r.result === 'loss')
    
    const totalBet = records.value.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    const totalWin = won.reduce((sum, r) => sum + (parseFloat(r.winAmount) || 0), 0)
    const totalLoss = lost.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    
    return {
      totalCount: records.value.length,
      settledCount: settled.length,
      pendingCount: records.value.filter(r => r.status === 'pending').length,
      winCount: won.length,
      lossCount: lost.length,
      totalBet: totalBet.toFixed(2),
      totalWin: totalWin.toFixed(2),
      totalLoss: totalLoss.toFixed(2),
      netProfit: (totalWin - totalLoss).toFixed(2),
      winRate: settled.length > 0 ? ((won.length / settled.length) * 100).toFixed(1) : '0.0'
    }
  })

  // 今日统计
  const todayStats = computed(() => {
    const today = dayjs().format('YYYY-MM-DD')
    const todayRecords = records.value.filter(r => r.date === today)
    
    const totalBet = todayRecords.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    const totalWin = todayRecords
      .filter(r => r.result === 'win')
      .reduce((sum, r) => sum + (parseFloat(r.winAmount) || 0), 0)
    
    return {
      count: todayRecords.length,
      betAmount: totalBet.toFixed(2),
      winAmount: totalWin.toFixed(2),
      profit: (totalWin - totalBet).toFixed(2)
    }
  })

  // 本周统计
  const weekStats = computed(() => {
    const startOfWeek = dayjs().startOf('week')
    const weekRecords = records.value.filter(r => {
      return dayjs(r.date).isAfter(startOfWeek) || dayjs(r.date).isSame(startOfWeek)
    })
    
    const totalBet = weekRecords.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    const totalWin = weekRecords
      .filter(r => r.result === 'win')
      .reduce((sum, r) => sum + (parseFloat(r.winAmount) || 0), 0)
    
    return {
      count: weekRecords.length,
      betAmount: totalBet.toFixed(2),
      winAmount: totalWin.toFixed(2),
      profit: (totalWin - totalBet).toFixed(2)
    }
  })

  // 本月统计
  const monthStats = computed(() => {
    const startOfMonth = dayjs().startOf('month')
    const monthRecords = records.value.filter(r => {
      return dayjs(r.date).isAfter(startOfMonth) || dayjs(r.date).isSame(startOfMonth)
    })
    
    const totalBet = monthRecords.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    const totalWin = monthRecords
      .filter(r => r.result === 'win')
      .reduce((sum, r) => sum + (parseFloat(r.winAmount) || 0), 0)
    
    return {
      count: monthRecords.length,
      betAmount: totalBet.toFixed(2),
      winAmount: totalWin.toFixed(2),
      profit: (totalWin - totalBet).toFixed(2)
    }
  })

  // 按日期分组
  const recordsByDate = computed(() => {
    const grouped = {}
    records.value.forEach(record => {
      if (!grouped[record.date]) {
        grouped[record.date] = []
      }
      grouped[record.date].push(record)
    })
    return grouped
  })

  return {
    records,
    loadFromStorage,
    addRecord,
    deleteRecord,
    updateResult,
    statistics,
    todayStats,
    weekStats,
    monthStats,
    recordsByDate
  }
})
