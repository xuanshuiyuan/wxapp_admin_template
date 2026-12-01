// ---------------------------------------------------------------------------
// 键盘让位（全项目唯一入口）。
//
// 背景（为什么不能一套 CSS 包打天下）：
//   · 系统只会滚「页面」，不会替你滚内部 scroll-view；
//   · iOS 键盘只缩「视觉视口」、不缩「布局视口」，100vh 容器不会自己变矮。
// 因此按页面形态分两种用法：
//   · spacer（默认）——可滚表单页：把键盘高度写成 CSS 变量 --kb-height，
//     页面底部据此垫出可滚余量，最后一个输入框才滚得到键盘上方；全端启用、零机型分支。
//   · shrink        ——锁死视口壳（贴底输入区，如 AI 诊断 composer）：把根节点高度
//     直接压到「键盘收起时窗口高 - 键盘高」，整列内容区缩短、贴底输入区随之上移。
//     小程序全端启用：锁死 100vh + overflow:hidden 的壳里系统 adjust-position
//     没有可滚的页面可推，不能指望系统替我们上推。H5 无键盘 API，自动失活。
//     ⚠️ 不用 padding 收缩：部分微信版本对 `height:100vh + padding + border-box`
//     不重排内容盒（真机实测：JS 算出了 padding，节点高度和画面都不变）。
//
// 高度来源（两路写同一份模块级状态，去重后不会抖）：
//   1) input 自己的事件（**主路**）：focus / keyboardheightchange 由 app-input 透传，
//      页面调用 applyKeyboardHeightEvent(event) 写入。安卓上全局 API 不一定触发，
//      这条才是各端都可靠的高度源。
//   2) 全局 uni.onKeyboardHeightChange（兜底）：页面/组件挂载期间注册。
//      ⚠️ 它的回调是 `{ height, duration }`，**没有 detail**；而输入组件事件是
//      `{ detail: { height } }`。两种形状都要认，否则全局监听永远读到 0
//      （2026-12-01 真机「键盘弹起只闪一下又落回」的根因）。
//
// 页面/组件只读 style，把它绑到根节点即可。
// ---------------------------------------------------------------------------

import { ref, computed, onMounted, onUnmounted } from 'vue';
import { onShow, onHide, onUnload } from '@dcloudio/uni-app';
import { isMP } from '@/services/platform';

// 模块级共享：同一时刻只有一个页面在前台、只有一个输入框聚焦，
// 键盘高度不存在多页并发问题；页面 onHide / 组件 unmount 时统一归零。
const sharedHeight = ref(0);

// 键盘收起时「页壳的真实高度」（px）。shrink 用它推出「键盘上沿」的绝对高度：
// 直接给页壳设 height = rest - kb，比 padding+border-box 更不挑渲染引擎。
// 来源优先级：页壳自己量到的渲染高度 > 系统 windowHeight 兜底。
// ⚠️ 自定义 tabBar / 自定义导航下 windowHeight 与页壳实际高度（100vh）口径可能不一致，
//    只用 windowHeight 当基准会让页壳多缩一段（真机「第一次点输入框，输入框多跳一截」）。
let restWindowHeight = 0;
let restHeightMeasured = false;

function readWindowHeight() {
	// 优先新 API；⚠️ uni 的 getWindowInfo 在部分基础库上会直接抛错（没有 wx.getWindowInfo），
	// 所以两个 API 必须各自 try，抛错后一定要回落 getSystemInfoSync，否则基准恒为 0。
	try {
		if (typeof uni.getWindowInfo === 'function') {
			const info = uni.getWindowInfo();
			if (info && info.windowHeight > 0) return info.windowHeight;
		}
	} catch (e) {
		// 老基础库没有 wx.getWindowInfo，继续走下面的兜底
	}
	try {
		const info = uni.getSystemInfoSync();
		return (info && info.windowHeight) || 0;
	} catch (e) {
		return 0;
	}
}

function rememberRestWindowHeight() {
	// 已经用真实渲染高度校正过就不再让系统口径覆盖（否则键盘收起后会写回偏小的值）
	if (restHeightMeasured) return;
	const h = readWindowHeight();
	if (h > 0) restWindowHeight = h;
}

