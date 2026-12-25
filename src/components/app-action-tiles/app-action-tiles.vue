<!--
  app-action-tiles —— 动作瓦片面板（UI Kit，可移植，零业务依赖；v1.18.0）。

  诊断 tab 与对话页「+」展开面板共用（照片 / 品牌 / 故障码 / 故障现象四个子菜单）：
  浅底方瓦片（图标圆盘 + 文案），点击只 emit pick(item)，不选图、不上传。

  props：
    items    [{ key, label, icon }]（icon 为 app-icon 图标名，缺省 photo）
    open     Boolean=true；面板展开态，收起时原地缓动（max-height/opacity/translate，ease-in-out）
             ⚠️ 小程序不支持 Vue <transition>，关闭态用样式收拢而非 v-if 卸载
    divided  Boolean=false；上方加发丝分隔线（输入区下方展开面板用）

  events：
    pick(item) 点击瓦片

  依赖：app-icon
-->
<template>
  <view class="app-action-tiles-wrap" :class="{ 'app-action-tiles-wrap--open': open }">
    <view class="app-action-tiles" :class="{ 'app-action-tiles--divided': divided }">
      <view
        v-for="item in list"
        :key="item.key"
        class="app-action-tiles__tile"
        hover-class="app-action-tiles__tile--hover"
        @click="onPick(item)"
      >
        <view class="app-action-tiles__icon">
          <app-icon :name="item.icon || 'photo'" :size="18" />
        </view>
        <text class="app-action-tiles__label">{{ item.label || '--' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  items: { type: Array, default: () => [] },
  open: { type: Boolean, default: true },
  divided: { type: Boolean, default: false }
});

const emit = defineEmits(['pick']);

const list = computed(() => (Array.isArray(props.items) ? props.items : []));

function onPick(item) {
  emit('pick', item);
}
</script>

<style lang="scss" scoped>
/* 展开 / 收起缓动：小程序不支持 <transition>，用 max-height + opacity + translate 原地过渡 */
.app-action-tiles-wrap {
  max-height: 0;
  opacity: 0;
  overflow: hidden;
  pointer-events: none;
  transform: translateY(-12rpx);
  transition: max-height 0.26s ease-in-out, opacity 0.2s ease-in-out, transform 0.26s ease-in-out;
}

.app-action-tiles-wrap--open {
  max-height: 480rpx;
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.app-action-tiles {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-action-tiles-size: 140rpx;
  --app-action-tiles-radius: #{$rd-chip};
  --app-action-tiles-gap: #{$sp-2};
  --app-action-tiles-bg: #{$bg-fill-chip};
  --app-action-tiles-icon-size: 68rpx;
  --app-action-tiles-icon-bg: #{$bg-card};
  --app-action-tiles-icon-color: #{$color-primary-dark};
  --app-action-tiles-label-color: #{$text-main};
  // ------------------------------------
  display: flex;
  flex-wrap: wrap;
}

.app-action-tiles--divided {
  margin-top: var(--app-action-tiles-gap);
  padding-top: var(--app-action-tiles-gap);
  border-top: 1rpx solid $divider-color;
}

.app-action-tiles__tile {
  width: var(--app-action-tiles-size);
  height: var(--app-action-tiles-size);
  margin-right: var(--app-action-tiles-gap);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--app-action-tiles-radius);
  background-color: var(--app-action-tiles-bg);
}

.app-action-tiles__tile--hover {
  opacity: 0.75;
}

.app-action-tiles__icon {
  width: var(--app-action-tiles-icon-size);
  height: var(--app-action-tiles-icon-size);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--app-action-tiles-icon-bg);
  color: var(--app-action-tiles-icon-color);
}

.app-action-tiles__label {
  margin-top: 8rpx;
  font-size: $fs-micro;
  font-weight: $fw-semibold;
  color: var(--app-action-tiles-label-color);
}
</style>
