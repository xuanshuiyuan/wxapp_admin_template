<!--
  app-field-text —— 文本字段控件（UI Kit，可移植）。

  编辑层顶部的文本控件：app-input 的 plain 变体 + 可选字数计数 + 可选规则提示。
  单行用 app-input 的 plain 变体；多行用 app-input 默认变体（200rpx 可见边框盒，内部滚动），
  不与键盘抢整页上推。

  props：
    modelValue      v-model 值
    multiline       多行 textarea
    maxlength       最大长度（>0 时显示字数计数；-1 不限）
    placeholder     占位文案（业务文案由页面传）
    autoHeight      多行自增高（默认 false，保持限高 + 内部滚）
    focus           是否聚焦（编辑层动画结束后由页面传 shouldFocus）
    adjustPosition  原生 adjust-position（编辑层默认 false，页面可覆盖）
    hint            输入框下方规则提示（可选）

  events：
    update:modelValue

  依赖：app-input

  用法：
    <app-field-text v-model="draft" :maxlength="60" placeholder="请输入标题" :focus="shouldFocus" />
    <app-field-text v-model="draft" multiline :maxlength="500" placeholder="补充说明" />
-->
<template>
  <view class="app-field-text">
    <app-input
      :model-value="modelValue"
      :variant="multiline ? 'default' : 'plain'"
      :multiline="multiline"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :auto-height="autoHeight"
      :focus="focus"
      :adjust-position="adjustPosition"
      @update:model-value="onInput"
    />

    <view v-if="hint || maxlength > 0" class="app-field-text__foot">
      <text class="app-field-text__hint">{{ hint }}</text>
      <text
        v-if="maxlength > 0"
        class="app-field-text__count"
        :class="{ 'app-field-text__count--max': count >= maxlength }"
      >
        {{ count }}/{{ maxlength }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  multiline: { type: Boolean, default: false },
  maxlength: { type: Number, default: -1 },
  placeholder: { type: String, default: '' },
  autoHeight: { type: Boolean, default: false },
  focus: { type: Boolean, default: false },
  // 编辑层控件在顶部，默认不让系统上推整页
  adjustPosition: { type: Boolean, default: false },
  hint: { type: String, default: '' }
});

const emit = defineEmits(['update:modelValue']);

const count = computed(() => String(props.modelValue || '').length);

function onInput(value) {
  emit('update:modelValue', value);
}
</script>

<style lang="scss" scoped>
.app-field-text {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-field-text-hint-color: #{$text-sub};
  --app-field-text-count-color: #{$text-muted};
  --app-field-text-count-max-color: #{$color-danger};
  // ------------------------------------
  width: 100%;
}

.app-field-text__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $sp-1;
}

.app-field-text__hint {
  flex: 1;
  min-width: 0;
  font-size: $fs-micro;
  line-height: 1.5;
  color: var(--app-field-text-hint-color);
}

.app-field-text__count {
  flex-shrink: 0;
  margin-left: $sp-2;
  font-size: $fs-micro;
  color: var(--app-field-text-count-color);
  font-variant-numeric: tabular-nums;
}

.app-field-text__count--max {
  color: var(--app-field-text-count-max-color);
}
</style>