<!--
  app-button —— 通用按钮（UI Kit，可移植）。

  吸收原 app-cta（主 CTA + loading）与 scaffold .btn 的常见档位，收敛成一套：
  · 变体：primary / ghost / soft / danger / default
  · 尺寸：sm / md / lg（默认 md，64rpx，与旧 .btn 同高）
  · loading：行内转圈 + 吞点击；disabled：原生禁用；block：满宽
  · openType：原生 button 的 open-type 透传（getPhoneNumber / share / contact …）
  · icon 具名插槽：图标在文案左侧（用 <app-icon>）

  ⚠️ 根节点是原生 <button>：open-type 能力只有原生按钮才有；
     组件已清掉原生按钮的边框、外边距与背景，视觉完全由本组件接管。
  ⚠️ 类名与间距：外距（margin）不进组件，由调用方挂在宿主上（class 会透传到根节点）。

  props：
    variant  primary | ghost | soft | danger | default
    size     sm | md | lg
    block    是否满宽
    loading  加载中（显示转圈并吞点击）
    disabled 禁用
    openType 原生 open-type，空字符串 = 不传

  events：
    tap      点击（loading / disabled 时不发）
    open-type 相关事件（getphonenumber / getuserinfo / opensetting / contact /
    chooseavatar / error / launchapp / agreeprivacyauthorization）已在根 button 上显式转发

  依赖：无（图标走 icon 插槽 + app-icon）

  用法：
    <app-button variant="primary" @tap="submit">提交</app-button>
    <app-button variant="danger" block :loading="submitting" @tap="logout">退出登录</app-button>
    <app-button open-type="getPhoneNumber" @getphonenumber="onPhone">
      <template #icon><app-icon name="phone" /></template>
      手机号登录
    </app-button>
-->
<template>
  <button
    class="app-button"
    :class="[
      `app-button--${variant}`,
      `app-button--${size}`,
      {
        'app-button--block': block,
        'app-button--loading': loading,
        'app-button--disabled': disabled
      }
    ]"
    :open-type="openType || undefined"
    :disabled="disabled"
    :hover-class="disabled || loading ? 'none' : 'app-button--hover'"
    @tap="onTap"
    @getphonenumber="event => emit('getphonenumber', event)"
    @getuserinfo="event => emit('getuserinfo', event)"
    @opensetting="event => emit('opensetting', event)"
    @contact="event => emit('contact', event)"
    @chooseavatar="event => emit('chooseavatar', event)"
    @error="event => emit('error', event)"
    @launchapp="event => emit('launchapp', event)"
    @agreeprivacyauthorization="event => emit('agreeprivacyauthorization', event)"
  >
    <view v-if="loading" class="app-button__spinner"></view>
    <view v-if="$slots.icon" class="app-button__icon">
      <slot name="icon" />
    </view>
    <view class="app-button__label">
      <slot />
    </view>
  </button>
</template>

<script setup>
const props = defineProps({
  variant: { type: String, default: 'primary' }, // primary | ghost | soft | danger | default
  size: { type: String, default: 'md' }, // sm | md | lg
  block: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  // 空字符串 = 不设置 open-type；原生透传
  openType: { type: String, default: '' }
});

// defineEmits 会提升到 setup 外，不能引用本地变量，故事件名必须内联
const emit = defineEmits([
  'tap',
  'getphonenumber',
  'getuserinfo',
  'opensetting',
  'contact',
  'chooseavatar',
  'error',
  'launchapp',
  'agreeprivacyauthorization'
]);

function onTap(event) {
  // in-flight / 禁用期间吞掉点击（原生 disabled 之外的双保险）
  if (props.disabled || props.loading) return;
  emit('tap', event);
}
</script>

<style lang="scss" scoped>
.app-button {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-button-radius: #{$rd-button};
  --app-button-height: 64rpx;
  --app-button-padding-x: #{$sp-4};
  --app-button-font-size: #{$fs-body};
  --app-button-font-weight: #{$fw-medium};
  --app-button-primary-start: #{$color-primary};
  --app-button-primary-end: #{$color-primary-dark};
  --app-button-primary-text: #{$text-inverse};
  --app-button-ghost-bg: #{$bg-card};
  --app-button-ghost-border: #{$border-color};
  --app-button-ghost-text: #{$text-sub};
  --app-button-soft-bg: #{$color-primary-light};
  --app-button-soft-text: #{$color-primary-dark};
  --app-button-default-bg: #{$bg-hover};
  --app-button-default-text: #{$text-main};
  --app-button-danger-bg: #{$color-danger-light};
  --app-button-danger-text: #{$color-danger};
  // ------------------------------------
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: var(--app-button-height);
  margin: 0;
  padding: 0 var(--app-button-padding-x);
  border: none;
  border-radius: var(--app-button-radius);
  background: transparent;
  font-family: inherit;
  font-size: var(--app-button-font-size);
  font-weight: var(--app-button-font-weight);
  line-height: 1;
  color: var(--app-button-default-text);
}

/* 原生 button 的 ::after 边框必须清掉 */
.app-button::after {
  border: none;
}

/* ---------------- 尺寸 ---------------- */

.app-button--sm {
  --app-button-height: 52rpx;
  --app-button-radius: #{$rd-tag};
  --app-button-padding-x: #{$sp-3};
  --app-button-font-size: #{$fs-caption};
}

.app-button--md {
  --app-button-height: 64rpx;
}

.app-button--lg {
  --app-button-height: 88rpx;
  --app-button-padding-x: #{$sp-6};
  --app-button-font-size: #{$fs-cta};
  --app-button-font-weight: #{$fw-semibold};
}

/* ---------------- 变体 ---------------- */

.app-button--primary {
  background: linear-gradient(135deg, var(--app-button-primary-start), var(--app-button-primary-end));
  color: var(--app-button-primary-text);
  font-weight: $fw-semibold;
}

.app-button--ghost {
  background-color: var(--app-button-ghost-bg);
  box-shadow: inset 0 0 0 1rpx var(--app-button-ghost-border);
  color: var(--app-button-ghost-text);
}

.app-button--soft {
  background-color: var(--app-button-soft-bg);
  color: var(--app-button-soft-text);
  font-weight: $fw-medium;
}

.app-button--default {
  background-color: var(--app-button-default-bg);
  color: var(--app-button-default-text);
}

.app-button--danger {
  background-color: var(--app-button-danger-bg);
  color: var(--app-button-danger-text);
  font-weight: $fw-medium;
}

/* ---------------- 状态 ---------------- */

.app-button--hover {
  opacity: 0.86;
}

.app-button--disabled {
  opacity: 0.5;
  pointer-events: none;
}

.app-button--loading {
  pointer-events: none;
  opacity: 0.85;
}

.app-button--block {
  width: 100%;
}

/* ---------------- 内容 ---------------- */

.app-button__label {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  white-space: nowrap;
}

.app-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: $sp-1;
  flex-shrink: 0;
}

/* 行内转圈：颜色跟随按钮文字（currentColor），换变体不用改 */
.app-button__spinner {
  width: 26rpx;
  height: 26rpx;
  margin-right: $sp-2;
  border: 3rpx solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  opacity: 0.8;
  animation: app-button-spin 0.7s linear infinite;
}

@keyframes app-button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>