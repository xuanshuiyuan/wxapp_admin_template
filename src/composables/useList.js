// ---------------------------------------------------------------------------
// 分页列表通用逻辑：下拉刷新、触底加载、搜索重载、空态、失败重试。
// 管理后台一半的页面都是这个形态，抽在这里，页面只写「调哪个接口 + 怎么渲染」。
//
//   import { useList } from '@/composables/useList'
//   import { vehicleApi } from '@/api'
//
//   const { items, loading, finished, error, reload } = useList(vehicleApi.valuationList, {
//     params: () => ({ keyword: keyword.value })   // 每次请求前取最新筛选条件
//   })
//
// 后端分页契约（v1.0.5 文档 bind_valuation/list）：query 传 page/page_size，
// 响应 data 为 { list, total, page, page_size } —— 与 defaultPick / 默认键名完全吻合，零配置可用。
//
// 页面需要配套：pages.json 里该页开 "enablePullDownRefresh": true，
// 并在 scroll-view 之外依赖页面级触底（onReachBottom 已自动注册）。
// scroll-view 内滚动 + app-refresher 的页面传 pageHooks:false，自行接 loadMore/refresh。
//
// ⚠️ `reload` / `refresh` / `loadMore` 都返回 **boolean**（这次到底有没有拉回来）：失败**不外抛**
// （列表页靠 `error` 渲染错误态），故调用方只能靠它分辨成败。把 `refresh` 直接交给
// `usePullRefresh` 时这个返回值就是「要不要推进『最后更新』时刻」的依据，见其 `onRefresh` 注释。
// ---------------------------------------------------------------------------

import { ref, computed } from 'vue';
import { onLoad, onReachBottom, onPullDownRefresh, onShow } from '@dcloudio/uni-app';
import { clearListDirty, consumeListDirty } from '@/services/listDirty';

/**
 * 后端分页结构尚未统一，这里做一层容错取值；
 * 若某接口字段特殊，给 useList 传自定义 pick 即可，不必改本文件。
 */
export function defaultPick(body) {
	const d = (body && body.data) || {};
	if (Array.isArray(d)) return { list: d, total: d.length };
	const list = d.list || d.data || d.rows || [];
	const total = Number(d.total || d.count || 0);
	return { list, total };
}

/**
 * @param {Function} fetcher 形如 (query, options) => Promise<body>，直接传 api 里的方法
 * @param {object} [config]
 * @param {number} [config.pageSize=20]
 * @param {string} [config.pageNumKey='page']       后端页码字段名
 * @param {string} [config.pageSizeKey='page_size'] 后端每量字段名
 * @param {boolean} [config.immediate=true]         进入页面自动加载第一页
 * @param {Function} [config.params]                返回额外的查询条件（响应式取值放这里）
 * @param {Function} [config.pick]                  从响应里取 { list, total }
 * @param {boolean} [config.toastOnError=false]     失败是否弹 toast（默认只置 error，交给页面重试 UI）
 * @param {boolean} [config.refreshOnReturn=false]  从子页返回本页时，**被标脏**才 reload（见下）
 * @param {string}  [config.dirtyKey='']           刷新标记的 key（通常传本页路径常量）；不传则退化为「每次返回都 reload」
 * @param {boolean} [config.pageHooks=true]        自动注册页面级触底/下拉钩子；scroll-view 内滚动的页面关掉自行接线
 */
