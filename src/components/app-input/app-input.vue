<!--
  表单输入框（input / textarea 二合一，easycom 自动注册：<app-input v-model="form.name" />）。

  为什么收成组件：
  · 每个表单手写 input/textarea 时，高度、内距、边框、占位色必然漂移；
  · 键盘相关默认值（cursor-spacing / adjust-position / 事件转发）散在页面里，最容易漏。
  组件统一承担：原生标签二选一、视觉默认值、键盘事件转发。

  ⚠️ 组件**不再**写 useKeyboardOffset 的共享状态（UI Kit 零 composables 依赖）：
     键盘高度由页面自己的 `useKeyboardOffset()` 全局监听兜住；组件只把
     focus / blur / keyboardheightchange 原样 emit 出去，需要时可自行消费。

  ⚠️ placeholder-class 默认用组件内置的 .ainput__ph，页面不要再传自己的类：
     小程序的原生占位符只认全局类名，页面 scoped 类加不上去。
  ⚠️ 尺寸默认 88rpx（单行）/ 200rpx（多行）；需要特例时用宿主 class 覆盖，别改组件默认值。
-->
<template>
	<view
		class="ainput"
		:class="{
			'ainput--multiline': multiline,
			'ainput--auto': multiline && autoHeight,
			'ainput--plain': variant === 'plain',
			'ainput--composer': variant === 'composer'
		}"
	>
		<textarea
			v-if="multiline"
			class="ainput__native ainput__textarea"
			:value="modelValue"
			:placeholder="placeholder"
			:placeholder-class="placeholderClass"
			:maxlength="maxlength"
			:cursor-spacing="cursorSpacing"
			:adjust-position="adjustPosition"
			:auto-height="autoHeight"
			:disabled="disabled"
			:focus="focus"
			@input="onInput"
			@focus="onFocus"
			@blur="onBlur"
			@confirm="onConfirm"
			@keyboardheightchange="onKeyboardHeightChange"
		/>
		<input
			v-else
			class="ainput__native"
			:value="modelValue"
			:type="type"
			:password="password"
			:placeholder="placeholder"
			:placeholder-class="placeholderClass"
			:maxlength="maxlength"
			:confirm-type="confirmType"
			:cursor-spacing="cursorSpacing"
			:adjust-position="adjustPosition"
			:disabled="disabled"
			:focus="focus"
			@input="onInput"
			@focus="onFocus"
			@blur="onBlur"
			@confirm="onConfirm"
			@keyboardheightchange="onKeyboardHeightChange"
		/>
	</view>
</template>

<script setup>
defineProps({
	// v-model 值（input 的数字类型在原生侧也是字符串，页面需要时自行 Number）
	modelValue: { type: [String, Number], default: '' },
	// default = 行内盒子；plain = 编辑层顶部的无边框大字号
	variant: { type: String, default: 'default' },
	// true = 多行 textarea；false = 单行 input
	multiline: { type: Boolean, default: false },
	// 仅单行 input 生效：text / number / digit / idcard 等
	type: { type: String, default: 'text' },
	password: { type: Boolean, default: false },
	placeholder: { type: String, default: '' },
	// 默认用组件内置类；小程序端占位符只认全局类名，页面不要再传
	placeholderClass: { type: String, default: 'ainput__ph' },
	maxlength: { type: Number, default: -1 },
	// 键盘右下角按钮文案，仅单行 input 常用
	confirmType: { type: String, default: 'done' },
	// 光标与键盘的呼吸距离（px）：默认 24，避免输入框贴着键盘工具栏
	cursorSpacing: { type: Number, default: 24 },
	// 页面自己接管键盘让位时传 false（如贴底输入区）
	adjustPosition: { type: Boolean, default: true },
	disabled: { type: Boolean, default: false },
	focus: { type: Boolean, default: false },
	// textarea 自增高：宿主不再锁 200rpx，一行一行长
	autoHeight: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'input', 'focus', 'blur', 'confirm', 'keyboardheightchange']);

// 键盘高度不再由组件写入全局状态：页面侧 useKeyboardOffset() 的全局监听负责。
// 这里只透传原生事件，页面需要精细控制时可自行消费 focus / keyboardheightchange。

