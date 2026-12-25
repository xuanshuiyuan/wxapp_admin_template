<!--
  app-filter-editor —— 筛选维度全屏编辑器（UI Kit，可移植）。

  案例 4 维筛选共用：文本维（故障码 / 车型）用 app-field-text，
  选项维（故障现象 / 维修结果）用 app-field-options（单选 / 多选）。
  套 app-field-editor 全屏壳：短表单取消/确认紧跟控件下方（口径 96/G-58）；
  fill 模式（故障现象这类长列表）控件区撑满、按钮贴底。

  props：
    show        v-model:show
    title       标题
    kind        text | options
    modelValue  草案值（text 字符串 / options 标量或多选数组）
    options     选项数组（kind=options 时）
    placeholder text 占位
    topInset    状态栏高度（px）
    multiple    选项维是否多选
    columns     选项列数（1 | 2，默认 1）
    searchable  选项维是否显示搜索框
    fill        长列表模式：控件区撑满剩余高度、按钮贴底

  events：update:show / update:modelValue / confirm / cancel
  依赖：app-field-editor / app-field-text / app-field-options
-->
<template>
	<app-field-editor
		v-model:show="visible"
		:title="title"
		:top-inset="topInset"
		:auto-focus="kind === 'text'"
		:fill="kind === 'options' && fill"
		@cancel="emit('cancel')"
		@confirm="emit('confirm')"
	>
		<template #default="{ shouldFocus }">
			<app-field-text
				v-if="kind === 'text'"
				:model-value="modelValue"
				:focus="shouldFocus"
				:placeholder="placeholder"
				@update:model-value="onInput"
			/>
			<app-field-options
				v-else
				:model-value="modelValue"
				:options="options"
				:multiple="multiple"
				:columns="columns"
				:searchable="searchable"
				:max="max"
				:fill="fill"
				@update:model-value="onInput"
			/>
		</template>
	</app-field-editor>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
	show: { type: Boolean, default: false },
	title: { type: String, default: '' },
	kind: { type: String, default: 'text' },
	modelValue: { type: [String, Number, Array], default: '' },
	options: { type: Array, default: () => [] },
	placeholder: { type: String, default: '' },
	topInset: { type: Number, default: 0 },
	multiple: { type: Boolean, default: false },
	columns: { type: Number, default: 1 },
	searchable: { type: Boolean, default: false },
	max: { type: Number, default: 0 },
	fill: { type: Boolean, default: false }
});

const emit = defineEmits(['update:show', 'update:modelValue', 'confirm', 'cancel']);

const visible = computed({
	get: () => props.show,
	set: value => emit('update:show', value)
});

function onInput(value) {
	emit('update:modelValue', value);
}
</script>