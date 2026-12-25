// ---------------------------------------------------------------------------
// 左右滑动切页签 — 手势判定（无 DOM 依赖，不 preventDefault，不抢纵向滚动）
// ---------------------------------------------------------------------------
// 两处共用同一份判定：
//   · app-swipe-tabs（包裹局部内容区）
//   · app-hud-page 的 swipe prop（绑在页壳根节点，覆盖整页）
// 判定：横向位移 ≥ threshold 且明显大于纵向（×1.2）才算切页签；
//       左滑看下一项、右滑回上一项，首尾边界不发事件。

/**
 * @param {object} options
 * @param {() => string|number} options.current 当前页签 key
 * @param {() => Array} options.keys 页签顺序（与页签栏 items.value 一致）
 * @param {(next: string|number) => void} options.onChange 切到新页签时回调
 * @param {() => boolean} [options.disabled] 是否禁用（无权限 / 单页签）
 * @param {number} [options.threshold=60] 横向触发阈值（px）
 * @returns {{ onTouchStart: Function, onTouchEnd: Function, onTouchCancel: Function }}
 */
export function useSwipeTabs({
	current,
	keys,
	onChange,
	disabled = () => false,
	threshold = 60
}) {
	let startX = 0;
	let startY = 0;
	let tracking = false;

	function onTouchStart(e) {
		const list = keys() || [];
		if (disabled() || list.length < 2) return;
		// 多指触摸（缩放等）不做页签切换
		if (!e.touches || e.touches.length !== 1) {
			tracking = false;
			return;
		}
		tracking = true;
		startX = e.touches[0].clientX;
		startY = e.touches[0].clientY;
	}

	function onTouchEnd(e) {
		if (!tracking) return;
		tracking = false;
		const touch = e.changedTouches && e.changedTouches[0];
		if (!touch) return;
		const dx = touch.clientX - startX;
		const dy = touch.clientY - startY;
		// 横向位移够长且明显大于纵向：才算切页签，避免和页面上下滚动抢手势
		if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.2) return;
		const list = keys() || [];
		const index = list.indexOf(current());
		if (index < 0) return;
		// 左滑看下一项，右滑回上一项；首尾边界不发事件
		const nextIndex = dx < 0 ? index + 1 : index - 1;
		if (nextIndex < 0 || nextIndex >= list.length) return;
		onChange(list[nextIndex]);
	}

	function onTouchCancel() {
		tracking = false;
	}

	return { onTouchStart, onTouchEnd, onTouchCancel };
}