import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Ledger from '../views/Ledger.vue'
import Stats from '../views/Stats.vue'
import Profile from '../views/Profile.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '首页' }
  },
  {
    path: '/ledger',
    name: 'Ledger',
    component: Ledger,
    meta: { title: '记账' }
  },
  {
    path: '/ledger/add',
    name: 'AddRecord',
    component: () => import('../views/AddRecord.vue'),
    meta: { title: '新增记录' }
  },
  {
    path: '/stats',
    name: 'Stats',
    component: Stats,
    meta: { title: '统计' }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: '我的' }
  },
  {
    path: '/profile/customers',
    name: 'Customers',
    component: () => import('../views/Customers.vue'),
    meta: { title: '我的客户' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫 - 设置页面标题
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - 喜邻门体彩记账本'
  }
  next()
})

export default router
