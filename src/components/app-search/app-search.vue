<!--
  app-search —— 搜索框（UI Kit，可移植）。

  两种形态共用一套外壳与光学口径：
  · readonly  首页入口：不可输入，整块可点（emit tap），右侧可带语音图标；
  · editable  检索页：原生 input（v-model），聚焦出主色描边 + 柔光环，可带清空/语音。

  props：
    modelValue    v-model 值（editable 生效）
    readonly      只读入口形态
    placeholder   占位文案（业务文案由页面传，组件内不写死）
    size          sm（78rpx）| md（88rpx，默认）
    clearable     editable 且有关键词时显示清空键
    mic           是否显示语音图标
    confirmType   键盘右下角文案（默认 search）
    maxlength     最大长度（默认 -1 不限）
    disabled      禁用

  events：
    update:modelValue  输入变化
    tap                 readonly 形态被点击（整块入口）
    confirm            键盘确认（带回当前值）
    clear              点击清空
    mic                点击语音图标
    focus / blur       输入框聚焦态

  依赖：app-icon

  用法：
    <!-- 首页入口 -->
    <app-search readonly size="sm" placeholder="描述故障现象" mic @tap="goSearch" @mic="goSearch" />
    <!-- 检索页 -->
    <app-search v-model="keyword" placeholder="描述故障现象" clearable mic
                @confirm="runSearch" @clear="runSearch" @mic="voice" />
-->
<template>
  <view
    class="app-search"
    :class="[
      readonly ? 'app-search--readonly' : 'app-search--editable',
      `app-search--${size}`,
      {
        'app-search--focus': focused,
        'app-search--disabled': disabled
      }
    ]"
    :hover-class="readonly && !disabled ? 'app-search--hover' : 'none'"
    @click="onRootClick"
  >
    <view class="app-search__icon">
      <app-icon name="search" :size="18" color="var(--app-search-icon)" />
    </view>

    <input
      v-if="!readonly"
      class="app-search__input"
      :value="modelValue"
      :placeholder="placeholder"
      placeholder-class="app-search__ph"
      :confirm-type="confirmType"
      :maxlength="maxlength"
      :disabled="disabled"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @confirm="onConfirm"
    />
    <text v-else class="app-search__placeholder">{{ placeholder }}</text>

    <view v-if="clearable && !readonly && modelValue" class="app-search__clear" @click.stop="onClear">
      <app-icon name="close-circle" :size="16" color="var(--app-search-clear)" />
    </view>
    <view v-if="mic" class="app-search__mic" @click.stop="onMic">
      <app-icon name="mic" :size="18" color="var(--app-search-mic)" />
    </view>

    <slot name="trailing" />
  </view>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  readonly: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  size: { type: String, default: 'md' }, // sm | md
  clearable: { type: Boolean, default: false },
  mic: { type: Boolean, default: false },
  confirmType: { type: String, default: 'search' },
  maxlength: { type: Number, default: -1 },
  disabled: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'input', 'tap', 'confirm', 'clear', 'mic', 'focus', 'blur']);

const focused = ref(false);

function onRootClick(event) {
  if (!props.readonly || props.disabled) return;
  emit('tap', event);
}

function onInput(event) {
  emit('update:modelValue', event.detail.value);
  emit('input', event);
}

function onConfirm(event) {
  emit('confirm', event.detail.value);
}

function onFocus(event) {
  focused.value = true;
  emit('focus', event);
}

function onBlur(event) {
  focused.value = false;
  emit('blur', event);
}

function onClear() {
  // 禁用档输入框不可改，清空/语音同样要吞掉（否则 disabled 时值仍能被清掉）
  if (props.disabled) return;
  emit('update:modelValue', '');
  emit('clear');
}

function onMic() {
  if (props.disabled) return;
  emit('mic');
}
</script>

<style lang="scss" scoped>
.app-search {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-search-bg: #{$bg-card};
  --app-search-border: #{$border-color};
  --app-search-border-focus: #{$color-primary};
  --app-search-focus-ring: #{$color-primary-light};
  --app-search-radius: #{$rd-chip};
  --app-search-icon: #{$text-sub};
  --app-search-mic: #{$color-primary-dark};
  --app-search-clear: #{$text-muted};
  --app-search-placeholder: #{$text-sub};
  --app-search-text: #{$text-title};
  --app-search-padding-x: #{$sp-3};
  // ------------------------------------
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  padding: 0 var(--app-search-padding-x);
  background-color: var(--app-search-bg);
  border: 1rpx solid var(--app-search-border);
  border-radius: var(--app-search-radius);
}

/* 尺寸：sm 沿用首页的 78rpx 矮档，md 为检索页 88rpx */
.app-search--sm {
  height: 78rpx;
  --app-search-padding-x: 22rpx;
}

.app-search--md {
  height: 88rpx;
}

.app-search--focus {
  border-color: var(--app-search-border-focus);
  box-shadow: 0 0 0 6rpx var(--app-search-focus-ring);
}

.app-search--hover {
  border-color: var(--app-search-border-focus);
}

.app-search--disabled {
  opacity: 0.55;
}

.app-search__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.app-search__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  margin: 0 $sp-2;
  padding: 0;
  border: 0;
  outline: none;
  background-color: transparent;
  font-family: inherit;
  font-size: $fs-body;
  color: var(--app-search-text);
}

/* readonly 占位文案：字号/颜色与 editable 的 input 一致，保证两种形态同高同观感 */
.app-search__placeholder {
  flex: 1;
  min-width: 0;
  margin: 0 $sp-2;
  font-size: $fs-body;
  color: var(--app-search-placeholder);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-search__clear,
.app-search__mic {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.app-search__clear {
  margin-right: $sp-1;
}

.app-search__mic {
  margin-left: $sp-2;
}
</style>

<style lang="scss">
/* 非 scoped：小程序原生输入框只认全局 placeholder-class，页面/组件的 scoped 类加不上去 */
.app-search__ph {
  color: $text-muted;
}
</style>