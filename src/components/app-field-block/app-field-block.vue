<!--
  app-field-block —— 竖排字段块（UI Kit，可移植，零业务依赖）。

  收敛 login / demo-create 重复的竖排表单字段：label 在上（+ 必填红星）+ 控件在下。
  与 app-form-row（横排值行，点击进编辑层）的区别：本组件是「行内直接输入」的竖排形态，
  控件由页面通过默认插槽传入（通常 app-input）；块自身不带外边距，行距由页面给。

  props：
    label     字段名
    required  必填红星（仅视觉提示，校验由页面做）

  slots：
    default   控件区（app-input 等）

  依赖：无
-->
<template>
  <view class="fblock">
    <text class="fblock__label">
      {{ label }}<text v-if="required" class="fblock__req">*</text>
    </text>
    <slot />
  </view>
</template>

<script setup>
defineProps({
  label: { type: String, default: '' },
  required: { type: Boolean, default: false }
});
</script>

<style lang="scss" scoped>
.fblock {
  // ---- 可移植配置：换项目只改这一段 ----
  --fblock-label-color: #{$text-sub};
  --fblock-required-color: #{$color-danger};
  // ------------------------------------
}

.fblock__label {
  display: block;
  margin-bottom: $sp-2;
  font-size: $fs-body;
  font-weight: $fw-medium;
  color: var(--fblock-label-color);
}

.fblock__req {
  margin-left: 4rpx;
  color: var(--fblock-required-color);
}
</style>
