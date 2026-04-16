import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 用户状态管理
export const useUserStore = defineStore('user', () => {
  // 用户信息
  const userInfo = ref({
    id: null,
    nickname: '',
    avatar: '',
    role: 'member', // member: 群成员, promoter: 推广员, senior: 资深推广员, owner: 店主
    phone: '',
    joinDate: null,
    parentId: null, // 推荐人ID
    totalSales: 0, // 累计销售额
    monthlySales: 0 // 本月销售额
  })

  // 是否已登录
  const isLoggedIn = computed(() => !!userInfo.value.id)

  // 角色名称
  const roleName = computed(() => {
    const roleMap = {
      member: '群成员',
      promoter: '推广员',
      senior: '资深推广员',
      owner: '店主'
    }
    return roleMap[userInfo.value.role] || '群成员'
  })

  // 是否有团队权限（推广员及以上）
  const hasTeamPermission = computed(() => {
    return ['promoter', 'senior', 'owner'].includes(userInfo.value.role)
  })

  // 是否是店主
  const isOwner = computed(() => userInfo.value.role === 'owner')

  // 设置用户信息
  const setUserInfo = (info) => {
    userInfo.value = { ...userInfo.value, ...info }
    // 保存到本地存储
    localStorage.setItem('xlm_user_info', JSON.stringify(userInfo.value))
  }

  // 从本地存储加载
  const loadFromStorage = () => {
    const stored = localStorage.getItem('xlm_user_info')
    if (stored) {
      userInfo.value = JSON.parse(stored)
    }
  }

  // 退出登录
  const logout = () => {
    userInfo.value = {
      id: null,
      nickname: '',
      avatar: '',
      role: 'member',
      phone: '',
      joinDate: null,
      parentId: null,
      totalSales: 0,
      monthlySales: 0
    }
    localStorage.removeItem('xlm_user_info')
  }

  // 更新销售额
  const updateSales = (amount) => {
    userInfo.value.totalSales += amount
    userInfo.value.monthlySales += amount
    localStorage.setItem('xlm_user_info', JSON.stringify(userInfo.value))
  }

  return {
    userInfo,
    isLoggedIn,
    roleName,
    hasTeamPermission,
    isOwner,
    setUserInfo,
    loadFromStorage,
    logout,
    updateSales
  }
})
