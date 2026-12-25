<!--
  app-form-row —— 表单行（UI Kit，可移植；跨分包共用，easycom 自动注册）。

  骨架 =「左标签〔+ 红色必填星〕+ 右值 / 箭头」；逐行手写必然漂移，故收成一份。

  ★ 值区走 slot：只读文本 / 可点选择 / 可输入都只换值区，不把 input 塞进 props，
    让输入态与选择态各自保留原生行为（v-model / focus）。
  ★ 类名前缀是 `frow`（不是 `fr`）：`fr` 与 ColorUI 的全局原子类 .fr{float:right} 撞名。
  ★ 行间发丝线由页面显式传 divider，不用相邻兄弟选择器：MP 端自定义组件的宿主是真实节点，
    两个实例的内部根节点不是相邻兄弟，跨实例兄弟选择器在真机上不生效。
  ★ 只读值一律走 props（value / placeholder / unit / missing）；复合内容走 prefix / suffix 具名插槽。
-->
<template>
	<view
		class="frow"
		:class="{ 'frow--divider': divider, 'frow--wrap': wrapMode }"
		:hover-class="tappable ? 'frow--hover' : ''"
		:hover-stay-time="120"
		@click="onTap"
	>
		<view class="frow__line">
			<text class="frow__label">
				{{ label }}<text v-if="required" class="frow__req">*</text>
			</text>
			<view class="frow__val">
				<!-- prefix：值**之前**的复合内容（如状态徽章）。默认插槽是默认值渲染的
				     fallback，插了内容就不出值——所以复合内容一律走这两个具名插槽，
				     别拿默认插槽去塞芯片（2026-10-23 踩过：手机号行只剩「已验证」芯片、号没了） -->
				<slot name="prefix"></slot>
				<slot>
					<text v-if="missing" class="frow__miss">{{ missingText }}</text>
					<text
						v-else
						class="frow__text"
						:class="{ 'frow__text--ph': !value, 'frow__text--wrap': wrapMode }"
					>{{ value || placeholder }}</text>
					<text v-if="unit && value" class="frow__unit">{{ unit }}</text>
				</slot>
				<!-- suffix：值**之后**的芯片（当前三张表单没用到；留作「值 + 状态芯片」这类行的落点），
					     顺序 = 值 → 芯片 → 箭头 -->
				<slot name="suffix"></slot>
			</view>
			<app-chevron v-if="arrow" class="frow__arrow" />
		</view>

		<!-- 错误优先于提示：校验失败时行上直接出红字 -->
		<text v-if="error" class="frow__error">{{ error }}</text>
		<text v-else-if="hint" class="frow__hint">{{ hint }}</text>
	</view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
	label: { type: String, default: '' },
	required: { type: Boolean, default: false },
	// 只读值（复合内容走 prefix / suffix 插槽时仍要传，值本身不出插槽）
	value: { type: String, default: '' },
	placeholder: { type: String, default: '' },
	arrow: { type: Boolean, default: false },
	// 单位：跟在值后面的一小档文字（如 kg / kWh）；值本身为空时不单独出单位
	unit: { type: String, default: '' },
	// 取值失败档：整行值位换成芯片（后端查不到该字段时）
	missing: { type: Boolean, default: false },
	missingText: { type: String, default: '未查到' },
	// 行上方发丝线：**由页面给分组内第 2..n 行显式传**（跨组件实例的兄弟选择器在 MP 端不成立，
	// 页面省略不传只会少一条线、不会多线，故是 fail-visible 的显式约定）
	divider: { type: Boolean, default: false },
	// 行下辅助提示 / 校验错误（error 优先）；不影响原有行高（都不传时与旧版一致）
	hint: { type: String, default: '' },
	error: { type: String, default: '' },
	// 值按原样换行展示（多行文本用）：不再单行省略，行高随内容增长
	wrapValue: { type: Boolean, default: false },
	// 旧名兼容：管理端既有页面用的是 `wrap`（2026-12-01 合并 C 端 UI Kit 时保留）
	wrap: { type: Boolean, default: false }
});

const emit = defineEmits(['tap']);

// 两代 prop 取并集：新代码用 wrapValue，旧页面不用改；
// 不能直接改名，否则 `wrap` 会落进 attrs、换行档静默失效
const wrapMode = computed(() => props.wrapValue || props.wrap);

// computed 而非快照：`arrow` 将来若改成动态绑定（`:arrow="canEdit"`），快照会让
// 「箭头跟着变、但点击门与 hover 不跟着变」——有箭头却点不动
const tappable = computed(() => props.arrow);

function onTap() {
	// ⚠️ 走 `.value`：`tappable` 是 computed（ref），直接写 `if (!tappable)` 恒为假、门形同虚设
	if (!tappable.value) return;
	emit('tap');
}
</script>

