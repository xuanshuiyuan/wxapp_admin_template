<!--
  app-result-head —— 结果摘要行（UI Kit，可移植，零业务依赖）。

  收敛案例页 / 检索页重复的「共 N 条… + 右侧排序/筛选入口」摘要行：
    左 = 前缀 + 加粗数量 + 名词（busyText 非空时整段替换，如「检索中…」）；
    右 = 动作入口（link 文字链 / chip 描边胶囊两档）+ 下箭头，点击 emit action。

  props：
    prefix        数量前缀（默认「共」；检索页传「找到」）
    count         数量（加粗强调；成品串/数字都收）
    suffix        数量后缀名词（如「条故障案例」）
    busyText      非空时左侧整段替换为该文案（查询进行态）
    actionPrefix  动作前缀（如「排序：」；仅 link 档常用）
    actionText    动作文案；空 = 不渲染右侧
    actionVariant link（默认，文字链）| chip（描边胶囊，静态展示档）

  events：
    action        右侧动作点击（chip 档也会 emit，页面可不接）

  依赖：app-chevron
-->
<template>
  <view class="rhead">
    <text v-if="busyText" class="rhead__count">{{ busyText }}</text>
    <text v-else class="rhead__count">
      {{ prefix }} <text class="rhead__num">{{ count }}</text> {{ suffix }}
    </text>
    <view
      v-if="actionText"
      class="rhead__action"
      :class="{ 'rhead__action--chip': actionVariant === 'chip' }"
      @click="onAction"
    >
      <text v-if="actionPrefix">{{ actionPrefix }}</text>
      <text class="rhead__action-value">{{ actionText }}</text>
      <app-chevron direction="down" />
    </view>
  </view>
</template>

<script setup>
defineProps({
  prefix: { type: String, default: '共' },
  count: { type: [Number, String], default: 0 },
  suffix: { type: String, default: '' },
  busyText: { type: String, default: '' },
  actionPrefix: { type: String, default: '' },
  actionText: { type: String, default: '' },
  actionVariant: { type: String, default: 'link' } // link | chip
});

const emit = defineEmits(['action']);

function onAction() {
  emit('action');
}
</script>

<style lang="scss" scoped>
.rhead {
  // ---- 可移植配置：换项目只改这一段 ----
  --rhead-text: #{$text-sub};
  --rhead-num: #{$text-title};
  --rhead-action-value: #{$text-title};
  --rhead-chip-border: #{$border-color};
  --rhead-chip-bg: #{$bg-card};
  // 顶部间距可由页面在宿主上覆写（CSS 变量穿透宿主；直接给宿主加 margin 会与内部叠两层）
  --rhead-margin-top: #{$sp-4};
  // ------------------------------------
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: var(--rhead-margin-top) 0 $sp-2;
  font-size: $fs-caption;
  color: var(--rhead-text);
}

.rhead__num {
  color: var(--rhead-num);
  font-weight: $fw-bold;
}

/* 动作入口：行盒居中自持（不依赖 scaffold .arrow-link，保持可移植） */
.rhead__action {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  margin-left: $sp-2;
}

.rhead__action-value {
  color: var(--rhead-action-value);
  font-weight: $fw-semibold;
}

/* chip 档：描边胶囊，文案回归常规字重/颜色（静态展示档，如案例页「最新发布」） */
.rhead__action--chip {
  height: 52rpx;
  padding: 0 $sp-2;
  border: 1rpx solid var(--rhead-chip-border);
  border-radius: $rd-tag;
  background-color: var(--rhead-chip-bg);
}

.rhead__action--chip .rhead__action-value {
  color: inherit;
  font-weight: inherit;
}
</style>
