import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog-6F9KzkZO.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var cache = null;
var loadCatalog_createServerFn_handler = createServerRpc({
	id: "f4b1431ee092af3d7026ff9433f69bf5743bbac337d6d66c90b7885a14fe7759",
	name: "loadCatalog",
	filename: "src/lib/catalog.ts"
}, (opts) => loadCatalog.__executeServer(opts));
var loadCatalog = createServerFn({ method: "GET" }).handler(loadCatalog_createServerFn_handler, async () => {
	if (cache && Date.now() - cache.at < 18e5) return cache.items;
	const res = await fetch("https://twwauction.com/api/prices", { headers: { accept: "application/json" } });
	if (!res.ok) throw new Error("Could not load item values");
	const items = (await res.json()).filter((row) => row.name && typeof row.value === "number").map((row) => {
		const trade = row.trade?.value;
		const shown = typeof trade === "number" ? trade : row.value;
		return {
			slug: row.slug || row.name,
			name: row.name,
			kind: row.kind || "Item",
			value: Math.round(shown)
		};
	}).sort((a, b) => a.name.localeCompare(b.name));
	cache = {
		at: Date.now(),
		items
	};
	return items;
});
//#endregion
export { loadCatalog_createServerFn_handler };
