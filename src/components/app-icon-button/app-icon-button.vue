<!--
  app-icon-button —— 圆形图标按钮（UI Kit，可移植）。

  用于语音、发送、清空这类「只有一个图标」的热区。视觉尺寸/底色由变体决定，
  图标默认走 app-icon（可移植的图标适配层），也可用默认插槽换成任意内容。

  props：
    icon      图标名（走 app-icon）
    iconSize  图标字号（px，默认 18）
    variant   plain（透明底，默认）| soft（主色浅底）| primary（主色渐变）| danger
    size      sm（56rpx）| md（72rpx，默认）| lg（88rpx）
    disabled  禁用
    openType  原生 open-type，空字符串 = 不传

  events：
    tap       点击（disabled 时不发）
    open-type 相关事件已在根 button 上显式转发（getphonenumber / getuserinfo /
    opensetting / contact / chooseavatar / error / launchapp / agreeprivacyauthorization）

  依赖：app-icon

  用法：
    <app-icon-button icon="arrow-right" variant="primary" @tap="send" />
    <app-icon-button icon="mic" size="sm" variant="soft" @tap="voice" />
-->
<template>
  <button
    class="app-icon-button"
    :class="[`app-icon-button--${variant}`, `app-icon-button--${size}`, { 'app-icon-button--disabled': disabled }]"
    :open-type="openType || undefined"
    :disabled="disabled"
    :hover-class="disabled ? 'none' : 'app-icon-button--hover'"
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
    <slot>
      <app-icon :name="icon" :size="iconSize" color="var(--app-icon-button-icon-color)" />
    </slot>
  </button>
</template>

<script setup>
const props = defineProps({
  icon: { type: String, default: '' },
  iconSize: { type: [String, Number], default: 18 },
  variant: { type: String, default: 'plain' }, // plain | soft | primary | danger
  size: { type: String, default: 'md' }, // sm | md | lg
  disabled: { type: Boolean, default: false },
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
  if (props.disabled) return;
  emit('tap', event);
}
</script>

<style lang="scss" scoped>
.app-icon-button {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-icon-button-size: 72rpx;
  --app-icon-button-radius: 50%;
  --app-icon-button-color: #{$text-sub};
  --app-icon-button-icon-color: #{$text-sub};
  --app-icon-button-bg: transparent;
  --app-icon-button-soft-bg: #{$color-primary-light};
  --app-icon-button-soft-color: #{$color-primary-dark};
  --app-icon-button-primary-start: #{$color-primary};
  --app-icon-button-primary-end: #{$color-primary-dark};
  --app-icon-button-primary-color: #{$text-inverse};
  --app-icon-button-danger-bg: #{$color-danger-light};
  --app-icon-button-danger-color: #{$color-danger};
  // ------------------------------------
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--app-icon-button-size);
  height: var(--app-icon-button-size);
  flex-shrink: 0;
  margin: 0;
  padding: 0;
  border: none;
  border-radius: var(--app-icon-button-radius);
  background: var(--app-icon-button-bg);
  color: var(--app-icon-button-color);
  line-height: 1;
}

.app-icon-button::after {
  border: none;
}

/* ---------------- 尺寸 ---------------- */

.app-icon-button--sm {
  --app-icon-button-size: 56rpx;
}

.app-icon-button--md {
  --app-icon-button-size: 72rpx;
}

.app-icon-button--lg {
  --app-icon-button-size: 88rpx;
}

/* ---------------- 变体 ---------------- */

.app-icon-button--plain {
  background: transparent;
  color: var(--app-icon-button-color);
  --app-icon-button-icon-color: var(--app-icon-button-color);
}

.app-icon-button--soft {
  background-color: var(--app-icon-button-soft-bg);
  color: var(--app-icon-button-soft-color);
  --app-icon-button-icon-color: var(--app-icon-button-soft-color);
}

.app-icon-button--primary {
  background: linear-gradient(145deg, var(--app-icon-button-primary-start), var(--app-icon-button-primary-end));
  color: var(--app-icon-button-primary-color);
  --app-icon-button-icon-color: var(--app-icon-button-primary-color);
  box-shadow: 0 8rpx 16rpx -10rpx rgba($color-primary, 0.7);
}

.app-icon-button--danger {
  background-color: var(--app-icon-button-danger-bg);
  color: var(--app-icon-button-danger-color);
  --app-icon-button-icon-color: var(--app-icon-button-danger-color);
}

/* ---------------- 状态 ---------------- */

.app-icon-button--hover {
  opacity: 0.82;
}

.app-icon-button--disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>