export function useList(fetcher, config = {}) {
	const {
		pageSize = 20,
		pageNumKey = 'page',
		pageSizeKey = 'page_size',
		immediate = true,
		params = () => ({}),
		pick = defaultPick,
		toastOnError = false,
		refreshOnReturn = false,
		dirtyKey = '',
		pageHooks = true
	} = config;

	const items = ref([]);
	const body = ref(null); // 最近一次原始响应：后端附带字典（如 meal_type_list）时从这里取
	const total = ref(0);
	const page = ref(0);
	const loading = ref(false);
	const refreshing = ref(false);
	const error = ref('');
	const finished = ref(false);

	const hasItems = computed(() => items.value.length > 0);
	const isEmpty = computed(() => !loading.value && !error.value && items.value.length === 0);
	const firstLoading = computed(() => loading.value && items.value.length === 0);

	// latest-wins：筛选条件变化时允许**强制**发起新请求；旧请求回来只丢弃响应，
	// 且只有最新一次请求能改 loading / body / items，避免旧分类把新分类写回去。
	// （取代旧版 pendingReload 排队补拉：排队意味着旧条件的数据仍会先渲染一瞬）
	let requestSeq = 0;

	async function fetchPage(targetPage, { force = false } = {}) {
		// 普通加载（触底 / 下拉）在飞时仍直接放行：返回 false（没拉回来）。
		// reload 传 force=true 时则允许覆盖在飞请求（latest-wins）。
		if (loading.value && !force) return false;
		const seq = ++requestSeq;
		loading.value = true;
		error.value = '';
		try {
			const query = { ...params(), [pageNumKey]: targetPage, [pageSizeKey]: pageSize };
			const response = await fetcher(query, { toast: toastOnError });
			// 期间又被 reload 覆盖：这次响应作废，不写任何状态
			if (seq !== requestSeq) return false;
			body.value = response;
			const parsed = pick(response);
			const list = Array.isArray(parsed.list) ? parsed.list : [];
			items.value = targetPage <= 1 ? list : items.value.concat(list);
			total.value = parsed.total || items.value.length;
			page.value = targetPage;
			// 无 total 时靠「不足一页」判断到底，有 total 时以总数为准
			finished.value = list.length < pageSize || (parsed.total > 0 && items.value.length >= parsed.total);
			return true;
		} catch (e) {
			// 过期请求的错误也丢弃，避免旧分类的错误覆盖新分类
			if (seq !== requestSeq) return false;
			// 错误**不外抛**（列表页靠 error 渲染错误态），故必须靠返回值把成败告诉调用方：
			// `usePullRefresh` 的「最后更新」时刻据此判定，见本函数头注释
			error.value = (e && e.message) || '加载失败';
			return false;
		} finally {
			// 只有最新的那次请求负责收 loading / refreshing；被覆盖的旧请求不能把新请求的 loading 关掉
			if (seq === requestSeq) {
				loading.value = false;
				if (refreshing.value) {
					refreshing.value = false;
					uni.stopPullDownRefresh();
				}
			}
		}
	}

	/** 回到第一页重新拉（筛选条件变化时调用）。返回**是否拉回来了**（boolean）。
	 *  在飞时也强制发起新请求（latest-wins），不静默丢弃筛选变化。 */
	function reload() {
		finished.value = false;
		return fetchPage(1, { force: true });
	}

	/** 触底加载下一页。返回**是否拉回来了**（boolean）；在飞 / 已到底返回 `false` */
	function loadMore() {
		if (loading.value || finished.value) return Promise.resolve(false);
		return fetchPage(page.value + 1);
	}

	/** 下拉刷新：不立刻清空列表，避免刷新过程中白屏。返回**是否拉回来了**（boolean）—— `usePullRefresh`
	 *  直接拿它决定要不要推进「最后更新」时刻，故**不要**在这里把 `fetchPage` 的 false 吞掉 */
	function refresh() {
		// 在飞时别先置 refreshing：fetchPage 会直接返回 false，refreshing 就永远回不去。
		// 下拉刷新不强制覆盖在飞请求（reload 才是筛选变化的最新值语义）。
		if (loading.value) return Promise.resolve(false);
		refreshing.value = true;
		finished.value = false;
		return fetchPage(1);
	}

	onLoad(() => {
		// 进页取到的一定是最新数据：把之前遗留的脏标记作废，
		// 否则紧接着的首次 onShow 判定会白刷一次（见下）
		if (dirtyKey) clearListDirty(dirtyKey);
		if (immediate) reload();
	});

	// ★ 管理列表的「返回刷新」口径（2026-11-12 用户定，取代「返回即无条件刷新」）：
	//   只有子页**确实改了数据**（表单保存 / 删除 / 启停…成功后 markListDirty）才重取。
	//   无条件 reload 会让「点进去看一眼再返回」也把列表整体替换
	//   （setData 重绘 + 底部「没有更多了」翻转），视觉上闪一下。
	//   ⚠️ 首次 onShow 与 onLoad 相邻触发，跳过它，否则进页会连打两次。
	let shown = false;
	onShow(() => {
		if (!refreshOnReturn) return;
		if (!shown) {
			shown = true;
			return;
		}
		if (dirtyKey && !consumeListDirty(dirtyKey)) return;
		reload();
	});

	if (pageHooks) {
		onReachBottom(() => {
			loadMore();
		});

		onPullDownRefresh(() => {
			refresh();
		});
	}

	return {
		items,
		body,
		total,
		page,
		loading,
		refreshing,
		finished,
		error,
		hasItems,
		isEmpty,
		firstLoading,
		reload,
		refresh,
		loadMore
	};
}

export default useList;