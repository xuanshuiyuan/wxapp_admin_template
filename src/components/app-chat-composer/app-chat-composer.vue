<!--
  app-chat-composer —— 贴底对话输入区（UI Kit，可移植）。

  AI 诊断这类「常驻在 tabbar 之上」的输入条：
  · 复用 app-input 的 composer 变体（不复制输入框样式）；
  · 语音 / 发送按钮默认 app-icon-button，可用同名插槽替换；
  · footer 插槽放免责声明等附加文案。

  ⚠️ 组件**不自带键盘让位**：视口收缩由外层页壳（app-hud-page 的 keyboard-avoid）负责。
     页壳在键盘弹起时向根节点注入 `--app-chat-composer-bottom-gap`，
     本组件只读这个继承变量，把 168rpx 的 tabbar 让位收成 16rpx（贴键盘上沿）；
     独立使用时可继续传 keyboardOpen / bottomGap。
     并透传 adjust-position / focus / blur / keyboardheightchange。
     不要靠页面 class 穿透组件内部改 padding。

  props：
    modelValue      v-model 值
    placeholder     占位文案
    maxlength       最大长度（-1 不限）
    disabled        禁用
    loading         发送中（默认发送按钮换成转圈）
    confirmType     键盘确认键（默认 send）
    showVoice       是否显示语音按钮（默认 true）
    keyboardOpen    键盘是否打开（打开时底部让位收到 16rpx）
    adjustPosition  原生 adjust-position（页面按 useKeyboardOffset.manualOffset 传）
    bottomGap       覆盖底部让位（如内嵌演示传 '0rpx'；默认 168rpx）

  slots：
    voice   语音按钮（默认 app-icon-button plain/sm/mic）
    send    发送按钮（默认 app-icon-button primary/md/arrow-right）
    footer  输入行下方附加内容（免责声明等）

  events：
    update:modelValue / send(value) / voice / focus / blur / confirm / keyboardheightchange

  依赖：app-input / app-icon-button

  用法：
    <app-chat-composer
      v-model="question"
      placeholder="说出故障现象"
      :keyboard-open="keyboardHeight > 0"
      :adjust-position="!manualOffset"
      @send="onSend"
      @confirm="onSend"
    >
      <template #footer><text class="disclaimer">内容由 AI 生成…</text></template>
    </app-chat-composer>
-->
<template>
  <view
    class="app-chat-composer"
    :class="{ 'app-chat-composer--kbd': keyboardOpen }"
    :style="bottomGap ? { '--app-chat-composer-bottom-gap': bottomGap } : null"
  >
    <view class="app-chat-composer__row">
      <view v-if="showVoice" class="app-chat-composer__voice">
        <slot name="voice">
          <app-icon-button
            variant="plain"
            size="sm"
            icon="mic"
            :disabled="disabled"
            @tap="onVoice"
          />
        </slot>
      </view>

      <view class="app-chat-composer__input">
        <app-input
          :model-value="modelValue"
          variant="composer"
          :placeholder="placeholder"
          :maxlength="maxlength"
          :disabled="disabled"
          :confirm-type="confirmType"
          :adjust-position="adjustPosition"
          @update:model-value="onInput"
          @confirm="onConfirm"
          @focus="onFocus"
          @blur="onBlur"
          @keyboardheightchange="onKeyboardHeightChange"
        />
      </view>

      <view class="app-chat-composer__send">
        <slot name="send">
          <view v-if="loading" class="app-chat-composer__loading">
            <view class="app-chat-composer__spinner"></view>
          </view>
          <app-icon-button
            v-else
            variant="primary"
            size="md"
            icon="arrow-right"
            :disabled="disabled"
            @tap="onSend"
          />
        </slot>
      </view>
    </view>

    <slot name="footer" />
  </view>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  placeholder: { type: String, default: '' },
  maxlength: { type: Number, default: -1 },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  confirmType: { type: String, default: 'send' },
  showVoice: { type: Boolean, default: true },
  keyboardOpen: { type: Boolean, default: false },
  adjustPosition: { type: Boolean, default: true },
  bottomGap: { type: String, default: '' }
});

