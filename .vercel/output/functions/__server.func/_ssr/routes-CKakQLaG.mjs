import { i as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as Trash2, r as Plus } from "../_libs/lucide-react.mjs";
import { a as CartesianGrid, i as Area, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CKakQLaG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var loadCatalog = createServerFn({ method: "GET" }).handler(createSsrRpc("f4b1431ee092af3d7026ff9433f69bf5743bbac337d6d66c90b7885a14fe7759"));
var SPOTS = [
	"Black Market",
	"Silvertown",
	"Howling Peak"
];
function applyStacks(inventory, delta, sign) {
	const map = new Map(inventory.map((s) => [s.slug, { ...s }]));
	for (const item of delta) {
		const qty = Math.max(0, Math.round(item.qty || 0));
		if (!qty) continue;
		const current = map.get(item.slug) ?? {
			slug: item.slug,
			name: item.name,
			value: item.value,
			qty: 0
		};
		current.qty += sign * qty;
		current.name = item.name;
		current.value = item.value;
		if (current.qty <= 0) map.delete(item.slug);
		else map.set(item.slug, current);
	}
	return [...map.values()].sort((a, b) => b.value * b.qty - a.value * a.qty || a.name.localeCompare(b.name));
}
function tradePnl(t) {
	return (Number(t.gotValue) || 0) + (Number(t.cashIn) || 0) - ((Number(t.gaveValue) || 0) + (Number(t.cashOut) || 0) + (Number(t.fee) || 0));
}
function formatMoney(n) {
	return `${n < 0 ? "−" : ""}$${Math.abs(Math.round(n)).toLocaleString()}`;
}
function formatSigned(n) {
	if (n > 0) return `+${formatMoney(n)}`;
	if (n < 0) return `−${formatMoney(Math.abs(n))}`;
	return formatMoney(0);
}
function monthKey(iso) {
	return iso.slice(0, 7);
}
function currentMonthKey(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(key) {
	const [y, m] = key.split("-").map(Number);
	return new Date(y, (m || 1) - 1, 1).toLocaleDateString(void 0, {
		month: "long",
		year: "numeric"
	});
}
function computeStats(trades) {
	const ordered = [...trades].sort((a, b) => a.closedOn.localeCompare(b.closedOn));
	let net = 0;
	let wins = 0;
	let losses = 0;
	let scratches = 0;
	let grossWin = 0;
	let grossLoss = 0;
	let bestStreak = 0;
	let worstStreak = 0;
	let streak = 0;
	for (const t of ordered) {
		const p = tradePnl(t);
		net += p;
		if (p > .5) {
			wins += 1;
			grossWin += p;
			streak = streak > 0 ? streak + 1 : 1;
		} else if (p < -.5) {
			losses += 1;
			grossLoss += Math.abs(p);
			streak = streak < 0 ? streak - 1 : -1;
		} else {
			scratches += 1;
			streak = 0;
		}
		bestStreak = Math.max(bestStreak, streak);
		worstStreak = Math.min(worstStreak, streak);
	}
	const decided = wins + losses;
	return {
		net,
		wins,
		losses,
		scratches,
		winRate: decided ? wins / decided : 0,
		profitFactor: grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0,
		avgWin: wins ? grossWin / wins : 0,
		avgLoss: losses ? grossLoss / losses : 0,
		expectancy: trades.length ? net / trades.length : 0,
		bestStreak,
		worstStreak
	};
}
function equityCurve(trades) {
	const ordered = [...trades].sort((a, b) => a.closedOn.localeCompare(b.closedOn) || a.id.localeCompare(b.id));
	let equity = 0;
	const points = [];
	for (const t of ordered) {
		equity += tradePnl(t);
		const last = points[points.length - 1];
		if (last && last.date === t.closedOn) last.equity = Math.round(equity);
		else points.push({
			date: t.closedOn,
			equity: Math.round(equity)
		});
	}
	return points;
}
function demoTrades(now = /* @__PURE__ */ new Date()) {
	const rows = [
		{
			spot: "Black Market",
			partner: "DustyBill",
			gave: "Guycot Carbine",
			got: "Lancaster + cash",
			gaveValue: 85e3,
			gotValue: 7e4,
			cashOut: 0,
			cashIn: 25e3,
			fee: 2500,
			notes: ""
		},
		{
			spot: "Howling Peak",
			partner: "SilverMae",
			gave: "Paterson Navy",
			got: "Prototype Pistol",
			gaveValue: 4e4,
			gotValue: 52e3,
			cashOut: 5e3,
			cashIn: 0,
			fee: 1800,
			notes: ""
		},
		{
			spot: "Silvertown",
			partner: "Rio",
			gave: "Cash stack",
			got: "Event revolver",
			gaveValue: 0,
			gotValue: 3e4,
			cashOut: 22e3,
			cashIn: 0,
			fee: 900,
			notes: ""
		},
		{
			spot: "Black Market",
			partner: "JimmyNo",
			gave: "Auction rifle",
			got: "Two pistols",
			gaveValue: 12e4,
			gotValue: 98e3,
			cashOut: 0,
			cashIn: 1e4,
			fee: 4e3,
			notes: "Overpaid"
		},
		{
			spot: "Howling Peak",
			partner: "Cinder",
			gave: "Event knife",
			got: "Guycot Pistol",
			gaveValue: 15e3,
			gotValue: 28e3,
			cashOut: 0,
			cashIn: 0,
			fee: 700,
			notes: ""
		}
	];
	const out = [];
	const day = new Date(now);
	day.setDate(day.getDate() - 36);
	let i = 0;
	while (out.length < 22 && day <= now) {
		if (day.getDay() !== 0) {
			const base = rows[i % rows.length];
			const drift = i * 13 % 7 - 3;
			out.push({
				...base,
				id: `demo-${i}`,
				gaveValue: Math.max(0, base.gaveValue + drift * 1500),
				gotValue: Math.max(0, base.gotValue + (i % 3 - 1) * 2e3),
				closedOn: day.toISOString().slice(0, 10)
			});
			i += 1;
		}
		day.setDate(day.getDate() + 1);
	}
	return out;
}
function uid() {
	return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
var useLedger = create()(persist((set) => ({
	trades: demoTrades(),
	goals: { monthlyTarget: 1e5 },
	seeded: true,
	inventory: [],
	cash: 0,
	addTrade: (t) => set((s) => {
		let inventory = applyStacks(s.inventory ?? [], t.gaveStacks ?? [], -1);
		inventory = applyStacks(inventory, t.gotStacks ?? [], 1);
		return {
			trades: [{
				...t,
				id: uid()
			}, ...s.trades],
			inventory,
			cash: (s.cash || 0) - (t.cashOut || 0) + (t.cashIn || 0) - (t.fee || 0),
			seeded: false
		};
	}),
	removeTrade: (id) => set((s) => {
		const trade = s.trades.find((t) => t.id === id);
		if (!trade) return s;
		let inventory = applyStacks(s.inventory ?? [], trade.gotStacks ?? [], -1);
		inventory = applyStacks(inventory, trade.gaveStacks ?? [], 1);
		return {
			trades: s.trades.filter((t) => t.id !== id),
			inventory,
			cash: (s.cash || 0) + (trade.cashOut || 0) - (trade.cashIn || 0) + (trade.fee || 0),
			seeded: false
		};
	}),
	setTarget: (n) => set((s) => ({ goals: {
		...s.goals,
		monthlyTarget: n
	} })),
	setCash: (n) => set({ cash: n }),
	addStack: (item) => set((s) => ({ inventory: applyStacks(s.inventory ?? [], [item], 1) })),
	setStackQty: (slug, qty) => set((s) => ({ inventory: qty <= 0 ? s.inventory.filter((item) => item.slug !== slug) : s.inventory.map((item) => item.slug === slug ? {
		...item,
		qty
	} : item) })),
	loadDemo: () => set({
		trades: demoTrades(),
		seeded: true
	}),
	clearAll: () => set({
		trades: [],
		seeded: false
	})
}), { name: "ledger-tww-v1" }));
function Home() {
	const trades = useLedger((s) => s.trades);
	const goals = useLedger((s) => s.goals);
	const addTrade = useLedger((s) => s.addTrade);
	const removeTrade = useLedger((s) => s.removeTrade);
	const setTarget = useLedger((s) => s.setTarget);
	const loadDemo = useLedger((s) => s.loadDemo);
	const clearAll = useLedger((s) => s.clearAll);
	const setCash = useLedger((s) => s.setCash);
	const addStack = useLedger((s) => s.addStack);
	const setStackQty = useLedger((s) => s.setStackQty);
	const inventory = useLedger((s) => s.inventory ?? []);
	const cash = useLedger((s) => s.cash ?? 0);
	const seeded = useLedger((s) => s.seeded);
	const [open, setOpen] = (0, import_react.useState)(false);
	const month = currentMonthKey();
	const monthTrades = (0, import_react.useMemo)(() => trades.filter((t) => monthKey(t.closedOn) === month), [trades, month]);
	const stats = (0, import_react.useMemo)(() => computeStats(trades), [trades]);
	const monthStats = (0, import_react.useMemo)(() => computeStats(monthTrades), [monthTrades]);
	const curve = (0, import_react.useMemo)(() => equityCurve(trades), [trades]);
	const progress = goals.monthlyTarget > 0 ? monthStats.net / goals.monthlyTarget : 0;
	const progressClamped = Math.max(0, Math.min(1, progress));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium tracking-[0.18em] text-brass uppercase",
						children: "The Wild West"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl leading-none text-fg sm:text-5xl",
						children: "Trade ledger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-md text-sm text-muted",
						children: "Log Black Market, Silvertown, and Howling Peak deals. Item values come from the community list. Profit is what you got, minus what you gave, the cash you added, and the trade fee."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen(true),
					className: "inline-flex h-11 items-center gap-2 rounded-full bg-brass px-5 text-sm font-semibold text-brass-ink",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						size: 16,
						strokeWidth: 2.4
					}), "Log trade"]
				})]
			}),
			seeded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm text-muted",
				children: [
					"Sample book loaded so the curve isn’t empty.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-brass underline underline-offset-2",
						onClick: clearAll,
						children: "Clear it"
					}),
					" ",
					"and start with your own."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-card border border-line bg-surface p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs tracking-wide text-muted uppercase",
							children: monthLabel(month)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl text-fg",
							children: formatSigned(monthStats.net)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm text-muted",
							children: ["Target ($)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								value: goals.monthlyTarget,
								onChange: (e) => setTarget(Math.max(0, Number(e.target.value) || 0)),
								className: "h-11 w-28 rounded-lg border border-line bg-raised px-3 text-fg"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-2 overflow-hidden rounded-full bg-raised",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-brass",
							style: { width: `${progressClamped * 100}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: progress >= 1 ? "Target hit." : `${formatMoney(Math.max(0, goals.monthlyTarget - monthStats.net))} still to go · ${monthTrades.length} trades this month`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inventory, {
				items: inventory,
				cash,
				onCash: setCash,
				onAdd: addStack,
				onQty: setStackQty
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "All-time net",
						value: formatSigned(stats.net),
						tone: stats.net >= 0 ? "up" : "down"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Win rate",
						value: `${Math.round(stats.winRate * 100)}%`,
						hint: `${stats.wins}W · ${stats.losses}L`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Profit factor",
						value: Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Expectancy",
						value: formatSigned(stats.expectancy),
						hint: `Best streak ${stats.bestStreak}`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-4 rounded-card border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "px-1 text-sm font-medium text-muted",
					children: "Cash equity"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 h-56 w-full",
					children: curve.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-1 py-10 text-sm text-muted",
						children: "No closed trades yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
							data: curve,
							margin: {
								top: 8,
								right: 8,
								left: 0,
								bottom: 0
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
									id: "eq",
									x1: "0",
									y1: "0",
									x2: "0",
									y2: "1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "0%",
										stopColor: "#c9a15b",
										stopOpacity: .35
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
										offset: "100%",
										stopColor: "#c9a15b",
										stopOpacity: 0
									})]
								}) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "#2c3530",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "date",
									tick: {
										fill: "#8d948c",
										fontSize: 11
									},
									tickLine: false,
									axisLine: false,
									minTickGap: 28
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									tick: {
										fill: "#8d948c",
										fontSize: 11
									},
									tickLine: false,
									axisLine: false,
									width: 48
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									contentStyle: {
										background: "#171c22",
										border: "1px solid #2c3530",
										borderRadius: 12,
										color: "#ece8e1"
									},
									formatter: (v) => [formatSigned(Number(v)), "Equity"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									type: "monotone",
									dataKey: "equity",
									stroke: "#c9a15b",
									fill: "url(#eq)",
									strokeWidth: 2
								})
							]
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Trades"
					}), trades.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm text-muted",
						onClick: loadDemo,
						children: "Restore sample"
					})]
				}), trades.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-card border border-dashed border-line p-8 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-fg",
						children: "The book is empty."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-3 text-sm text-brass",
						onClick: loadDemo,
						children: "Load a sample book"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-2",
					children: [...trades].sort((a, b) => b.closedOn.localeCompare(a.closedOn) || b.id.localeCompare(a.id)).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TradeRow, {
						trade: t,
						onRemove: () => removeTrade(t.id)
					}, t.id))
				})]
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TradeForm, {
				onClose: () => setOpen(false),
				onSave: (t) => {
					addTrade(t);
					setOpen(false);
				}
			})
		]
	});
}
function Stat({ label, value, hint, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-card border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-1 font-display text-2xl ${tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-fg"}`,
				children: value
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: hint
			})
		]
	});
}
function TradeRow({ trade, onRemove }) {
	const pnl = tradePnl(trade);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-baseline gap-x-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-fg",
							children: trade.gave
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted",
							children: "→"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-fg",
							children: trade.got
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "truncate text-sm text-muted",
					children: [
						trade.spot,
						trade.partner ? ` · ${trade.partner}` : "",
						" · ",
						trade.closedOn,
						trade.fee ? ` · fee ${formatMoney(trade.fee)}` : "",
						trade.notes ? ` · ${trade.notes}` : ""
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `font-medium tabular-nums ${pnl >= 0 ? "text-up" : "text-down"}`,
				children: formatSigned(pnl)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": `Remove ${trade.gave}`,
				onClick: onRemove,
				className: "grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { size: 16 })
			})
		]
	});
}
function TradeForm({ onClose, onSave }) {
	const [spot, setSpot] = (0, import_react.useState)(SPOTS[0]);
	const [partner, setPartner] = (0, import_react.useState)("");
	const [gaveItems, setGaveItems] = (0, import_react.useState)([]);
	const [gotItems, setGotItems] = (0, import_react.useState)([]);
	const [gaveValue, setGaveValue] = (0, import_react.useState)("");
	const [gotValue, setGotValue] = (0, import_react.useState)("");
	const [cashOut, setCashOut] = (0, import_react.useState)("0");
	const [cashIn, setCashIn] = (0, import_react.useState)("0");
	const [fee, setFee] = (0, import_react.useState)("0");
	const [closedOn, setClosedOn] = (0, import_react.useState)((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [notes, setNotes] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	function submit(e) {
		e.preventDefault();
		const gaveN = gaveItems.length ? gaveItems.reduce((s, i) => s + i.value * i.qty, 0) : Number(gaveValue) || 0;
		const gotN = gotItems.length ? gotItems.reduce((s, i) => s + i.value * i.qty, 0) : Number(gotValue) || 0;
		const outN = Number(cashOut) || 0;
		const inN = Number(cashIn) || 0;
		const feeN = Number(fee) || 0;
		if (gaveItems.length === 0 && gotItems.length === 0 && outN === 0 && inN === 0) {
			setError("Pick the items or enter the cash on at least one side.");
			return;
		}
		onSave({
			spot,
			partner: partner.trim(),
			gave: gaveItems.map((i) => i.qty > 1 ? `${i.qty}× ${i.name}` : i.name).join(", ") || "Cash",
			got: gotItems.map((i) => i.qty > 1 ? `${i.qty}× ${i.name}` : i.name).join(", ") || "Cash",
			gaveValue: gaveN,
			gotValue: gotN,
			gaveStacks: gaveItems.map((i) => ({
				slug: i.slug,
				name: i.name,
				value: i.value,
				qty: i.qty
			})),
			gotStacks: gotItems.map((i) => ({
				slug: i.slug,
				name: i.name,
				value: i.value,
				qty: i.qty
			})),
			cashOut: outN,
			cashIn: inN,
			fee: feeN,
			closedOn,
			notes: notes.trim()
		});
	}
	const field = "h-11 w-full rounded-lg border border-line bg-bg px-3 text-fg";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-20 grid place-items-end bg-black/50 sm:place-items-center",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onClick: (e) => e.stopPropagation(),
			onSubmit: submit,
			className: "max-h-[92vh] w-full overflow-auto rounded-t-card border border-line bg-surface p-5 sm:max-w-md sm:rounded-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Log a trade"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid grid-cols-2 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Spot", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: `${field} mt-1`,
								value: spot,
								onChange: (e) => setSpot(e.target.value),
								children: SPOTS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: g }, g))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Partner", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${field} mt-1`,
								value: partner,
								onChange: (e) => setPartner(e.target.value),
								placeholder: "Username"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemPicker, {
							label: "You gave",
							picked: gaveItems,
							onChange: (items) => {
								setGaveItems(items);
								setGaveValue(String(items.reduce((s, i) => s + i.value * i.qty, 0) || ""));
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemPicker, {
							label: "You got",
							picked: gotItems,
							onChange: (items) => {
								setGotItems(items);
								setGotValue(String(items.reduce((s, i) => s + i.value * i.qty, 0) || ""));
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Gave value ($)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								inputMode: "decimal",
								className: `${field} mt-1`,
								value: gaveItems.length ? gaveItems.reduce((s, i) => s + i.value * i.qty, 0) : gaveValue,
								readOnly: gaveItems.length > 0,
								onChange: (e) => setGaveValue(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Got value ($)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								inputMode: "decimal",
								className: `${field} mt-1`,
								value: gotItems.length ? gotItems.reduce((s, i) => s + i.value * i.qty, 0) : gotValue,
								readOnly: gotItems.length > 0,
								onChange: (e) => setGotValue(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Cash you added", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								inputMode: "decimal",
								className: `${field} mt-1`,
								value: cashOut,
								onChange: (e) => setCashOut(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Cash you received", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								inputMode: "decimal",
								className: `${field} mt-1`,
								value: cashIn,
								onChange: (e) => setCashIn(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Trade fee", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								inputMode: "decimal",
								className: `${field} mt-1`,
								value: fee,
								onChange: (e) => setFee(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm text-muted",
							children: ["Date", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: `${field} mt-1`,
								value: closedOn,
								onChange: (e) => setClosedOn(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "col-span-2 text-sm text-muted",
							children: ["Note", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${field} mt-1`,
								value: notes,
								onChange: (e) => setNotes(e.target.value),
								placeholder: "Lowball, trusted"
							})]
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-down",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "h-11 flex-1 rounded-full border border-line text-sm text-fg",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-11 flex-1 rounded-full bg-brass text-sm font-semibold text-brass-ink",
						children: "Save"
					})]
				})
			]
		})
	});
}
function ItemPicker({ label, picked, onChange }) {
	const [catalog, setCatalog] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let live = true;
		loadCatalog().then((items) => {
			if (live) setCatalog(items);
		}).catch(() => {
			if (live) setFailed(true);
		});
		return () => {
			live = false;
		};
	}, []);
	const matches = (0, import_react.useMemo)(() => {
		if (!catalog) return [];
		const q = query.trim().toLowerCase();
		if (q.length < 1) return [];
		return catalog.filter((item) => item.name.toLowerCase().includes(q) && !picked.some((p) => p.slug === item.slug)).slice(0, 6);
	}, [
		catalog,
		query,
		picked
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "col-span-2 text-sm text-muted",
		children: [
			label,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "mt-1 h-11 w-full rounded-lg border border-line bg-bg px-3 text-fg",
				value: query,
				placeholder: failed ? "Values list unavailable" : catalog ? "Search items" : "Loading values…",
				onChange: (e) => setQuery(e.target.value)
			}),
			picked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: picked.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded-lg bg-raised px-3 py-2 text-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 truncate",
						children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [" · ", formatMoney(item.value)]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 w-11 rounded-full text-fg",
								onClick: () => onChange(picked.map((p) => p.slug === item.slug ? {
									...p,
									qty: Math.max(1, p.qty - 1)
								} : p)),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-6 text-center",
								children: item.qty
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 w-11 rounded-full text-fg",
								onClick: () => onChange(picked.map((p) => p.slug === item.slug ? {
									...p,
									qty: p.qty + 1
								} : p)),
								children: "+"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-muted",
								onClick: () => onChange(picked.filter((p) => p.slug !== item.slug)),
								children: "Remove"
							})
						]
					})]
				}, item.slug))
			}),
			matches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-1 overflow-hidden rounded-lg border border-line",
				children: matches.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-fg hover:bg-raised",
					onClick: () => {
						onChange([...picked, {
							...item,
							qty: 1
						}]);
						setQuery("");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: item.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 text-muted",
						children: formatMoney(item.value)
					})]
				}) }, item.slug))
			})
		]
	});
}
function Inventory({ items, cash, onCash, onAdd, onQty }) {
	const worth = items.reduce((sum, item) => sum + item.value * item.qty, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 rounded-card border border-line bg-surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Inventory"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Type what you own. A logged trade takes those items out and puts the new ones in."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-2xl text-fg",
					children: formatMoney(worth + cash)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 flex items-center gap-2 text-sm text-muted",
				children: ["Cash on hand", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					value: cash,
					onChange: (e) => onCash(Number(e.target.value) || 0),
					className: "h-11 w-36 rounded-lg border border-line bg-bg px-3 text-fg"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddRow, { onAdd }),
			items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Nothing listed yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-1",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-2 rounded-lg bg-raised px-3 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1 truncate text-fg",
							children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [" · ", formatMoney(item.value * item.qty)]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 w-11 text-fg",
							onClick: () => onQty(item.slug, item.qty - 1),
							children: "−"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-8 text-center text-fg",
							children: item.qty
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-11 w-11 text-fg",
							onClick: () => onQty(item.slug, item.qty + 1),
							children: "+"
						})
					]
				}, item.slug))
			})
		]
	});
}
function AddRow({ onAdd }) {
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [qty, setQty] = (0, import_react.useState)("1");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemPicker, {
			label: "Add an item",
			picked,
			onChange: setPicked
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				inputMode: "numeric",
				value: qty,
				onChange: (e) => setQty(e.target.value),
				className: "h-11 w-20 rounded-lg border border-line bg-bg px-3 text-fg",
				"aria-label": "Quantity"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "h-11 rounded-full bg-brass px-5 text-sm font-semibold text-brass-ink",
				onClick: () => {
					const n = Math.max(1, Math.round(Number(qty) || 1));
					for (const item of picked) onAdd({
						slug: item.slug,
						name: item.name,
						value: item.value,
						qty: n * item.qty
					});
					setPicked([]);
					setQty("1");
				},
				children: "Add to inventory"
			})]
		})]
	});
}
//#endregion
export { Home as component };
