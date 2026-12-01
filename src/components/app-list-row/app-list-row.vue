<!--
  app-list-row —— 菜单行（UI Kit，可移植）。

  与 app-form-row 的分工（不要互相复制样式）：
  · app-form-row = 表单字段：左标签 + 右值 / 箭头；
  · app-list-row = 菜单行：左标题 + 描述，右侧徽章 + 箭头，可带 prefix / suffix 插槽。

  props：
    title     主标题
    desc      描述（可选）
    badge     右侧徽章文字（可选）
    arrow     是否显示箭头（默认 true）
    divider   是否显示行底发丝线（默认 true，列表最后一行传 false）

  slots：
    prefix    标题前的附加件
    suffix    徽章/箭头前的附加件

  events：
    tap       点击整行

  依赖：app-chevron

  用法：
    <app-list-row title="我的投稿" desc="草稿与被采纳" badge="3" @tap="open" />
    <app-list-row title="设置" :divider="false" @tap="open" />
-->
<template>
  <view
    class="app-list-row"
    :class="{ 'app-list-row--divider': divider }"
    :hover-class="'app-list-row--hover'"
    @click="onTap"
  >
    <slot name="prefix" />

    <view class="app-list-row__main">
      <text class="app-list-row__title">{{ title }}</text>
      <text v-if="desc" class="app-list-row__desc">{{ desc }}</text>
    </view>

    <slot name="suffix" />

    <view v-if="badge" class="app-list-row__badge">{{ badge }}</view>
    <app-chevron v-if="arrow" class="app-list-row__arrow" />
  </view>
</template>

<script setup>
const props = defineProps({
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  badge: { type: String, default: '' },
  arrow: { type: Boolean, default: true },
  divider: { type: Boolean, default: true }
});

const emit = defineEmits(['tap']);

function onTap(event) {
  emit('tap', event);
}
</script>

<style lang="scss" scoped>
.app-list-row {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-list-row-divider: #{$divider-color};
  --app-list-row-title-color: #{$text-title};
  --app-list-row-desc-color: #{$text-sub};
  --app-list-row-arrow-color: #{$text-muted};
  --app-list-row-badge-bg: #{$color-info-light};
  --app-list-row-badge-color: #{$color-info-dark};
  --app-list-row-badge-radius: #{$rd-tag};
  // ------------------------------------
  display: flex;
  align-items: center;
  padding: $sp-3 0;
}

.app-list-row--divider {
  border-bottom: 1rpx solid var(--app-list-row-divider);
}

.app-list-row--hover {
  opacity: 0.78;
}

.app-list-row__main {
  flex: 1;
  min-width: 0;
}

.app-list-row__title {
  display: block;
  font-size: $fs-body;
  color: var(--app-list-row-title-color);
  line-height: 1.3;
}

.app-list-row__desc {
  display: block;
  margin-top: 2rpx;
  font-size: $fs-caption;
  color: var(--app-list-row-desc-color);
  line-height: 1.3;
}

.app-list-row__badge {
  flex-shrink: 0;
  margin-left: $sp-2;
  padding: 0 14rpx;
  height: 34rpx;
  border-radius: var(--app-list-row-badge-radius);
  background-color: var(--app-list-row-badge-bg);
  color: var(--app-list-row-badge-color);
  font-size: $fs-micro;
  font-weight: $fw-medium;
  line-height: 34rpx;
}

.app-list-row__arrow {
  flex-shrink: 0;
  margin-left: $sp-2;
  font-size: $fs-cta;
  color: var(--app-list-row-arrow-color);
}
</style>