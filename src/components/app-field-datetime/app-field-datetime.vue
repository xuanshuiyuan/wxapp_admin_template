<!--
  app-field-datetime —— 日期 / 时间字段控件（UI Kit，可移植）。

  用原生 <picker>，不用 u-datetime-picker 弹层：
  · mode=date      一个日期 picker；
  · mode=time      一个时间 picker；
  · mode=datetime  日期 + 时间两个原生 picker 组合（不叠弹层）。

  props：
    modelValue   值：date=YYYY-MM-DD / time=HH:mm / datetime=YYYY-MM-DD HH:mm
    mode         date | time | datetime（默认 date）
    min / max    可选范围；datetime 用 `日期 时间` 形式，组件会拆给两个 picker
    placeholder  空值占位

  events：
    update:modelValue

  依赖：app-icon / app-chevron

  用法：
    <app-field-datetime v-model="draft" mode="date" />
    <app-field-datetime v-model="draft" mode="datetime" placeholder="请选择" />
-->
<template>
  <view class="app-field-datetime">
    <view v-if="showDate" class="app-field-datetime__cell">
      <picker
        mode="date"
        :value="datePart"
        :start="dateMin"
        :end="dateMax"
        @change="onDateChange"
      >
        <view class="app-field-datetime__box" hover-class="app-field-datetime__box--hover">
          <app-icon name="calendar" :size="16" color="var(--app-field-datetime-icon)" />
          <text
            class="app-field-datetime__value"
            :class="{ 'app-field-datetime__value--ph': !datePart }"
          >
            {{ datePart || placeholder || '选择日期' }}
          </text>
          <app-chevron direction="down" class="app-field-datetime__arrow" />
        </view>
      </picker>
    </view>

    <view v-if="showTime" class="app-field-datetime__cell">
      <picker
        mode="time"
        :value="timePart"
        :start="timeMin"
        :end="timeMax"
        @change="onTimeChange"
      >
        <view class="app-field-datetime__box" hover-class="app-field-datetime__box--hover">
          <app-icon name="clock" :size="16" color="var(--app-field-datetime-icon)" />
          <text
            class="app-field-datetime__value"
            :class="{ 'app-field-datetime__value--ph': !timePart }"
          >
            {{ timePart || placeholder || '选择时间' }}
          </text>
          <app-chevron direction="down" class="app-field-datetime__arrow" />
        </view>
      </picker>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  mode: { type: String, default: 'date' }, // date | time | datetime
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  placeholder: { type: String, default: '' }
});

const emit = defineEmits(['update:modelValue']);

const showDate = computed(() => props.mode === 'date' || props.mode === 'datetime');
const showTime = computed(() => props.mode === 'time' || props.mode === 'datetime');

const parts = computed(() => {
  const raw = String(props.modelValue || '');
  if (props.mode === 'time') return { date: '', time: raw };
  if (props.mode === 'date') return { date: raw, time: '' };
  const [date = '', time = ''] = raw.split(' ');
  return { date, time };
});

const datePart = computed(() => parts.value.date);
const timePart = computed(() => parts.value.time);

const dateMin = computed(() => (props.mode === 'time' ? '' : String(props.min || '').split(' ')[0]));
const dateMax = computed(() => (props.mode === 'time' ? '' : String(props.max || '').split(' ')[0]));
const timeMin = computed(() => {
  if (props.mode === 'date') return '';
  if (props.mode === 'time') return props.min || '';
  return String(props.min || '').split(' ')[1] || '';
});
const timeMax = computed(() => {
  if (props.mode === 'date') return '';
  if (props.mode === 'time') return props.max || '';
  return String(props.max || '').split(' ')[1] || '';
});

function today() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function onDateChange(event) {
  const date = event.detail.value;
  if (props.mode === 'date') {
    emit('update:modelValue', date);
    return;
  }
  // datetime：补齐时间部分，保证模型是完整串
  emit('update:modelValue', `${date} ${timePart.value || '00:00'}`);
}

function onTimeChange(event) {
  const time = event.detail.value;
  if (props.mode === 'time') {
    emit('update:modelValue', time);
    return;
  }
  emit('update:modelValue', `${datePart.value || today()} ${time}`);
}
</script>

<style lang="scss" scoped>
.app-field-datetime {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-field-datetime-bg: #{$bg-card};
  --app-field-datetime-border: #{$border-color};
  --app-field-datetime-radius: #{$rd-chip};
  --app-field-datetime-icon: #{$text-muted};
  --app-field-datetime-text: #{$text-title};
  --app-field-datetime-ph: #{$text-muted};
  --app-field-datetime-arrow: #{$text-muted};
  // ------------------------------------
  display: flex;
  width: 100%;
}

.app-field-datetime__cell {
  flex: 1;
  min-width: 0;
}

/* 两个 picker 并列时用外边距造间距（不依赖 flex gap） */
.app-field-datetime__cell + .app-field-datetime__cell {
  margin-left: $sp-2;
}

.app-field-datetime__box {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: 88rpx;
  padding: 0 $sp-3;
  border: 1rpx solid var(--app-field-datetime-border);
  border-radius: var(--app-field-datetime-radius);
  background-color: var(--app-field-datetime-bg);
}

.app-field-datetime__box--hover {
  background-color: $bg-hover;
}

.app-field-datetime__value {
  flex: 1;
  min-width: 0;
  margin-left: $sp-2;
  font-size: $fs-body;
  color: var(--app-field-datetime-text);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-field-datetime__value--ph {
  color: var(--app-field-datetime-ph);
}

.app-field-datetime__arrow {
  flex-shrink: 0;
  font-size: $fs-caption;
  color: var(--app-field-datetime-arrow);
}
</style>