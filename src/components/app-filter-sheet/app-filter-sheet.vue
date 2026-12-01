<!--
  app-filter-sheet —— 底部筛选弹层（UI Kit，可移植）。

  **原生 fixed 底部层，不依赖 u-popup**：遮罩 / 面板 / 入场动画 / 安全区全部自绘，
  没有输入框，transform 入场动画可放心使用（原生 input 不进弹层）。

  草案语义：打开时从 modelValue 拷一份 draft，选项变更只改 draft；
  点「应用」才把 draft 通过 apply 交给页面，点遮罩/关闭只关不提交。
  每组支持单选/多选，组头显示已选数量，底部显示总已选数量。

  props：
    show         是否显示（v-model:show）
    groups       [{ key, label, multiple, options: [{ value, label }] }]
    modelValue   { [key]: value | value[] }（打开时拷贝成 draft）
    title        标题（默认「筛选条件」）
    subtitle     副标题（可选，业务文案由页面传）
    resetText    重置按钮文案（默认「重置」）
    applyText    应用按钮文案（默认「应用筛选」）
    emptyText    无筛选组时的说明（默认「暂无可筛选条件」）

  events：
    update:show  关闭/应用时通知页面
    apply(value) 应用，value = 新的 { [key]: value | value[] }
    reset        重置（draft 已清空）

  依赖：app-icon / app-option-list / app-button

  用法：
    <app-filter-sheet
      v-model:show="visible"
      :groups="groups"
      :model-value="filterModel"
      @apply="onApply"
    />
-->
<template>
  <view v-if="show" class="app-filter-sheet">
    <view class="app-filter-sheet__mask" @click="close" @touchmove.stop.prevent></view>

    <view class="app-filter-sheet__panel">
      <view class="app-filter-sheet__head">
        <view class="app-filter-sheet__blade"></view>
        <view class="app-filter-sheet__titles">
          <text class="app-filter-sheet__title">{{ title }}</text>
          <text v-if="subtitle" class="app-filter-sheet__subtitle">{{ subtitle }}</text>
        </view>
        <view class="app-filter-sheet__close" @click="close">
          <app-icon name="close" :size="16" color="var(--app-filter-sheet-close-color)" />
        </view>
      </view>

      <scroll-view class="app-filter-sheet__body" scroll-y>
        <view v-for="group in groups" :key="group.key" class="app-filter-sheet__group">
          <view class="app-filter-sheet__group-head">
            <text class="app-filter-sheet__group-title">{{ group.label }}</text>
            <text class="app-filter-sheet__group-hint">{{ groupHint(group) }}</text>
          </view>
          <app-option-list
            :options="group.options || []"
            :model-value="draft[group.key]"
            :multiple="!!group.multiple"
            :columns="2"
            allow-deselect
            @change="value => onGroupChange(group.key, value)"
          />
        </view>

        <view v-if="!groups.length" class="app-filter-sheet__empty">{{ emptyText }}</view>
      </scroll-view>

      <view class="app-filter-sheet__actions">
        <view class="app-filter-sheet__reset">
          <app-button variant="ghost" size="lg" block @tap="onReset">{{ resetText }}</app-button>
        </view>
        <view class="app-filter-sheet__apply">
          <app-button variant="primary" size="lg" block @tap="onApply">
            <text>{{ applyText }}</text>
            <text v-if="draftCount" class="app-filter-sheet__apply-count">· {{ draftCount }}</text>
          </app-button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  groups: { type: Array, default: () => [] },
  modelValue: { type: Object, default: () => ({}) },
  title: { type: String, default: '筛选条件' },
  subtitle: { type: String, default: '' },
  resetText: { type: String, default: '重置' },
  applyText: { type: String, default: '应用筛选' },
  emptyText: { type: String, default: '暂无可筛选条件' }
});

const emit = defineEmits(['update:show', 'apply', 'reset']);

const draft = ref({});

// 浅拷贝 modelValue，数组也要复制：draft 内切换选项不能改到页面对象
function cloneModel(source) {
  const out = {};
  Object.keys(source || {}).forEach(key => {
    const value = source[key];
    out[key] = Array.isArray(value) ? [...value] : value;
  });
  return out;
}

// 每次打开都从页面当前值重新拷贝；关闭时不需要保留 draft
// 入场动画走 CSS keyframes（挂载即播放），不用 JS 切 class：
// nextTick 切 class 在小程序 / H5 上都可能和首帧合并，导致动画不播放。
watch(
  () => props.show,
  show => {
    if (!show) return;
    draft.value = cloneModel(props.modelValue);
  },
  { immediate: true }
);

function groupCount(group) {
  const value = draft.value[group.key];
  if (group.multiple) return Array.isArray(value) ? value.length : 0;
  return value !== '' && value !== null && value !== undefined ? 1 : 0;
}

