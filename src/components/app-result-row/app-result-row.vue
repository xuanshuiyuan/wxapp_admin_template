<!--
  app-result-row —— 结果行 / 案例行（UI Kit，可移植）。

  检索结果与案例列表共用的一条结果骨架：
    标题 + 右侧状态胶囊 → meta → 可选正文/标签 → 底部事实 + 右侧链接
  注意：组件不写「匹配度 / 工时 / 采纳 / 结论」等业务字段，全部由 props 或 slots 传入。

  props：
    title     标题（title 插槽存在时作为 fallback 不渲染）
    meta      meta 文本
    linkText  右下角链接文案（传了才出链接）
    status    { text, tone }，tone = ok | info | warn | gray | red
    divider   是否显示行底发丝线（默认 true，列表最后一行传 false）
    last      是否列表最后一行（去掉行底 padding，保持卡片底部间距一致）

  slots：
    title / aside / meta / body / foot
    · aside 传了就替代 status 胶囊；
    · body 放标签行、处置结论等差异内容；
    · foot 放工时、价格、采纳等事实文字。

  events：
    tap    点击整行
    link   点击右下角链接（已 stop，不会重复触发 tap）

  依赖：app-chevron

  用法：
    <app-result-row
      :title="item.title"
      :meta="`现象：${item.phenomenon}`"
      link-text="查看详情"
      :status="{ text: item.matchRate, tone: 'ok' }"
      :divider="i < list.length - 1"
      :last="i === list.length - 1"
      @tap="open(item)"
      @link="open(item)"
    >
      <template #body><view class="tags">…</view></template>
      <template #foot><text>工时 {{ item.hours }}</text></template>
    </app-result-row>
-->
<template>
  <view
    class="app-result-row"
    :class="{ 'app-result-row--divider': divider, 'app-result-row--last': last }"
    hover-class="app-result-row--hover"
    @click="onTap"
  >
    <view class="app-result-row__top">
      <view class="app-result-row__title">
        <slot name="title" />
        <text v-if="!$slots.title" class="app-result-row__title-text">{{ title }}</text>
      </view>

      <view v-if="status || $slots.aside" class="app-result-row__aside">
        <slot name="aside" />
        <view
          v-if="!$slots.aside && status"
          class="app-result-row__status"
          :class="`app-result-row__status--${statusTone}`"
        >
          {{ status.text }}
        </view>
      </view>
    </view>

    <view v-if="meta || $slots.meta" class="app-result-row__meta">
      <slot name="meta" />
      <text v-if="!$slots.meta">{{ meta }}</text>
    </view>

    <view v-if="$slots.body" class="app-result-row__body">
      <slot name="body" />
    </view>

    <view v-if="linkText || $slots.foot" class="app-result-row__foot">
      <view class="app-result-row__foot-main">
        <slot name="foot" />
      </view>
      <view v-if="linkText" class="app-result-row__link" @click.stop="onLink">
        <text>{{ linkText }}</text>
        <app-chevron />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  meta: { type: String, default: '' },
  linkText: { type: String, default: '' },
  status: { type: Object, default: null }, // { text, tone }
  divider: { type: Boolean, default: true },
  last: { type: Boolean, default: false }
});

const emit = defineEmits(['tap', 'link']);

const STATUS_TONES = ['ok', 'info', 'warn', 'gray', 'red'];

const statusTone = computed(() => {
  const tone = props.status && props.status.tone;
  return STATUS_TONES.includes(tone) ? tone : 'gray';
});

function onTap(event) {
  emit('tap', event);
}

function onLink(event) {
  emit('link', event);
}
</script>

<style lang="scss" scoped>
.app-result-row {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-result-row-divider: #{$divider-color};
  --app-result-row-title-color: #{$text-title};
  --app-result-row-meta-color: #{$text-sub};
  --app-result-row-body-color: #{$text-main};
  --app-result-row-foot-color: #{$text-sub};
  --app-result-row-link-color: #{$color-primary-dark};
  --app-result-row-status-radius: #{$rd-tag};
  --app-result-row-status-ok-bg: #{$color-success-light};
  --app-result-row-status-ok-color: #{$color-success-dark};
  --app-result-row-status-info-bg: #{$color-info-light};
  --app-result-row-status-info-color: #{$color-info-dark};
  --app-result-row-status-warn-bg: #{$color-warning-light};
  --app-result-row-status-warn-color: #{$color-warning-text};
  --app-result-row-status-gray-bg: #{$bg-fill-chip};
  --app-result-row-status-gray-color: #{$text-sub};
  --app-result-row-status-red-bg: #{$color-danger-light};
  --app-result-row-status-red-color: #{$color-danger-dark};
  // ------------------------------------
  padding: $sp-3 0;
}

.app-result-row--divider {
  border-bottom: 1rpx solid var(--app-result-row-divider);
}

.app-result-row--hover {
  opacity: 0.8;
}

/* 最后一行去掉底部内距：卡片自身已有 padding，避免卡底多出一截 */
.app-result-row--last {
  padding-bottom: 0;
}

/* ---------------- 顶部：标题 + 状态 ---------------- */

.app-result-row__top {
  display: flex;
  align-items: flex-start;
}

.app-result-row__title {
  flex: 1;
  min-width: 0;
  margin-right: $sp-2;
  font-size: $fs-body;
  font-weight: $fw-semibold;
  line-height: 1.4;
  color: var(--app-result-row-title-color);
}

.app-result-row__title-text {
  display: block;
}

.app-result-row__aside {
  flex-shrink: 0;
}

.app-result-row__status {
  display: inline-flex;
  align-items: center;
  height: 34rpx;
  padding: 0 14rpx;
  border-radius: var(--app-result-row-status-radius);
  font-size: $fs-micro;
  font-weight: $fw-medium;
  line-height: 1;
  white-space: nowrap;
}

.app-result-row__status--ok {
  background-color: var(--app-result-row-status-ok-bg);
  color: var(--app-result-row-status-ok-color);
}

.app-result-row__status--info {
  background-color: var(--app-result-row-status-info-bg);
  color: var(--app-result-row-status-info-color);
}

.app-result-row__status--warn {
  background-color: var(--app-result-row-status-warn-bg);
  color: var(--app-result-row-status-warn-color);
}

.app-result-row__status--gray {
  background-color: var(--app-result-row-status-gray-bg);
  color: var(--app-result-row-status-gray-color);
}

.app-result-row__status--red {
  background-color: var(--app-result-row-status-red-bg);
  color: var(--app-result-row-status-red-color);
}

/* ---------------- meta / 正文 ---------------- */

.app-result-row__meta {
  margin-top: 6rpx;
  font-size: $fs-caption;
  line-height: 1.5;
  color: var(--app-result-row-meta-color);
}

.app-result-row__body {
  margin-top: $sp-1;
  font-size: $fs-caption;
  line-height: 1.6;
  color: var(--app-result-row-body-color);
}

/* ---------------- 底部：事实 + 链接 ---------------- */

.app-result-row__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: $sp-2;
  font-size: $fs-micro;
  color: var(--app-result-row-foot-color);
}

.app-result-row__foot-main {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.app-result-row__link {
  flex-shrink: 0;
  margin-left: $sp-2;
  display: inline-flex;
  align-items: center;
  font-size: $fs-micro;
  font-weight: $fw-medium;
  color: var(--app-result-row-link-color);
}
</style>