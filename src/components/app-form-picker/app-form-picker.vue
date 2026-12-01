<!--
  app-form-picker —— 表单行选择器（UI Kit，可移植）。

  把「原生 <picker> + 表单行」收成一份：下拉 / 日期 / 时间直接点行选择，
  不再为单个值打开全屏编辑层。

  props：
    modelValue   当前值：selector = option.value；date = YYYY-MM-DD；time = HH:mm
    mode         selector | date | time（默认 selector）
    options      selector 的选项 [{ value, label }]
    label        表单行标签
    required     必填星
    placeholder  空值占位
    divider      行上方发丝线（与 app-form-row 同义）
    error        行下错误文案
    min / max    date/time 的可选范围（原样传给 picker 的 start/end）
    arrow        是否显示右箭头（默认 true）

  events：
    update:modelValue
    change(value)   值与 update 同步发出，页面可用来清错误

  依赖：app-form-row

  用法：
    <app-form-picker v-model="form.vehicle" mode="selector" :options="vehicleOptions" label="适用车型" arrow />
    <app-form-picker v-model="form.date" mode="date" label="资料日期" required />
-->
<template>
  <picker
    :mode="mode"
    :value="pickerValue"
    :range="mode === 'selector' ? options : []"
    range-key="label"
    :start="min"
    :end="max"
    @change="onChange"
  >
    <app-form-row
      :label="label"
      :required="required"
      :value="displayText"
      :placeholder="placeholder"
      :divider="divider"
      :error="error"
      :arrow="arrow"
    />
  </picker>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  mode: { type: String, default: 'selector' }, // selector | date | time
  options: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  divider: { type: Boolean, default: false },
  error: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  arrow: { type: Boolean, default: true }
});

const emit = defineEmits(['update:modelValue', 'change']);

// selector 用 option 下标；date/time 直接用字符串值
const pickerValue = computed(() => {
  if (props.mode !== 'selector') return props.modelValue || '';
  const index = (props.options || []).findIndex(option => option.value === props.modelValue);
  return index >= 0 ? index : 0;
});

const displayText = computed(() => {
  if (props.mode !== 'selector') return props.modelValue || '';
  const hit = (props.options || []).find(option => option.value === props.modelValue);
  return hit ? hit.label : '';
});

function onChange(event) {
  const raw = event && event.detail ? event.detail.value : '';
  let value = raw;
  if (props.mode === 'selector') {
    const option = (props.options || [])[Number(raw)];
    if (!option) return;
    value = option.value;
  }
  emit('update:modelValue', value);
  emit('change', value);
}
</script>