const emit = defineEmits([
  'update:modelValue',
  'send',
  'voice',
  'focus',
  'blur',
  'confirm',
  'keyboardheightchange'
]);

function onInput(value) {
  emit('update:modelValue', value);
}

function onSend() {
  if (props.disabled || props.loading) return;
  emit('send', props.modelValue);
}

function onVoice() {
  if (props.disabled) return;
  emit('voice');
}

function onConfirm(event) {
  // 与 onSend 同门：发送中键盘确认键也要吞掉，避免重复提交
  if (props.disabled || props.loading) return;
  emit('confirm', event);
}

function onFocus(event) {
  emit('focus', event);
}

function onBlur(event) {
  emit('blur', event);
}

function onKeyboardHeightChange(event) {
  emit('keyboardheightchange', event);
}
</script>

<style lang="scss" scoped>
.app-chat-composer {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-chat-composer-bg: #{$bg-card};
  --app-chat-composer-border: #{$divider-color};
  --app-chat-composer-shadow: #{$shadow-bottom-bar};
  --app-chat-composer-gap: #{$sp-2};
  /* 与 app-hud-page 的 --tabbar-clearance 同源：tabbar 112 + FAB 34 + 22 呼吸 = 168；
     在 shell 内会继承 shell 的变量，独立使用/未定义时回落 168rpx。
     ⚠️ 本组件**不声明** --app-chat-composer-bottom-gap 本身：键盘弹起时页壳要在根节点
     覆盖它（168rpx → 16rpx 贴键盘），组件自己声明会把继承值盖掉。 */
  --app-chat-composer-bottom-gap-default: var(--tabbar-clearance, 168rpx);
  --app-chat-composer-bottom-gap-kbd: #{$sp-2};
  // 发送中转圈：深底白字，换项目只改这组变量
  --app-chat-composer-spinner-track: rgba($text-inverse, 0.4);
  --app-chat-composer-spinner-color: #{$text-inverse};
  // ------------------------------------
  flex-shrink: 0;
  padding: $sp-2 $page-padding 0;
  /* 底部让位：外部（页壳 / bottomGap prop）注入优先；否则让 112rpx tabbar 内容高
     + 34rpx FAB 上凸 + 呼吸，键盘弹起时再叠安全区。
     （两行写法：不含 env 的回退在前，再叠安全区） */
  padding-bottom: var(--app-chat-composer-bottom-gap, var(--app-chat-composer-bottom-gap-default));
  padding-bottom: var(--app-chat-composer-bottom-gap, calc(var(--app-chat-composer-bottom-gap-default) + #{$safe-bottom}));
  /* 与页壳 padding 同节奏，键盘弹起/收起不跳帧 */
  transition: padding-bottom 100ms ease-out;
  background-color: var(--app-chat-composer-bg);
  border-top: 1rpx solid var(--app-chat-composer-border);
  box-shadow: var(--app-chat-composer-shadow);
}

/* 键盘打开（独立使用 / 旧调用方传 keyboardOpen）：输入区直接贴键盘上沿 */
.app-chat-composer--kbd {
  padding-bottom: var(--app-chat-composer-bottom-gap-kbd);
}

.app-chat-composer__row {
  display: flex;
  align-items: center;
}

.app-chat-composer__voice {
  flex-shrink: 0;
  margin-right: var(--app-chat-composer-gap);
  display: flex;
  align-items: center;
}

.app-chat-composer__input {
  flex: 1;
  min-width: 0;
}

.app-chat-composer__send {
  flex-shrink: 0;
  margin-left: var(--app-chat-composer-gap);
  display: flex;
  align-items: center;
}

/* 发送中：与默认发送按钮同尺寸的主色圆盘 + 白色转圈 */
.app-chat-composer__loading {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: linear-gradient(145deg, $color-primary, $color-primary-dark);
  box-shadow: 0 8rpx 16rpx -10rpx rgba($color-primary, 0.7);
}

.app-chat-composer__spinner {
  width: 26rpx;
  height: 26rpx;
  border: 3rpx solid var(--app-chat-composer-spinner-track);
  border-top-color: var(--app-chat-composer-spinner-color);
  border-radius: 50%;
  animation: app-chat-composer-spin 0.7s linear infinite;
}

@keyframes app-chat-composer-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>