function groupHint(group) {
  const base = group.multiple ? '多选' : '单选';
  const count = groupCount(group);
  return count ? `${base} · ${count}` : base;
}

const draftCount = computed(() =>
  props.groups.reduce((total, group) => total + groupCount(group), 0)
);

function onGroupChange(key, value) {
  // 始终生成新对象，保证 app-option-list 的 modelValue 是响应式新值
  draft.value = { ...draft.value, [key]: value };
}

function close() {
  emit('update:show', false);
}

function onReset() {
  draft.value = {};
  emit('reset');
}

function onApply() {
  emit('apply', cloneModel(draft.value));
  close();
}
</script>

<style lang="scss" scoped>
.app-filter-sheet {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: $z-popover;
  display: flex;
  align-items: flex-end;
}

.app-filter-sheet__mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: $bg-mask;
  opacity: 1;
  animation: app-filter-sheet-fade $duration-base $ease-standard;
}

@keyframes app-filter-sheet-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.app-filter-sheet__panel {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-filter-sheet-bg: #{$bg-card};
  --app-filter-sheet-radius: #{$rd-card};
  --app-filter-sheet-title-color: #{$text-title};
  --app-filter-sheet-subtitle-color: #{$text-sub};
  --app-filter-sheet-bar-start: #{$color-primary};
  --app-filter-sheet-bar-end: #{$color-primary-dark};
  --app-filter-sheet-group-title: #{$text-title};
  --app-filter-sheet-hint-color: #{$text-muted};
  --app-filter-sheet-divider: #{$divider-color};
  --app-filter-sheet-close-color: #{$text-sub};
  // ------------------------------------
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 84vh;
  background-color: var(--app-filter-sheet-bg);
  border-radius: var(--app-filter-sheet-radius) var(--app-filter-sheet-radius) 0 0;
  transform: translateY(0);
  animation: app-filter-sheet-up $duration-base $ease-standard;
}

@keyframes app-filter-sheet-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

/* ---------------- 头部 ---------------- */

.app-filter-sheet__head {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: $sp-4 $page-padding 0;
}

.app-filter-sheet__blade {
  width: 6rpx;
  height: 32rpx;
  flex-shrink: 0;
  margin-right: 12rpx;
  border-radius: $rd-pill;
  background: linear-gradient(180deg, var(--app-filter-sheet-bar-start), var(--app-filter-sheet-bar-end));
}

.app-filter-sheet__titles {
  flex: 1;
  min-width: 0;
}

.app-filter-sheet__title {
  display: block;
  font-size: $fs-label;
  font-weight: $fw-bold;
  color: var(--app-filter-sheet-title-color);
  line-height: 1.3;
}

.app-filter-sheet__subtitle {
  display: block;
  margin-top: 4rpx;
  font-size: $fs-caption;
  color: var(--app-filter-sheet-subtitle-color);
}

.app-filter-sheet__close {
  width: 56rpx;
  height: 56rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--app-filter-sheet-close-color);
}

/* ---------------- 组内容 ---------------- */

.app-filter-sheet__body {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
  padding: 0 $page-padding;
}

.app-filter-sheet__group {
  margin-top: $sp-4;
}

.app-filter-sheet__group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $sp-2;
}

.app-filter-sheet__group-title {
  position: relative;
  padding-left: $sp-2;
  font-size: $fs-body;
  font-weight: $fw-semibold;
  color: var(--app-filter-sheet-group-title);
  line-height: 1.2;
}

.app-filter-sheet__group-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2rpx;
  bottom: 2rpx;
  width: 6rpx;
  border-radius: $rd-pill;
  background: linear-gradient(180deg, var(--app-filter-sheet-bar-start), var(--app-filter-sheet-bar-end));
}

.app-filter-sheet__group-hint {
  font-size: $fs-micro;
  color: var(--app-filter-sheet-hint-color);
}

.app-filter-sheet__empty {
  padding: $sp-8 0;
  text-align: center;
  font-size: $fs-body;
  color: var(--app-filter-sheet-hint-color);
}

/* ---------------- 底部操作 ---------------- */

.app-filter-sheet__actions {
  display: flex;
  flex-shrink: 0;
  margin-top: $sp-4;
  padding: $sp-4 $page-padding $sp-3;
  /* 两行写法缺一不可：纯 rpx 回退在前，再叠安全区 */
  padding-bottom: $sp-3;
  padding-bottom: calc(#{$sp-3} + #{$safe-bottom});
  border-top: 1rpx solid var(--app-filter-sheet-divider);
}

.app-filter-sheet__reset {
  flex: 1;
  margin-right: $sp-2;
}

.app-filter-sheet__apply {
  flex: 2;
}

.app-filter-sheet__apply-count {
  margin-left: 6rpx;
  font-size: $fs-caption;
  font-weight: $fw-regular;
  opacity: 0.78;
}
</style>