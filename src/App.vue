<template>
  <div class="app-container">
    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" />
      </keep-alive>
    </router-view>
    
    <!-- 底部导航 -->
    <van-tabbar v-model="activeTab" route class="main-tabbar">
      <van-tabbar-item to="/" icon="home-o">首页</van-tabbar-item>
      <van-tabbar-item to="/ledger" icon="records">记账</van-tabbar-item>
      <van-tabbar-item to="/stats" icon="chart-trending-o">统计</van-tabbar-item>
      <van-tabbar-item to="/profile" icon="user-o">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeTab = ref(0)

// 根据当前路由设置激活的tab
const routeToTab = {
  '/': 0,
  '/ledger': 1,
  '/stats': 2,
  '/profile': 3
}

watch(() => route.path, (path) => {
  activeTab.value = routeToTab[path] ?? 0
}, { immediate: true })
</script>

<style lang="scss">
.app-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #f5f7fa 0%, #ffffff 100%);
  padding-bottom: 60px;
}

.main-tabbar {
  .van-tabbar-item {
    color: #999;
    
    &.van-tabbar-item--active {
      color: #e53935;
    }
  }
}
</style>
