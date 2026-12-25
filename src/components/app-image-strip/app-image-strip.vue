<!--
  app-image-strip —— 图片预览条（UI Kit，可移植，零业务依赖）。

  职责：聊天输入区上方的本地图片预览（缩略图 + 右上删除 + 可选添加格 + 计数 n/max）；
  AI 诊断 tab 与对话页追问共用（≥2 页且带交互）。
  只展示与派发事件，不选图、不上传、不校验。

  props：
    items      [{ key, src }]（本地临时路径）缺 key 时按 index 兜底
    max        上限（默认 3；满额时添加格隐藏）
    showAdd    是否显示添加格（默认 true）
    removable  是否显示右上删除（默认 true）
    showCount  是否显示计数（默认 true；仅 items 非空时渲染）
    addText    添加格文案（默认「添加」）

  events：
    remove(key)       点击右上 ×
    tap(item, index)  点击缩略图预览
    add               点击添加格（只 emit）

  依赖：app-icon（加号图标）
-->
<template>
  <view class="app-image-strip">
    <view
      v-for="(item, index) in list"
      :key="item.key || index"
      class="app-image-strip__thumb"
      @click="onTap(item, index)"
    >
      <image
        v-if="item.src"
        class="app-image-strip__img"
        :src="item.src"
        mode="aspectFill"
      />
      <view v-else class="app-image-strip__placeholder">
        <app-icon name="photo" :size="16" color="var(--app-image-strip-count-color)" />
      </view>
      <view v-if="removable" class="app-image-strip__remove" @click.stop="onRemove(item, index)">
        <text class="app-image-strip__remove-x">×</text>
      </view>
    </view>

    <view
      v-if="showAdd && canAdd"
      class="app-image-strip__add"
      hover-class="app-image-strip__add--hover"
      @click="onAdd"
    >
      <app-icon name="plus" :size="12" color="var(--app-image-strip-add-color)" />
      <text class="app-image-strip__add-text">{{ addText }}</text>
    </view>

    <text v-if="showCount && list.length" class="app-image-strip__count">{{ list.length }}/{{ max }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  items: { type: Array, default: () => [] },
  max: { type: Number, default: 3 },
  showAdd: { type: Boolean, default: true },
  removable: { type: Boolean, default: true },
  showCount: { type: Boolean, default: true },
  addText: { type: String, default: '添加' }
});

const emit = defineEmits(['remove', 'tap', 'add']);

const list = computed(() => (Array.isArray(props.items) ? props.items : []));
const canAdd = computed(() => list.value.length < props.max);

function onRemove(item, index) {
  emit('remove', item && item.key !== undefined ? item.key : index);
}

function onTap(item, index) {
  emit('tap', item, index);
}

function onAdd() {
  emit('add');
}
</script>

<style lang="scss" scoped>
.app-image-strip {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-image-strip-size: 124rpx;
  --app-image-strip-radius: #{$rd-chip};
  --app-image-strip-gap: #{$sp-1-5};
  --app-image-strip-bg: #{$bg-fill-chip};
  --app-image-strip-add-border: #{$color-primary};
  --app-image-strip-add-bg: #{$color-primary-light};
  --app-image-strip-add-color: #{$color-primary-dark};
  --app-image-strip-remove-bg: rgba($text-title, 0.72);
  --app-image-strip-remove-color: #{$text-inverse};
  --app-image-strip-count-color: #{$text-muted};
  // ------------------------------------
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.app-image-strip__thumb,
.app-image-strip__add {
  position: relative;
  width: var(--app-image-strip-size);
  height: var(--app-image-strip-size);
  flex-shrink: 0;
  margin-right: var(--app-image-strip-gap);
  border-radius: var(--app-image-strip-radius);
  overflow: hidden;
}

.app-image-strip__thumb {
  background-color: var(--app-image-strip-bg);
}

.app-image-strip__img {
  width: 100%;
  height: 100%;
  display: block;
}

.app-image-strip__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-image-strip__remove {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--app-image-strip-remove-bg);
  color: var(--app-image-strip-remove-color);
}

.app-image-strip__remove-x {
  font-size: 26rpx;
  line-height: 1;
  color: var(--app-image-strip-remove-color);
}

.app-image-strip__add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 2rpx dashed var(--app-image-strip-add-border);
  background-color: var(--app-image-strip-add-bg);
  color: var(--app-image-strip-add-color);
}

.app-image-strip__add--hover {
  opacity: 0.75;
}

.app-image-strip__add-text {
  margin-top: 4rpx;
  font-size: 19rpx;
  line-height: 1.2;
  color: var(--app-image-strip-add-color);
}

.app-image-strip__count {
  flex-shrink: 0;
  margin-left: auto;
  font-size: 19rpx;
  color: var(--app-image-strip-count-color);
}
</style>
