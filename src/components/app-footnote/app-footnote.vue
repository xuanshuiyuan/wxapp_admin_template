<!--
  app-footnote —— 附注 / 免责声明文案（UI Kit，可移植，零业务依赖；v1.18.0）。

  诊断 tab 与对话页输入区共用：主文案 + 可选强调后缀（如「图片将发送给 AI 进行分析」）。

  props：
    text    主文案
    accent  强调后缀（可空，非空时加深颜色）
-->
<template>
  <text class="app-footnote">
    {{ text }}<text v-if="accent" class="app-footnote__accent">{{ accent }}</text>
  </text>
</template>

<script setup>
defineProps({
  text: { type: String, default: '' },
  accent: { type: String, default: '' }
});
</script>

<style lang="scss" scoped>
.app-footnote {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-footnote-color: #{$text-muted};
  --app-footnote-accent-color: #{$text-sub};
  --app-footnote-font-size: #{$fs-micro};
  --app-footnote-margin-top: #{$sp-1};
  // ------------------------------------
  display: block;
  margin-top: var(--app-footnote-margin-top);
  font-size: var(--app-footnote-font-size);
  line-height: 1.55;
  color: var(--app-footnote-color);
}

.app-footnote__accent {
  color: var(--app-footnote-accent-color);
}
</style>