/**
 * 用页壳的真实渲染高度校正 shrink 基准（px）。
 * 页壳在键盘收起时量一次自己的高度传进来；比 windowHeight 可靠
 * （自定义 tabBar / 自定义导航下两者可能差一个 tabBar 高度）。
 * @param {number} value 键盘收起时页壳的像素高度
 */
export function setRestHeight(value) {
	const h = Number(value) || 0;
	if (h <= 0) return;
	restWindowHeight = h;
	restHeightMeasured = true;
}

// 模块加载时先量一次：此时一定没有键盘，避免 onMounted 之前或键盘动画期间取到错误值
restWindowHeight = readWindowHeight() || 0;

/**
 * 写入键盘高度（px）。全局监听、input 的 focus / keyboardheightchange 都汇到这里。
 * @param {number} value
 */
export function setKeyboardHeight(value) {
	const next = Math.max(0, Number(value) || 0);
	// 去重：focus 与 keyboardheightchange 常报同一个高度，重复赋值会多一次 setData/重排
	if (next === sharedHeight.value) return;
	sharedHeight.value = next;
	// 键盘收起时窗口恢复正常，记下来当下一轮的基准
	if (next <= 0) rememberRestWindowHeight();
}

// 从两种事件形状里取键盘高度：
//   · 全局 uni.onKeyboardHeightChange → { height, duration }
//   · 输入组件的 focus / keyboardheightchange 事件 → { detail: { height } }
function pickKeyboardHeight(event) {
	if (!event) return 0;
	if (event.detail && typeof event.detail.height === 'number') return event.detail.height;
	if (typeof event.height === 'number') return event.height;
	return 0;
}

// 多输入框表单切换字段是 blur(A) → focus(B)：如果每个输入框各自延迟归零，
// A 的定时器会在 B 聚焦后把高度清掉，底部余量就会抖一下。
// 现代基础库有 keyboardheightchange(0) 负责「键盘收起」这个信号，所以 blur 不归零；
// 只有缺这个 API 的旧基础库才走这里的全局延迟兜底（且是全局一份，不是每个字段各一份）。
const hasKeyboardHeightApi =
	typeof uni !== 'undefined' && typeof uni.onKeyboardHeightChange === 'function';
let resetTimer = null;

/** 输入框失焦后的兜底归零（仅旧基础库；现代基础库由 keyboardheightchange(0) 负责） */
export function scheduleKeyboardReset() {
	if (hasKeyboardHeightApi) return;
	if (resetTimer) clearTimeout(resetTimer);
	resetTimer = setTimeout(() => {
		resetTimer = null;
		setKeyboardHeight(0);
	}, 60);
}

/** 新输入框聚焦时取消待执行的归零 */
export function cancelKeyboardReset() {
	if (!resetTimer) return;
	clearTimeout(resetTimer);
	resetTimer = null;
}

/**
 * 组件事件入口（主路）：把 input 的 focus / keyboardheightchange 事件写进共享高度。
 * 页面把模板事件直接绑到它即可：@focus="applyKeyboardHeightEvent"
 *                                      @keyboardheightchange="applyKeyboardHeightEvent"
 * 为什么不能只靠全局监听：安卓（及部分基础库）上 uni.onKeyboardHeightChange 不触发，
 * 只有 input 自己 emit 的 keyboardheightchange 才在各端都可靠。
 * @param {any} event 组件事件对象
 */
export function applyKeyboardHeightEvent(event) {
	if (!event) return;
	const height = pickKeyboardHeight(event);
	if (height > 0) {
		cancelKeyboardReset();
		setKeyboardHeight(height);
		return;
	}
	// focus 拿不到高度属正常（切字段），不要清；只有 keyboardheightchange 报 0 才是收起
	if (event.type !== 'keyboardheightchange') return;
	setKeyboardHeight(0);
}

