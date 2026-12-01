<!--
  app-switch —— 开关（UI Kit，可移植）。

  自绘轨道 + 圆点，不依赖 uview / 原生 switch，尺寸与主色走项目 token；
  另一个项目只改顶部 CSS 变量即可换肤。

  props：
    modelValue  是否打开
    disabled    禁用
  events：
    update:modelValue / change(boolean)

  依赖：无

  用法：
    <app-switch v-model="form.enabled" />
    <app-switch v-model="form.enabled" :disabled="true" />
-->
<template>
  <view
    class="app-switch"
    :class="{ 'app-switch--on': modelValue, 'app-switch--disabled': disabled }"
    @click="toggle"
  >
    <view class="app-switch__knob"></view>
  </view>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'change']);

function toggle() {
  if (props.disabled) return;
  const next = !props.modelValue;
  emit('update:modelValue', next);
  emit('change', next);
}
</script>

<style lang="scss" scoped>
.app-switch {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-switch-width: 88rpx;
  --app-switch-height: 48rpx;
  --app-switch-knob: 40rpx;
  --app-switch-off-bg: #{$border-color};
  --app-switch-on-start: #{$color-primary};
  --app-switch-on-end: #{$color-primary-dark};
  --app-switch-knob-color: #{$bg-card};
  --app-switch-knob-shadow: 0 2rpx 6rpx rgba(16, 60, 45, 0.18);
  // ------------------------------------
  position: relative;
  width: var(--app-switch-width);
  height: var(--app-switch-height);
  flex-shrink: 0;
  border-radius: $rd-pill;
  background-color: var(--app-switch-off-bg);
  transition: background-color $duration-fast $ease-standard;
}

.app-switch--on {
  background: linear-gradient(135deg, var(--app-switch-on-start), var(--app-switch-on-end));
}

.app-switch__knob {
  position: absolute;
  top: 4rpx;
  left: 4rpx;
  width: var(--app-switch-knob);
  height: var(--app-switch-knob);
  border-radius: 50%;
  background-color: var(--app-switch-knob-color);
  box-shadow: var(--app-switch-knob-shadow);
  transition: transform $duration-fast $ease-standard;
}

.app-switch--on .app-switch__knob {
  transform: translateX(calc(var(--app-switch-width) - var(--app-switch-knob) - 8rpx));
}

.app-switch--disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>