<template>
  <div class="page-container">
    <van-nav-bar
      title="新增记录"
      left-text="返回"
      left-arrow
      @click-left="onClickLeft"
      fixed
      placeholder
    />
    
    <div class="form-container">
      <van-form @submit="onSubmit">
        <!-- 比赛日期 -->
        <van-cell-group inset>
          <van-field
            v-model="form.date"
            is-link
            readonly
            name="date"
            label="比赛日期"
            placeholder="请选择日期"
            @click="showDatePicker = true"
            :rules="[{ required: true, message: '请选择日期' }]"
          />
        </van-cell-group>
        
        <!-- 比赛信息 -->
        <van-cell-group inset>
          <van-field
            v-model="form.matchName"
            name="matchName"
            label="比赛名称"
            placeholder="如：英超 曼联 vs 利物浦"
            :rules="[{ required: true, message: '请输入比赛名称' }]"
          />
          <van-field
            v-model="form.plan"
            is-link
            readonly
            name="plan"
            label="投注方案"
            placeholder="请选择方案"
            @click="showPlanPicker = true"
            :rules="[{ required: true, message: '请选择方案' }]"
          />
        </van-cell-group>
        
        <!-- 投注金额 -->
        <van-cell-group inset>
          <van-field
            v-model="form.amount"
            name="amount"
            label="投注金额"
            type="number"
            placeholder="请输入金额"
            :rules="[{ required: true, message: '请输入金额' }]"
          >
            <template #right-icon>
              <span class="unit">元</span>
            </template>
          </van-field>
          
          <!-- 快捷金额 -->
          <div class="quick-amount">
            <span
              v-for="amt in quickAmounts"
              :key="amt"
              :class="['amount-tag', form.amount == amt ? 'active' : '']"
              @click="form.amount = amt"
            >
              ¥{{ amt }}
            </span>
          </div>
        </van-cell-group>
        
        <!-- 结果状态 -->
        <van-cell-group inset>
          <van-field
            v-model="resultText"
            is-link
            readonly
            name="result"
            label="结果状态"
            placeholder="请选择结果"
            @click="showResultPicker = true"
          />
          
          <!-- 中奖金额（仅中奖时显示） -->
          <van-field
            v-if="form.result === 'win'"
            v-model="form.winAmount"
            name="winAmount"
            label="中奖金额"
            type="number"
            placeholder="请输入中奖金额"
            :rules="[{ required: true, message: '请输入中奖金额' }]"
          >
            <template #right-icon>
              <span class="unit">元</span>
            </template>
          </van-field>
        </van-cell-group>
        
        <!-- 备注 -->
        <van-cell-group inset>
          <van-field
            v-model="form.remark"
            name="remark"
            label="备注"
            type="textarea"
            placeholder="可选：添加备注信息"
            rows="2"
            autosize
          />
        </van-cell-group>
        
        <!-- 提交按钮 -->
        <div class="submit-area">
          <van-button round block type="primary" native-type="submit" size="large">
            保存记录
          </van-button>
        </div>
      </van-form>
    </div>
    
    <!-- 日期选择器 -->
    <van-popup v-model:show="showDatePicker" position="bottom">
      <van-datetime-picker
        v-model="currentDate"
        type="date"
        title="选择日期"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
    
    <!-- 方案选择器 -->
    <van-popup v-model:show="showPlanPicker" position="bottom">
      <van-picker
        :columns="planColumns"
        title="选择方案"
        @confirm="onPlanConfirm"
        @cancel="showPlanPicker = false"
      />
    </van-popup>
    
    <!-- 结果选择器 -->
    <van-popup v-model:show="showResultPicker" position="bottom">
      <van-picker
        :columns="resultColumns"
        title="选择结果"
        @confirm="onResultConfirm"
        @cancel="showResultPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLedgerStore } from '../stores/ledger'
import { Toast } from 'vant'
import dayjs from 'dayjs'

const router = useRouter()
const ledgerStore = useLedgerStore()

// 表单数据
const form = ref({
  date: dayjs().format('YYYY-MM-DD'),
  matchName: '',
  plan: '',
  amount: '',
  result: 'pending',
  winAmount: '',
  remark: ''
})

// 快捷金额
const quickAmounts = [10, 20, 50, 100, 200, 500]

// 选择器显示状态
const showDatePicker = ref(false)
const showPlanPicker = ref(false)
const showResultPicker = ref(false)

// 日期选择器
const currentDate = ref(new Date())
const minDate = new Date(2024, 0, 1)
const maxDate = new Date()

// 方案选项
const planColumns = [
  { text: '1/3球', value: '1/3球' },
  { text: '2/3球', value: '2/3球' },
  { text: '3/4球', value: '3/4球' },
  { text: '其他', value: '其他' }
]

// 结果选项
const resultColumns = [
  { text: '待开奖', value: 'pending' },
  { text: '中奖', value: 'win' },
  { text: '未中', value: 'loss' }
]

// 结果显示文本
const resultText = computed(() => {
  const map = { pending: '待开奖', win: '中奖', loss: '未中' }
  return map[form.value.result] || '待开奖'
})

const onClickLeft = () => {
  router.back()
}

const onDateConfirm = (value) => {
  form.value.date = dayjs(value).format('YYYY-MM-DD')
  showDatePicker.value = false
}

const onPlanConfirm = ({ selectedOptions }) => {
  form.value.plan = selectedOptions[0].value
  showPlanPicker.value = false
}

const onResultConfirm = ({ selectedOptions }) => {
  form.value.result = selectedOptions[0].value
  showResultPicker.value = false
}

const onSubmit = () => {
  // 构建记录对象
  const record = {
    date: form.value.date,
    matchName: form.value.matchName,
    plan: form.value.plan,
    amount: parseFloat(form.value.amount),
    result: form.value.result,
    winAmount: form.value.result === 'win' ? parseFloat(form.value.winAmount) : 0,
    remark: form.value.remark,
    status: form.value.result === 'pending' ? 'pending' : 'settled'
  }
  
  // 保存记录
  ledgerStore.addRecord(record)
  
  Toast.success('保存成功')
  
  // 返回记账页面
  setTimeout(() => {
    router.push('/ledger')
  }, 500)
}
</script>

<style lang="scss" scoped>
.form-container {
  padding: 12px 0;
}

.van-cell-group {
  margin-bottom: 12px;
}

.unit {
  color: var(--xlm-text-muted);
  font-size: 14px;
}

.quick-amount {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  background: white;
  
  .amount-tag {
    padding: 6px 14px;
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

.submit-area {
  padding: 24px 16px;
}
</style>
