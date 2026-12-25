// ---------------------------------------------------------------------------
// demo 域演示数据（USE_MOCK = true 时生效，见 config/mock.js）。
//
// 契约对齐 api/demo.js：返回形态与 curl 完全一致（{code,msg,data} 信封），
// 方法签名同为 (params|data, options) 两参；页面 / useList 不感知数据源差异。
// ⚠️ 只模拟成功信封：options 的 loading/toast/guard 副作用与错误码路径不模拟——
//    错误分支与全局守卫的联调必须切回真实接口验证。
// ⚠️ 不含 login：demo 登录是连通性自测专用（打真实后端验签名链路），mock 它没有意义；
//    无后端的会话演示由 DEMO_MODE（config/demo.js）承担，两套开关互补。
// 数据在内存态：刷新页面即重置——演示数据不做持久化，避免与真实会话存储混淆。
// ---------------------------------------------------------------------------

const LATENCY = 200; // 模拟网络延迟，让 loading / 骨架屏档位可见

let nextId = 4;
let rows = [
	{ id: 3, name: '示例记录 C', remark: '演示数据：VITE_USE_MOCK=true 时由 src/mock/demo.js 提供', status: 1, status_text: '正常', create_time: 1766600000 },
	{ id: 2, name: '示例记录 B', remark: '接真实接口时把 VITE_USE_MOCK 改回 false', status: 1, status_text: '正常', create_time: 1766500000 },
	{ id: 1, name: '示例记录 A', remark: '', status: 1, status_text: '正常', create_time: 1766400000 }
];

function ok(data) {
	return new Promise(resolve => {
		setTimeout(() => resolve({ code: 0, msg: 'ok', data }), LATENCY);
	});
}

export const mockDemoApi = {
	/** 分页列表：契约同 GET web/demo/list，data = { list, total }；options 对齐真实域签名，mock 不消费 */
	list(params, options) {
		const page = Number(params && params.page) || 1;
		const pageSize = Number(params && params.page_size) || 10;
		const start = (page - 1) * pageSize;
		return ok({ list: rows.slice(start, start + pageSize), total: rows.length });
	},

	/** 创建：契约同 POST web/demo/create；options 对齐真实域签名，mock 不消费 */
	create(data, options) {
		const id = nextId++;
		rows.unshift({
			id,
			name: String((data && data.name) || ''),
			remark: String((data && data.remark) || ''),
			status: 1,
			status_text: '正常',
			create_time: Math.floor(Date.now() / 1000)
		});
		// 演示数据没有后端 webview 预览页，doc_preview_url 置空（页面按缺值处理）
		return ok({ id, doc_preview_url: '' });
	},

	/** 软删：契约同 POST web/demo/delete；options 对齐真实域签名，mock 不消费 */
	remove(id, options) {
		rows = rows.filter(r => String(r.id) !== String(id));
		return ok({});
	}
};

export default mockDemoApi;