function onInput(event) {
	emit('update:modelValue', event.detail.value);
	emit('input', event);
}

function onFocus(event) {
	emit('focus', event);
}

function onBlur(event) {
	emit('blur', event);
}

function onConfirm(event) {
	emit('confirm', event);
}

function onKeyboardHeightChange(event) {
	emit('keyboardheightchange', event);
}
</script>

<style lang="scss" scoped>
.ainput {
	// ---- 可移植配置：换项目只改这一段 ----
	--ainput-height: 88rpx;
	--ainput-multiline-height: 200rpx;
	--ainput-pad-x: #{$sp-3};
	--ainput-pad-y: #{$sp-2};
	--ainput-border: #{$border-color};
	--ainput-radius: #{$rd-chip};
	--ainput-bg: #{$bg-card};
	--ainput-text: #{$text-title};
	--ainput-font-size: #{$fs-label};
	--ainput-plain-height: 88rpx;
	--ainput-plain-multiline-height: 200rpx;
	--ainput-plain-font-size: #{$fs-cta};
	--ainput-composer-height: 72rpx;
	--ainput-composer-pad-x: 22rpx;
	--ainput-composer-radius: #{$rd-chip};
	--ainput-composer-bg: #{$bg-page};
	--ainput-composer-border: #{$border-color};
	--ainput-composer-font-size: #{$fs-body};
	// ------------------------------------
	display: flex;
	align-items: center;
	box-sizing: border-box;
	width: 100%;
	height: var(--ainput-height);
	padding: 0 var(--ainput-pad-x);
	border: 1rpx solid var(--ainput-border);
	border-radius: var(--ainput-radius);
	background-color: var(--ainput-bg);
	font-size: var(--ainput-font-size);
	color: var(--ainput-text);
}

/* 多行：与单行同语言，只换高度与内距 */
.ainput--multiline {
	height: var(--ainput-multiline-height);
	align-items: stretch;
	padding: var(--ainput-pad-y) var(--ainput-pad-x);
}

/* auto-height：高度交给 textarea 自己长，宿主不再锁高 */
.ainput--auto {
	height: auto;
	min-height: var(--ainput-multiline-height);
}

/* plain：编辑层顶部的大字号控件（无边框 / 无底色 / 无圆角 / 无内距） */
.ainput--plain {
	--ainput-height: var(--ainput-plain-height);
	border-color: transparent;
	border-radius: 0;
	background-color: transparent;
	padding-left: 0;
	padding-right: 0;
	font-size: var(--ainput-plain-font-size);
}

.ainput--plain.ainput--multiline {
	height: var(--ainput-plain-multiline-height);
	padding: 0;
}

.ainput--plain.ainput--auto {
	height: auto;
	min-height: var(--ainput-plain-multiline-height);
	padding: 0;
}

/* composer：贴底输入区的紧凑行内盒子（AI 对话输入） */
.ainput--composer {
	--ainput-height: var(--ainput-composer-height);
	border-color: var(--ainput-composer-border);
	border-radius: var(--ainput-composer-radius);
	background-color: var(--ainput-composer-bg);
	padding-left: var(--ainput-composer-pad-x);
	padding-right: var(--ainput-composer-pad-x);
	font-size: var(--ainput-composer-font-size);
}

/* 原生控件清零：外框（边框/底色/圆角）由宿主统一画 */
.ainput__native {
	flex: 1;
	width: 100%;
	height: 100%;
	min-width: 0;
	padding: 0;
	border: 0;
	outline: none;
	background-color: transparent;
	font-family: inherit;
	font-size: inherit;
	line-height: 1.4;
	color: inherit;
	box-sizing: border-box;
}

.ainput__textarea {
	padding: 0;
}

.ainput--auto .ainput__native {
	height: auto;
}
</style>

<style lang="scss">
/* 非 scoped：小程序 placeholder-class 落在原生占位符上，只认全局类名；
   页面 scoped 的 .xxx__ph 加不到它上面（这也是以前占位色时常失效的原因）。 */
.ainput__ph {
	color: $text-muted;
}
</style>