<style lang="scss" scoped>
/*
  行高与发丝线（尺度逐条来自设计稿的 `.fv`）：行 **26rpx 上下内距 + 行间发丝**——
  这两条是本组件观感的关键：没有发丝线时，十几行右对齐的值会糊成一堵墙（用户 2026-10-23
  真机反馈「表单排列是乱的」）。
  ⚠️ 发丝**不能写 `.frow + .frow`**：行是 `form-row` 的内部根节点，而 MP 端自定义组件的
  **宿主节点是真实元素**（见组件头注释），两个实例的根节点隔着两层宿主、不是相邻兄弟
  → 兄弟选择器在真机上一条线都出不来（H5 无宿主节点、反而出线，两端还会不一致）。
  故发丝改由 `divider` prop 直接挂在行自己的根节点上：跨端一致、且与 `:last-child` 无关
  （结构伪类在小程序端不支持，是 rule-style-tokens 的黑名单）。
*/
.frow {
	// ---- 可移植配置：换项目只改这一段 ----
	--frow-label-width: 240rpx;
	--frow-label-color: #{$text-sub};
	--frow-value-color: #{$text-title};
	--frow-placeholder-color: #{$text-muted};
	--frow-unit-color: #{$text-sub};
	--frow-divider-color: #{$divider-color};
	--frow-arrow-color: #{$text-muted};
	--frow-required-color: #{$color-danger};
	--frow-missing-bg: #{$color-tag-warm-bg};
	--frow-missing-color: #{$color-tag-warm-fg};
	--frow-hint-color: #{$text-muted};
	--frow-error-color: #{$color-danger};
	// ------------------------------------
	padding: 26rpx 0;
}

.frow__line {
	display: flex;
	align-items: center;
}

/* 多行值：标签/箭头保持垂直居中，值按 pre-wrap 完整换行 */
.frow--wrap .frow__line {
	align-items: flex-start;
}

.frow--wrap .frow__label {
	padding-top: 2rpx;
}

.frow--wrap .frow__arrow {
	align-self: center;
}

/* 行间发丝（页面给分组内第 2..n 行传 `divider`） */
.frow--divider {
	border-top: 1rpx solid var(--frow-divider-color);
}

.frow--hover {
	opacity: 0.7;
}

/* 行下提示 / 错误：块占值列（标签列宽由 --frow-label-width 统一），文案右对齐——
   值本身贴右，提示/错误跟着贴右才压在值的正下方；左对齐时短文案离值太远，关联不起来 */
.frow__hint,
.frow__error {
	display: block;
	margin-top: 6rpx;
	padding-left: var(--frow-label-width);
	font-size: $fs-micro;
	line-height: 1.5;
	text-align: right;
}

.frow__hint {
	color: var(--frow-hint-color);
}

.frow__error {
	color: var(--frow-error-color);
}

/* 标签列定宽 240rpx：窄了四字标签会贴到值上，右缘也跟着参差 */
.frow__label {
	flex-shrink: 0;
	width: var(--frow-label-width);
	font-size: $fs-body;
	color: var(--frow-label-color);
}

/* 必填星：照项目口径保留红点（设计稿 §③ 的待拍板项，本版先照原型留） */
.frow__req {
	margin-left: 4rpx;
	color: var(--frow-required-color);
	font-weight: $fw-semibold;
	font-size: $fs-body;
}

.frow__val {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	min-width: 0;
}

.frow__text {
	font-size: $fs-body;
	font-weight: $fw-semibold;
	color: var(--frow-value-color);
	letter-spacing: 0.5rpx;
	text-align: right;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.frow__text--ph {
	color: var(--frow-placeholder-color);
	font-weight: $fw-medium;
}

/* 多行值：保留换行、允许撑高，不再单行省略。
   多行必须左对齐：右对齐会让每行按各自长度贴右，左缘参差不齐（真机反馈「换行后全挤到右边」） */
.frow__text--wrap {
	flex: 1;
	min-width: 0;
	white-space: pre-wrap;
	text-align: left;
	overflow: visible;
	text-overflow: clip;
	word-break: break-word;
	line-height: 1.5;
}

/* 单位（随值同排、低一档） */
.frow__unit {
	margin-left: 6rpx;
	font-size: $fs-caption;
	font-weight: $fw-regular;
	color: var(--frow-unit-color);
}

/* 「未查到」芯片：与表单里其它芯片同语言，表达「这一格拿不到值」而不是空着 */
.frow__miss {
	padding: 2rpx 12rpx;
	border-radius: $rd-chip;
	background-color: var(--frow-missing-bg);
	color: var(--frow-missing-color);
	font-size: $fs-micro;
	font-weight: $fw-semibold;
}

.frow__arrow {
	flex-shrink: 0;
	margin-left: $sp-2;
	font-size: $fs-cta;
	/* 光学校准由 app-chevron 负责，这里只留版式与字号/颜色 */
	color: var(--frow-arrow-color);
}
</style>