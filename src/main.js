import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Vant 组件库
import { 
  Button, 
  Cell, 
  CellGroup, 
  NavBar, 
  Tabbar, 
  TabbarItem,
  Field,
  Form,
  Popup,
  Picker,
  DatetimePicker,
  List,
  PullRefresh,
  Empty,
  Card,
  Tag,
  Icon,
  Toast,
  Dialog,
  Loading,
  SwipeCell,
  Grid,
  GridItem,
  Progress,
  Circle,
  Tabs,
  Tab,
  Divider
} from 'vant'

// Vant 样式
import 'vant/lib/index.css'

// 全局样式
import './styles/main.scss'

const app = createApp(App)

// 注册 Vant 组件
const vantComponents = [
  Button, Cell, CellGroup, NavBar, Tabbar, TabbarItem,
  Field, Form, Popup, Picker, DatetimePicker, List, PullRefresh,
  Empty, Card, Tag, Icon, Toast, Dialog, Loading, SwipeCell,
  Grid, GridItem, Progress, Circle, Tabs, Tab, Divider
]

vantComponents.forEach(component => {
  app.use(component)
})

app.use(createPinia())
app.use(router)

app.mount('#app')
