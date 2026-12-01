<!--
  app-slider —— 滑块（UI Kit，可移植）。

  包装原生 <slider>：保留原生拖动手感，颜色/圆点对齐项目主色；
  右侧可显示当前值。原生 slider 的 color prop 只收字符串，故颜色走 props，
  默认值取 config/theme.js（theme.scss 的 JS 镜像）——换肤只改 theme 两处，本组件自动跟色。

  ⚠️ 依赖例外（已登记 ui-kit.md §1）：import config/theme.js。
     原生 slider 色 prop 只收字符串，UI Kit 零依赖契约下拿不到 SCSS token；
     与 app-icon 依赖 u-icon 同理，是唯一色值适配点，不引入其它 config 依赖。

  props：
    modelValue   当前值
    min/max/step 范围与步进
    disabled     禁用
    showValue    是否显示右侧数值（默认 true）
    unit         数值单位（如 % / kg）
    activeColor  已选轨道色
    backgroundColor 未选轨道色
    blockColor   圆点色
    blockSize    圆点尺寸（px）
  events：
    update:modelValue / change(value) / changing(value)

  依赖：config/theme.js（登记例外，见上）；其余无（原生 slider）

  用法：
    <app-slider v-model="form.level" :min="0" :max="100" unit="%" />
-->
<template>
  <view class="app-slider" :class="{ 'app-slider--disabled': disabled }">
    <slider
      class="app-slider__native"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :activeColor="activeColor"
      :backgroundColor="backgroundColor"
      :blockColor="blockColor"
      :blockSize="blockSize"
      @changing="onChanging"
      @change="onChange"
    />
    <text v-if="showValue" class="app-slider__value">{{ displayValue }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue';
import { theme } from '@/config/theme';

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: { type: Boolean, default: false },
  showValue: { type: Boolean, default: true },
  unit: { type: String, default: '' },
  // 原生 slider 只收字符串色值；默认取 theme.js（theme.scss 的 JS 镜像），换肤自动跟色
  activeColor: { type: String, default: theme.primary },
  backgroundColor: { type: String, default: theme.primaryLight },
  blockColor: { type: String, default: theme.textInverse },
  blockSize: { type: Number, default: 20 }
});

const emit = defineEmits(['update:modelValue', 'change', 'changing']);

const displayValue = computed(() => `${props.modelValue}${props.unit}`);

function onChanging(event) {
  // 拖动中只发 changing，不回写 v-model：原生滑块拖动时再改 value 容易回弹/抖动
  emit('changing', event.detail.value);
}

function onChange(event) {
  const value = event.detail.value;
  emit('update:modelValue', value);
  emit('change', value);
}
</script>

<style lang="scss" scoped>
.app-slider {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-slider-value-color: #{$text-title};
  --app-slider-value-width: 80rpx;
  // ------------------------------------
  display: flex;
  align-items: center;
  width: 100%;
}

.app-slider__native {
  flex: 1;
  min-width: 0;
  margin: 0;
}

.app-slider__value {
  flex-shrink: 0;
  min-width: var(--app-slider-value-width);
  margin-left: $sp-2;
  text-align: right;
  font-size: $fs-caption;
  font-weight: $fw-semibold;
  color: var(--app-slider-value-color);
  font-variant-numeric: tabular-nums;
}

.app-slider--disabled {
  opacity: 0.5;
}
</style>