<!--
  app-entry-grid —— 入口宫格（UI Kit，可移植）。

  首页四宫格 / 我的入口 / AI 技能卡共用：
  · variant=row  图标在左、标题+描述在右（默认）；
  · variant=tall 图标在上、标题+描述在下（AI 技能卡）。
  tone 只接受 blue / amber / green / purple，映射到图标底盘色档；未知值回落主色底盘。
  组件的 pick 回传整条 item，业务 key / 文案 / 图标名全部由页面传入。

  props：
    items    [{ key, label, desc, icon, color?, tone? }]
    columns  列数（默认 2，支持 1~4）
    variant  row | tall（默认 row）

  events：
    pick(item) 点击卡片

  依赖：app-icon

  用法：
    <app-entry-grid :items="quickItems" @pick="onQuick" />
    <app-entry-grid :items="skillItems" variant="tall" @pick="onSkill" />
-->
<template>
  <view class="app-entry-grid">
    <view
      v-for="item in items"
      :key="item.key"
      class="app-entry-grid__cell"
      :style="{ width: cellWidth }"
    >
      <view
        class="app-entry-grid__card"
        :class="`app-entry-grid__card--${variant}`"
        hover-class="app-entry-grid__card--hover"
        @click="onPick(item)"
      >
        <view class="app-entry-grid__icon" :class="toneClass(item)">
          <app-icon :name="item.icon" :size="18" :color="item.color || 'inherit'" />
        </view>
        <view class="app-entry-grid__main">
          <text class="app-entry-grid__title">{{ item.label }}</text>
          <text v-if="item.desc" class="app-entry-grid__desc">{{ item.desc }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  items: { type: Array, default: () => [] },
  columns: { type: Number, default: 2 }, // 1~4
  variant: { type: String, default: 'row' } // row | tall
});

const emit = defineEmits(['pick']);

const TONES = ['blue', 'amber', 'green', 'purple'];

// 列数做成内联宽度：columns 变化不用维护 N 套 class
const cellWidth = computed(() => {
  const columns = Math.max(1, Math.min(4, Number(props.columns) || 2));
  return `${100 / columns}%`;
});

function toneClass(item) {
  return TONES.includes(item.tone) ? `app-entry-grid__icon--${item.tone}` : '';
}

function onPick(item) {
  emit('pick', item);
}
</script>

<style lang="scss" scoped>
.app-entry-grid {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-entry-grid-gap: #{$sp-1};
  --app-entry-grid-card-bg: #{$bg-card};
  --app-entry-grid-card-radius: #{$rd-tile};
  --app-entry-grid-card-shadow: #{$shadow-card};
  --app-entry-grid-card-border: #{$border-color};
  --app-entry-grid-card-pad-y: #{$sp-3};
  --app-entry-grid-card-pad-x: #{$sp-2};
  --app-entry-grid-icon-size: 64rpx;
  --app-entry-grid-icon-radius: #{$rd-tab};
  --app-entry-grid-icon-bg: #{$color-primary-light};
  --app-entry-grid-icon-color: #{$color-primary-dark};
  --app-entry-grid-icon-blue-bg: #{$color-info-light};
  --app-entry-grid-icon-blue-color: #{$color-info-dark};
  --app-entry-grid-icon-amber-bg: #{$color-warning-light};
  --app-entry-grid-icon-amber-color: #{$color-warning-dark};
  --app-entry-grid-icon-green-bg: #{$color-success-light};
  --app-entry-grid-icon-green-color: #{$color-success-dark};
  --app-entry-grid-icon-purple-bg: #{$color-purple-light};
  --app-entry-grid-icon-purple-color: #{$color-purple};
  --app-entry-grid-title-color: #{$text-title};
  --app-entry-grid-desc-color: #{$text-sub};
  --app-entry-grid-tall-min-height: 176rpx;
  // ------------------------------------
  display: flex;
  flex-wrap: wrap;
  /* 只写左右负边距：父页常给本组件挂 margin-top（如 .home__quick），
     不能用 margin 简写把 top 一起清零 */
  margin-left: calc(0rpx - var(--app-entry-grid-gap));
  margin-right: calc(0rpx - var(--app-entry-grid-gap));
}

.app-entry-grid__cell {
  box-sizing: border-box;
  padding: var(--app-entry-grid-gap);
}

.app-entry-grid__card {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: var(--app-entry-grid-card-pad-y) var(--app-entry-grid-card-pad-x);
  background-color: var(--app-entry-grid-card-bg);
  border-radius: var(--app-entry-grid-card-radius);
  box-shadow: var(--app-entry-grid-card-shadow), inset 0 0 0 1rpx var(--app-entry-grid-card-border);
}

.app-entry-grid__card--hover {
  background-color: $bg-hover;
}

/* 图标底盘：语义浅底 + 同色深字 */
.app-entry-grid__icon {
  width: var(--app-entry-grid-icon-size);
  height: var(--app-entry-grid-icon-size);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--app-entry-grid-icon-radius);
  background-color: var(--app-entry-grid-icon-bg);
  color: var(--app-entry-grid-icon-color);
}

.app-entry-grid__icon--blue {
  background-color: var(--app-entry-grid-icon-blue-bg);
  color: var(--app-entry-grid-icon-blue-color);
}

.app-entry-grid__icon--amber {
  background-color: var(--app-entry-grid-icon-amber-bg);
  color: var(--app-entry-grid-icon-amber-color);
}

.app-entry-grid__icon--green {
  background-color: var(--app-entry-grid-icon-green-bg);
  color: var(--app-entry-grid-icon-green-color);
}

.app-entry-grid__icon--purple {
  background-color: var(--app-entry-grid-icon-purple-bg);
  color: var(--app-entry-grid-icon-purple-color);
}

.app-entry-grid__main {
  flex: 1;
  min-width: 0;
}

.app-entry-grid__title {
  display: block;
  font-size: $fs-body;
  font-weight: $fw-semibold;
  color: var(--app-entry-grid-title-color);
  line-height: 1.3;
}

.app-entry-grid__desc {
  display: block;
  margin-top: 2rpx;
  font-size: $fs-caption;
  color: var(--app-entry-grid-desc-color);
  line-height: 1.3;
}

/* ---------------- row：图标在左 ---------------- */

.app-entry-grid__card--row .app-entry-grid__icon {
  margin-right: $sp-2;
}

/* ---------------- tall：图标在上 ---------------- */

.app-entry-grid__card--tall {
  flex-direction: column;
  align-items: flex-start;
  min-height: var(--app-entry-grid-tall-min-height);
}

.app-entry-grid__card--tall .app-entry-grid__icon {
  margin-right: 0;
  margin-bottom: $sp-2;
}

.app-entry-grid__card--tall .app-entry-grid__main {
  width: 100%;
}
</style>