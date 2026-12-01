<!--
  app-filter-chips —— 已选筛选条件 chips（UI Kit，可移植）。

  结构 =「类型 + 值 + 圆形关闭」的可删除芯片 + 末尾虚线「添加条件」芯片。
  业务枚举由 filters 传入，组件内不写死任何业务值。

  props：
    filters    [{ key, typeLabel, label }]
    editable   是否可编辑（默认 true；false 时只展示，无关闭/添加）
    addText    末尾添加芯片文案（默认「添加条件」）

  events：
    remove(key)  点击某个条件芯片（整块可点，删除该条件）
    add          点击「添加条件」

  依赖：app-icon

  用法：
    <app-filter-chips :filters="activeFilters" @remove="removeFilter" @add="openFilter" />
-->
<template>
  <view class="app-filter-chips">
    <view
      v-for="chip in filters"
      :key="chip.key"
      class="app-filter-chips__chip"
      :hover-class="editable ? 'app-filter-chips__chip--hover' : 'none'"
      @click="onChip(chip)"
    >
      <text class="app-filter-chips__type">{{ chip.typeLabel }}</text>
      <text class="app-filter-chips__value">{{ chip.label }}</text>
      <view v-if="editable" class="app-filter-chips__close">
        <app-icon name="close" :size="10" color="var(--app-filter-chips-close-icon)" />
      </view>
    </view>

    <view
      v-if="editable"
      class="app-filter-chips__add"
      hover-class="app-filter-chips__add--hover"
      @click="onAdd"
    >
      <app-icon name="plus" :size="12" color="var(--app-filter-chips-add-icon)" />
      <text class="app-filter-chips__add-text">{{ addText }}</text>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  filters: { type: Array, default: () => [] },
  editable: { type: Boolean, default: true },
  addText: { type: String, default: '添加条件' }
});

const emit = defineEmits(['remove', 'add']);

function onChip(chip) {
  if (!props.editable) return;
  emit('remove', chip.key);
}

function onAdd() {
  emit('add');
}
</script>

<style lang="scss" scoped>
.app-filter-chips {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-filter-chips-gap-x: #{$sp-1-5};
  --app-filter-chips-gap-y: #{$sp-1-5};
  --app-filter-chips-chip-bg: #{$bg-card};
  --app-filter-chips-chip-border: #{$border-color};
  --app-filter-chips-chip-radius: #{$rd-tag};
  --app-filter-chips-chip-shadow: #{$shadow-tab};
  --app-filter-chips-type-color: #{$text-muted};
  --app-filter-chips-value-color: #{$color-primary-dark};
  --app-filter-chips-close-bg: #{$color-primary-light};
  --app-filter-chips-close-icon: #{$color-primary-dark};
  --app-filter-chips-add-border: #{$line-chip};
  --app-filter-chips-add-icon: #{$color-primary-dark};
  --app-filter-chips-add-text: #{$color-primary-dark};
  // ------------------------------------
  display: flex;
  flex-wrap: wrap;
}

.app-filter-chips__chip {
  display: inline-flex;
  align-items: center;
  height: 56rpx;
  margin: 0 var(--app-filter-chips-gap-x) var(--app-filter-chips-gap-y) 0;
  padding: 0 8rpx 0 $sp-2;
  border: 1rpx solid var(--app-filter-chips-chip-border);
  border-radius: var(--app-filter-chips-chip-radius);
  background-color: var(--app-filter-chips-chip-bg);
  box-shadow: var(--app-filter-chips-chip-shadow);
}

.app-filter-chips__chip--hover {
  background-color: $color-primary-light;
  border-color: $border-hero;
}

.app-filter-chips__type {
  margin-right: $sp-1;
  font-size: $fs-micro;
  color: var(--app-filter-chips-type-color);
}

.app-filter-chips__value {
  font-size: $fs-caption;
  font-weight: $fw-semibold;
  color: var(--app-filter-chips-value-color);
}

.app-filter-chips__close {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
  margin-left: $sp-1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--app-filter-chips-close-bg);
}

.app-filter-chips__add {
  display: inline-flex;
  align-items: center;
  height: 56rpx;
  margin: 0 var(--app-filter-chips-gap-x) var(--app-filter-chips-gap-y) 0;
  padding: 0 $sp-3;
  border: 1rpx dashed var(--app-filter-chips-add-border);
  border-radius: var(--app-filter-chips-chip-radius);
}

.app-filter-chips__add--hover {
  background-color: var(--app-filter-chips-chip-bg);
}

.app-filter-chips__add-text {
  margin-left: 6rpx;
  font-size: $fs-caption;
  color: var(--app-filter-chips-add-text);
}
</style>