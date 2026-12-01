<!--
  app-option-list —— 选项卡片列表（UI Kit，可移植）。

  从 app-option-sheet 的选项卡（原 `.os__item`，前缀已迁移）收敛出来，筛选弹层 / 单选抽屉 / 后续字段选择共用：
  · 单选：点击即选中；allowDeselect 时点已选项取消；
  · 多选：点击切换成员，modelValue 为数组；
  · columns=1 为纵向行卡，columns=2 为 2 列网格（筛选弹层用）。

  props：
    options        [{ value, label, desc?, disabled? }]
    modelValue     单选：标量；多选：数组
    multiple       是否多选
    columns        1 | 2（默认 1）
    allowDeselect  单选时点击已选项是否取消（默认 false）

  events：
    update:modelValue / change（新值：单选标量，多选数组）

  依赖：无

  用法：
    <app-option-list :options="options" v-model="value" />
    <app-option-list :options="options" :model-value="arr" multiple :columns="2" @change="onArr" />
-->
<template>
  <view class="app-option-list" :class="`app-option-list--cols-${columns === 2 ? 2 : 1}`">
    <view
      v-for="opt in options"
      :key="String(opt.value)"
      class="app-option-list__item"
      :class="{
        'app-option-list__item--on': isOn(opt.value),
        'app-option-list__item--disabled': opt.disabled
      }"
      hover-class="app-option-list__item--hover"
      :hover-stay-time="120"
      @click="pick(opt)"
    >
      <view class="app-option-list__main">
        <text class="app-option-list__label">{{ opt.label }}</text>
        <text v-if="opt.desc" class="app-option-list__desc">{{ opt.desc }}</text>
      </view>
      <text v-if="isOn(opt.value)" class="app-option-list__tick">✓</text>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  options: { type: Array, default: () => [] },
  modelValue: { type: [String, Number, Array], default: '' },
  multiple: { type: Boolean, default: false },
  columns: { type: Number, default: 1 }, // 1 | 2
  allowDeselect: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'change']);

// 严格相等：value 为 0 / 空串这类 falsy 值也能正确高亮
function isOn(value) {
  if (props.multiple) {
    return Array.isArray(props.modelValue) && props.modelValue.includes(value);
  }
  return props.modelValue === value;
}

function emitValue(value) {
  emit('update:modelValue', value);
  emit('change', value);
}

function pick(opt) {
  if (opt.disabled) return;
  const value = opt.value;

  if (props.multiple) {
    const current = Array.isArray(props.modelValue) ? [...props.modelValue] : [];
    const index = current.indexOf(value);
    if (index >= 0) current.splice(index, 1);
    else current.push(value);
    emitValue(current);
    return;
  }

  // 单选：allowDeselect 时再点一次取消；空值统一用 ''
  if (props.allowDeselect && props.modelValue === value) {
    emitValue('');
    return;
  }
  emitValue(value);
}
</script>

<style lang="scss" scoped>
.app-option-list {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-option-list-row-gap: #{$sp-3};
  --app-option-list-grid-gap-x: #{$sp-1};
  --app-option-list-grid-gap-y: #{$sp-2};
  --app-option-list-item-bg: #{$bg-fill-chip};
  --app-option-list-item-radius: #{$rd-chip};
  --app-option-list-item-color: #{$text-title};
  --app-option-list-item-pad-y: #{$sp-4};
  --app-option-list-item-pad-x: #{$sp-3};
  --app-option-list-on-bg: #{$color-primary-light};
  --app-option-list-on-ring: #{$color-primary};
  --app-option-list-on-color: #{$color-primary-dark};
  --app-option-list-tick-color: #{$color-primary-dark};
  --app-option-list-desc-color: #{$text-sub};
  // ------------------------------------
  display: flex;
  flex-wrap: wrap;
}

.app-option-list__item {
  position: relative;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--app-option-list-item-pad-y) var(--app-option-list-item-pad-x);
  border-radius: var(--app-option-list-item-radius);
  background-color: var(--app-option-list-item-bg);
  /* 发丝环走 inset 阴影而不是 border：小程序上 1rpx 边框在圆角底部容易被
     邻行/抗锯齿吃掉，inset 环始终画在盒内 */
  box-shadow: inset 0 0 0 1rpx transparent;
  color: var(--app-option-list-item-color);
}

.app-option-list__item--hover {
  opacity: 0.82;
}

.app-option-list__item--disabled {
  opacity: 0.45;
}

.app-option-list__main {
  flex: 1;
  min-width: 0;
}

.app-option-list__desc {
  display: block;
  margin-top: 2rpx;
  font-size: $fs-micro;
  line-height: 1.4;
  color: var(--app-option-list-desc-color);
  white-space: normal;
}

.app-option-list__item--on {
  background-color: var(--app-option-list-on-bg);
  box-shadow: inset 0 0 0 2rpx var(--app-option-list-on-ring);
}

.app-option-list__label {
  min-width: 0;
  font-size: $fs-body;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-option-list__item--on .app-option-list__label {
  color: var(--app-option-list-on-color);
  font-weight: $fw-semibold;
}

.app-option-list__tick {
  flex-shrink: 0;
  margin-left: $sp-2;
  font-size: $fs-body;
  font-weight: $fw-bold;
  line-height: 1;
  color: var(--app-option-list-tick-color);
}

/* ---------------- 单列：纵向行卡 ---------------- */

.app-option-list--cols-1 .app-option-list__item {
  width: 100%;
  margin-bottom: var(--app-option-list-row-gap);
}

/* ---------------- 双列：2 列网格 ---------------- */

.app-option-list--cols-2 {
  /* 只写左右负边距，避免盖掉父级可能设置的上下 margin */
  margin-left: calc(0rpx - var(--app-option-list-grid-gap-x));
  margin-right: calc(0rpx - var(--app-option-list-grid-gap-x));
}

.app-option-list--cols-2 .app-option-list__item {
  width: calc(50% - var(--app-option-list-grid-gap-x) - var(--app-option-list-grid-gap-x));
  height: 72rpx;
  margin: 0 var(--app-option-list-grid-gap-x) var(--app-option-list-grid-gap-y);
  padding: 0 $sp-3;
  justify-content: center;
}

.app-option-list--cols-2 .app-option-list__main {
  text-align: center;
}

/* 双列卡固定 72rpx 高：desc 只留一行，超出省略，避免多行说明撑破卡片 */
.app-option-list--cols-2 .app-option-list__desc {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-option-list--cols-2 .app-option-list__tick {
  position: absolute;
  right: $sp-2;
  top: 50%;
  margin-left: 0;
  transform: translateY(-50%);
}
</style>