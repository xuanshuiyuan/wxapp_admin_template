<!--
  app-field-options —— 选项字段控件（UI Kit，可移植）。

  编辑层里的单选 / 多选 / 下拉式选项：复用 app-option-list；
  searchable 时在控件区顶部加搜索框（不放进弹层，键盘不遮）；
  多选显示已选数量，并用 min / max 做数量约束（max 直接拦截，min 由页面保存时校验）。

  props：
    modelValue  单选标量 / 多选数组
    options     [{ value, label, desc?, disabled? }]
    multiple    是否多选
    columns     1 | 2（默认 2；下拉式可用 1）
    searchable  是否显示搜索框
    min         多选最少数量（0 = 不限，仅提示 + 页面校验）
    max         多选最多数量（0 = 不限；超出时组件直接拦截）

  events：
    update:modelValue

  依赖：app-icon / app-option-list

  用法：
    <app-field-options v-model="draft" :options="options" />
    <app-field-options v-model="draft" :options="options" multiple :min="1" :max="3" searchable />
-->
<template>
  <view class="app-field-options">
    <view v-if="searchable" class="app-field-options__search">
      <app-icon name="search" :size="16" color="var(--app-field-options-search-icon)" />
      <input
        v-model="search"
        class="app-field-options__search-input"
        placeholder="搜索选项"
        placeholder-class="app-field-options__ph"
        :adjust-position="false"
      />
      <view v-if="search" class="app-field-options__search-clear" @click="search = ''">
        <app-icon name="close-circle" :size="14" color="var(--app-field-options-search-clear)" />
      </view>
    </view>

    <scroll-view class="app-field-options__list" scroll-y>
      <app-option-list
        :options="filteredOptions"
        :model-value="modelValue"
        :multiple="multiple"
        :columns="columns"
        @change="onChange"
      />
      <view v-if="!filteredOptions.length" class="app-field-options__empty">没有匹配的选项</view>
    </scroll-view>

    <view
      v-if="multiple && hintText"
      class="app-field-options__hint"
      :class="{ 'app-field-options__hint--warn': limitHit }"
    >
      {{ hintText }}
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  modelValue: { type: [String, Number, Array], default: '' },
  options: { type: Array, default: () => [] },
  multiple: { type: Boolean, default: false },
  columns: { type: Number, default: 2 },
  searchable: { type: Boolean, default: false },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 0 }
});

const emit = defineEmits(['update:modelValue']);

const search = ref('');
// max 拦截时给出一次视觉提示（不 toast，组件不碰全局反馈）
const limitHit = ref(false);

const filteredOptions = computed(() => {
  const kw = String(search.value || '').trim().toLowerCase();
  if (!kw) return props.options;
  return props.options.filter(opt => {
    const haystack = `${opt.label || ''} ${opt.desc || ''}`.toLowerCase();
    return haystack.includes(kw);
  });
});

const selectedCount = computed(() => {
  if (props.multiple) return Array.isArray(props.modelValue) ? props.modelValue.length : 0;
  return props.modelValue === '' || props.modelValue === null || props.modelValue === undefined ? 0 : 1;
});

const hintText = computed(() => {
  // 已达上限时明确告诉用户「不是没反应，是不能再选」
  if (props.multiple && props.max > 0 && limitHit.value) {
    return `最多 ${props.max} 项，已达上限`;
  }
  const parts = [`已选 ${selectedCount.value} 项`];
  if (props.max > 0) parts.push(`最多 ${props.max} 项`);
  if (props.min > 0) parts.push(`至少 ${props.min} 项`);
  return parts.join(' · ');
});

function onChange(value) {
  if (props.multiple && props.max > 0 && Array.isArray(value) && value.length > props.max) {
    // 超出上限：不提交这次变化，列表会回退到原选中态
    limitHit.value = true;
    return;
  }
  limitHit.value = false;
  emit('update:modelValue', value);
}
</script>

<style lang="scss" scoped>
.app-field-options {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-field-options-search-bg: #{$bg-fill-chip};
  --app-field-options-search-radius: #{$rd-chip};
  --app-field-options-search-icon: #{$text-muted};
  --app-field-options-search-clear: #{$text-muted};
  --app-field-options-hint-color: #{$text-sub};
  --app-field-options-hint-warn: #{$color-danger};
  // ------------------------------------
  width: 100%;
}

/* ---------------- 搜索框 ---------------- */

.app-field-options__search {
  display: flex;
  align-items: center;
  height: 72rpx;
  padding: 0 $sp-3;
  border-radius: var(--app-field-options-search-radius);
  background-color: var(--app-field-options-search-bg);
}

.app-field-options__search-input {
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
  color: $text-title;
}

.app-field-options__search-clear {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ---------------- 选项列表 ---------------- */

.app-field-options__list {
  max-height: 52vh;
  box-sizing: border-box;
  margin-top: $sp-2;
  /* 两侧留出 app-option-list 负边距需要的空间 */
  padding: 0 $sp-1;
}

.app-field-options__empty {
  padding: $sp-6 0;
  text-align: center;
  font-size: $fs-body;
  color: $text-muted;
}

/* ---------------- 数量提示 ---------------- */

.app-field-options__hint {
  margin-top: $sp-2;
  font-size: $fs-micro;
  color: var(--app-field-options-hint-color);
}

.app-field-options__hint--warn {
  color: var(--app-field-options-hint-warn);
}
</style>

<style lang="scss">
/* 非 scoped：小程序原生输入框只认全局 placeholder-class */
.app-field-options__ph {
  color: $text-muted;
}
</style>