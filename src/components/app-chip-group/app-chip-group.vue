<!--
  app-chip-group —— 单选胶囊 chip 组（UI Kit，可移植，零业务依赖）。

  收敛 AI 页品牌选择 / 案例页分类轨道重复的「白底胶囊 + 主绿选中」单选 chips：
    默认 = 换行排布（带边框胶囊）；scrollable = 横滑白底轨道（无边框胶囊，整宽出血）。
  与 app-seg-tabs（等宽分段）/ app-option-list（卡片选项）的区别：
    胶囊宽度随内容、可换行 / 横滑，适合「数量不定、宽度不可控」的枚举单选。

  props：
    items       [{ value, label }]
    modelValue  当前选中值（单选标量）
    scrollable  横滑轨道模式（scroll-view 整宽出血 + 白底描边轨道）
    compact     换行模式去掉芯片底部间距（嵌在上下文行内时用）
    ghostText   末尾虚线动作芯片文案（如「更多品牌 +」）；点击只 emit ghost，不改选中

  events：
    update:modelValue / change(value)   选中变化（点已选项不重复 emit）
    ghost                               动作芯片点击

  依赖：无
-->
<template>
  <scroll-view v-if="scrollable" class="chip-group chip-group--scroll" scroll-x>
    <view class="chip-group__track">
      <view
        v-for="item in items"
        :key="item.value"
        class="chip-group__chip chip-group__chip--track"
        :class="{ 'chip-group__chip--on': modelValue === item.value }"
        @click="pick(item)"
      >
        {{ item.label }}
      </view>
    </view>
  </scroll-view>

  <view v-else class="chip-group" :class="{ 'chip-group--compact': compact }">
    <view
      v-for="item in items"
      :key="item.value"
      class="chip-group__chip"
      :class="{ 'chip-group__chip--on': modelValue === item.value }"
      @click="pick(item)"
    >
      {{ item.label }}
    </view>
    <view v-if="ghostText" class="chip-group__chip chip-group__chip--ghost" @click="onGhost">
      {{ ghostText }}
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: '' },
  scrollable: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  ghostText: { type: String, default: '' }
});

const emit = defineEmits(['update:modelValue', 'change', 'ghost']);

function pick(item) {
  // 点已选项不重复 emit：避免页面把「重选同一项」当成一次新查询
  if (item.value === props.modelValue) return;
  emit('update:modelValue', item.value);
  emit('change', item.value);
}

function onGhost() {
  emit('ghost');
}
</script>

<style lang="scss" scoped>
.chip-group {
  // ---- 可移植配置：换项目只改这一段 ----
  --chip-group-bg: #{$bg-card};
  --chip-group-border: #{$border-color};
  --chip-group-text: #{$text-sub};
  --chip-group-on-bg: #{$color-primary-dark};
  --chip-group-on-text: #{$text-inverse};
  --chip-group-ghost-border: #{$line-chip};
  --chip-group-ghost-text: #{$color-primary-dark};
  --chip-group-track-bg: #{$bg-card};
  --chip-group-track-border: #{$border-color};
  // ------------------------------------
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.chip-group__chip {
  display: inline-flex;
  align-items: center;
  height: 52rpx;
  padding: 0 $sp-3;
  margin: 0 $sp-2 $sp-2 0;
  border: 1rpx solid var(--chip-group-border);
  border-radius: $rd-tag;
  background-color: var(--chip-group-bg);
  color: var(--chip-group-text);
  font-size: $fs-caption;
  font-weight: $fw-medium;
  line-height: 1;
}

.chip-group__chip--on {
  background-color: var(--chip-group-on-bg);
  border-color: var(--chip-group-on-bg);
  color: var(--chip-group-on-text);
  font-weight: $fw-semibold;
  box-shadow: $shadow-tab;
}

.chip-group__chip--ghost {
  border-style: dashed;
  border-color: var(--chip-group-ghost-border);
  color: var(--chip-group-ghost-text);
}

/* 上下文行内（如 AI 页顶部品牌行）：芯片不留下边距，行高由宿主控制 */
.chip-group--compact .chip-group__chip {
  margin-bottom: 0;
}

/* ---------------- 横滑轨道（整宽出血，与页面内容区对齐） ---------------- */

.chip-group--scroll {
  display: block;
  width: auto;
  margin: 0 (-$page-padding);
  white-space: nowrap;
}

.chip-group__track {
  display: inline-flex;
  align-items: center;
  margin: $sp-1 $page-padding;
  padding: 6rpx;
  border: 1rpx solid var(--chip-group-track-border);
  border-radius: $rd-tag;
  background-color: var(--chip-group-track-bg);
}

/* 轨道内芯片：无边框（轨道已描边）、更高一档、间距收紧 */
.chip-group__chip--track {
  height: 56rpx;
  margin: 0;
  border: 0;
}

.chip-group__chip--track + .chip-group__chip--track {
  margin-left: 4rpx;
}
</style>