/**
 * @param {object} [options]
 * @param {'spacer'|'shrink'} [options.mode] spacer = 可滚表单页底部余量（全端）；shrink = 锁死壳整体缩短（小程序全端）
 * @param {boolean} [options.listen] 是否注册全局键盘高度监听，默认 true
 * @param {'page'|'component'} [options.lifecycle] 注册时机：page = onShow/onHide/onUnload（页面 setup）；
 *   component = onMounted/onUnmounted（在自定义组件里用，页面生命周期钩子进不了子组件）
 * @returns {{
 *   keyboardHeight: import('vue').Ref<number>,
 *   keyboardOpen: import('vue').ComputedRef<boolean>,
 *   style: import('vue').ComputedRef<object>,
 *   manualOffset: boolean,
 *   onFocus: (e: any) => void,
 *   onBlur: () => void,
 *   onKeyboardHeightChange: (e: any) => void
 * }}
 */
export function useKeyboardOffset(options = {}) {
	const mode = options.mode === 'shrink' ? 'shrink' : 'spacer';
	const listen = options.listen !== false;
	const lifecycle = options.lifecycle === 'component' ? 'component' : 'page';
	// shrink 在小程序全端启用；spacer 全端启用（H5 无键盘 API 时高度恒为 0，无损）
	const enabled = mode !== 'shrink' || isMP;
	// shrink 模式需要页面关掉系统自动上推，改由我们控制
	const manualOffset = mode === 'shrink' && enabled;
	const height = sharedHeight;

	// input 的 focus 事件 detail 带键盘高度（基础库 ≥1.9.90），比 keyboardheightchange 更早
	function onFocus(event) {
		if (!enabled) return;
		cancelKeyboardReset();
		const h = pickKeyboardHeight(event);
		// 切字段时 focus 可能拿不到高度（或为 0），不要因此把已有高度清掉
		if (h > 0) setKeyboardHeight(h);
	}

	function onBlur() {
		if (!enabled) return;
		// 现代基础库是空操作（收起靠 keyboardheightchange(0)），多字段切换不会塌陷
		scheduleKeyboardReset();
	}

	function onKeyboardHeightChange(event) {
		const h = pickKeyboardHeight(event);
		if (h > 0) cancelKeyboardReset();
		setKeyboardHeight(h);
	}

	if (enabled && listen && hasKeyboardHeightApi) {
		const start = () => {
			// 进入页面先归零：上一个页面弹栈/切 tab 时若有残留高度，避免新页面开局就带底部余量
			cancelKeyboardReset();
			setKeyboardHeight(0);
			rememberRestWindowHeight();
			try {
				uni.onKeyboardHeightChange(onKeyboardHeightChange);
			} catch (e) {
				// 低版本基础库没有该 API：降级为「系统默认上推 + 固定底部余量」，不阻断页面
				console.warn('[useKeyboardOffset] 键盘高度监听不可用：', e);
			}
		};
		const stop = () => {
			cancelKeyboardReset();
			setKeyboardHeight(0);
			try {
				uni.offKeyboardHeightChange(onKeyboardHeightChange);
			} catch (e) {
				// 未注册成功时反注册失败属正常，忽略
			}
		};

		if (lifecycle === 'component') {
			// 自定义组件拿不到 onShow/onHide，只能挂在 Vue 生命周期上
			onMounted(start);
			onUnmounted(stop);
		} else {
			// tab 页切走走 onHide，普通页弹栈走 onUnload，两处都要注销
			onShow(start);
			onHide(stop);
			onUnload(stop);
		}
	}

	const keyboardOpen = computed(() => height.value > 0);

	const style = computed(() => {
		if (!enabled) return {};
		if (mode === 'shrink') {
			if (!(height.value > 0)) return { boxSizing: 'border-box' };
			// 直接压缩页壳高度：键盘上沿 = 键盘收起时窗口高 - 键盘高。
			const base = restWindowHeight || readWindowHeight();
			const target = base > 0 ? Math.max(0, base - height.value) : 0;
			if (target > 0) return { height: target + 'px', boxSizing: 'border-box' };
			// 兜底：拿不到窗口高度时用 CSS 计算（vh 在键盘弹出时不缩布局视口）
			return { height: `calc(100vh - ${height.value}px)`, boxSizing: 'border-box' };
		}
		return { '--kb-height': height.value + 'px' };
	});

	return {
		keyboardHeight: height,
		keyboardOpen,
		style,
		manualOffset,
		onFocus,
		onBlur,
		onKeyboardHeightChange
	};
}