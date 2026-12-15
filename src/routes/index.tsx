import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus, Trash2 } from "lucide-react";
import { loadCatalog, type CatalogItem } from "@/lib/catalog";
import { useLedger } from "@/lib/store";
import {
  computeStats,
  currentMonthKey,
  equityCurve,
  formatMoney,
  formatSigned,
  monthKey,
  monthLabel,
  tradePnl,
  type Stack,
  type Trade,
  SPOTS,
} from "@/lib/trading";

export const Route = createFileRoute("/")({ component: Home });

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

  const [open, setOpen] = useState(false);
  const month = currentMonthKey();

  const monthTrades = useMemo(
    () => trades.filter((t) => monthKey(t.closedOn) === month),
    [trades, month],
  );
  const stats = useMemo(() => computeStats(trades), [trades]);
  const monthStats = useMemo(() => computeStats(monthTrades), [monthTrades]);
  const curve = useMemo(() => equityCurve(trades), [trades]);
  const progress = goals.monthlyTarget > 0 ? monthStats.net / goals.monthlyTarget : 0;
  const progressClamped = Math.max(0, Math.min(1, progress));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-brass uppercase">The Wild West</p>
          <h1 className="font-display text-4xl leading-none text-fg sm:text-5xl">Trade ledger</h1>
          <p className="mt-2 max-w-md text-sm text-muted">
            Log Black Market, Silvertown, and Howling Peak deals. Item values come from the community list. Profit is what you got, minus what you gave, the cash you added, and the trade fee.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brass px-5 text-sm font-semibold text-brass-ink"
        >
          <Plus size={16} strokeWidth={2.4} />
          Log trade
        </button>
      </header>

      {seeded && (
        <p className="mt-4 text-sm text-muted">
          Sample book loaded so the curve isn’t empty.{" "}
          <button type="button" className="text-brass underline underline-offset-2" onClick={clearAll}>
            Clear it
          </button>{" "}
          and start with your own.
        </p>
      )}

      <section className="mt-8 rounded-card border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-xs tracking-wide text-muted uppercase">{monthLabel(month)}</p>
            <p className="font-display text-3xl text-fg">{formatSigned(monthStats.net)}</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted">
            Target ($)
            <input
              type="number"
              min={0}
              value={goals.monthlyTarget}
              onChange={(e) => setTarget(Math.max(0, Number(e.target.value) || 0))}
              className="h-11 w-28 rounded-lg border border-line bg-raised px-3 text-fg"
            />
          </label>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-raised">
          <div
            className="h-full rounded-full bg-brass"
            style={{ width: `${progressClamped * 100}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          {progress >= 1
            ? "Target hit."
            : `${formatMoney(Math.max(0, goals.monthlyTarget - monthStats.net))} still to go · ${monthTrades.length} trades this month`}
        </p>
      </section>

      <Inventory
        items={inventory}
        cash={cash}
        onCash={setCash}
        onAdd={addStack}
        onQty={setStackQty}
      />

      <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="All-time net" value={formatSigned(stats.net)} tone={stats.net >= 0 ? "up" : "down"} />
        <Stat label="Win rate" value={`${Math.round(stats.winRate * 100)}%`} hint={`${stats.wins}W · ${stats.losses}L`} />
        <Stat
          label="Profit factor"
          value={Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : "—"}
        />
        <Stat label="Expectancy" value={formatSigned(stats.expectancy)} hint={`Best streak ${stats.bestStreak}`} />
      </section>

      <section className="mt-4 rounded-card border border-line bg-surface p-4">
        <h2 className="px-1 text-sm font-medium text-muted">Cash equity</h2>
        <div className="mt-2 h-56 w-full">
          {curve.length === 0 ? (
            <p className="px-1 py-10 text-sm text-muted">No closed trades yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curve} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="eq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c9a15b" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#c9a15b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#2c3530" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "#8d948c", fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis tick={{ fill: "#8d948c", fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
                <Tooltip
                  contentStyle={{ background: "#171c22", border: "1px solid #2c3530", borderRadius: 12, color: "#ece8e1" }}
                  formatter={(v) => [formatSigned(Number(v)), "Equity"]}
                />
                <Area type="monotone" dataKey="equity" stroke="#c9a15b" fill="url(#eq)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl">Trades</h2>
          {trades.length > 0 && (
            <button type="button" className="text-sm text-muted" onClick={loadDemo}>
              Restore sample
            </button>
          )}
        </div>
        {trades.length === 0 ? (
          <div className="rounded-card border border-dashed border-line p-8 text-center">
            <p className="text-fg">The book is empty.</p>
            <button type="button" className="mt-3 text-sm text-brass" onClick={loadDemo}>
              Load a sample book
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {[...trades]
              .sort((a, b) => b.closedOn.localeCompare(a.closedOn) || b.id.localeCompare(a.id))
              .map((t) => (
                <TradeRow key={t.id} trade={t} onRemove={() => removeTrade(t.id)} />
              ))}
          </ul>
        )}
      </section>

      {open && (
        <TradeForm
          onClose={() => setOpen(false)}
          onSave={(t) => {
            addTrade(t);
            setOpen(false);
          }}
        />
      )}
    </main>
  );
}

function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "up" | "down";
}) {
  const color = tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-fg";
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 font-display text-2xl ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function TradeRow({ trade, onRemove }: { trade: Trade; onRemove: () => void }) {
  const pnl = tradePnl(trade);
  return (
    <li className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium text-fg">{trade.gave}</span>
          <span className="text-xs text-muted">→</span>
          <span className="font-medium text-fg">{trade.got}</span>
        </div>
        <p className="truncate text-sm text-muted">
          {trade.spot}
          {trade.partner ? ` · ${trade.partner}` : ""} · {trade.closedOn}
          {trade.fee ? ` · fee ${formatMoney(trade.fee)}` : ""}
          {trade.notes ? ` · ${trade.notes}` : ""}
        </p>
      </div>
      <p className={`font-medium tabular-nums ${pnl >= 0 ? "text-up" : "text-down"}`}>{formatSigned(pnl)}</p>
      <button
        type="button"
        aria-label={`Remove ${trade.gave}`}
        onClick={onRemove}
        className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
      >
        <Trash2 size={16} />
      </button>
    </li>
  );
}

function TradeForm({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (t: Omit<Trade, "id">) => void;
}) {
  const [spot, setSpot] = useState<string>(SPOTS[0]);
  const [partner, setPartner] = useState("");
  const [gaveItems, setGaveItems] = useState<Picked[]>([]);
  const [gotItems, setGotItems] = useState<Picked[]>([]);
  const [gaveValue, setGaveValue] = useState("");
  const [gotValue, setGotValue] = useState("");
  const [cashOut, setCashOut] = useState("0");
  const [cashIn, setCashIn] = useState("0");
  const [fee, setFee] = useState("0");
  const [closedOn, setClosedOn] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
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
      gave: gaveItems.map((i) => (i.qty > 1 ? `${i.qty}× ${i.name}` : i.name)).join(", ") || "Cash",
      got: gotItems.map((i) => (i.qty > 1 ? `${i.qty}× ${i.name}` : i.name)).join(", ") || "Cash",
      gaveValue: gaveN,
      gotValue: gotN,
      gaveStacks: gaveItems.map((i) => ({ slug: i.slug, name: i.name, value: i.value, qty: i.qty })),
      gotStacks: gotItems.map((i) => ({ slug: i.slug, name: i.name, value: i.value, qty: i.qty })),
      cashOut: outN,
      cashIn: inN,
      fee: feeN,
      closedOn,
      notes: notes.trim(),
    });
  }

  const field = "h-11 w-full rounded-lg border border-line bg-bg px-3 text-fg";

  return (
    <div className="fixed inset-0 z-20 grid place-items-end bg-black/50 sm:place-items-center" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="max-h-[92vh] w-full overflow-auto rounded-t-card border border-line bg-surface p-5 sm:max-w-md sm:rounded-card"
      >
        <h2 className="font-display text-2xl">Log a trade</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm text-muted">
            Spot
            <select className={`${field} mt-1`} value={spot} onChange={(e) => setSpot(e.target.value)}>
              {SPOTS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="text-sm text-muted">
            Partner
            <input className={`${field} mt-1`} value={partner} onChange={(e) => setPartner(e.target.value)} placeholder="Username" />
          </label>
          <ItemPicker
            label="You gave"
            picked={gaveItems}
            onChange={(items) => {
              setGaveItems(items);
              setGaveValue(String(items.reduce((s, i) => s + i.value * i.qty, 0) || ""));
            }}
          />
          <ItemPicker
            label="You got"
            picked={gotItems}
            onChange={(items) => {
              setGotItems(items);
              setGotValue(String(items.reduce((s, i) => s + i.value * i.qty, 0) || ""));
            }}
          />
          <label className="text-sm text-muted">
            Gave value ($)
            <input inputMode="decimal" className={`${field} mt-1`} value={gaveItems.length ? gaveItems.reduce((s, i) => s + i.value * i.qty, 0) : gaveValue} readOnly={gaveItems.length > 0} onChange={(e) => setGaveValue(e.target.value)} />
          </label>
          <label className="text-sm text-muted">
            Got value ($)
            <input inputMode="decimal" className={`${field} mt-1`} value={gotItems.length ? gotItems.reduce((s, i) => s + i.value * i.qty, 0) : gotValue} readOnly={gotItems.length > 0} onChange={(e) => setGotValue(e.target.value)} />
          </label>
          <label className="text-sm text-muted">
            Cash you added
            <input inputMode="decimal" className={`${field} mt-1`} value={cashOut} onChange={(e) => setCashOut(e.target.value)} />
          </label>
          <label className="text-sm text-muted">
            Cash you received
            <input inputMode="decimal" className={`${field} mt-1`} value={cashIn} onChange={(e) => setCashIn(e.target.value)} />
          </label>
          <label className="text-sm text-muted">
            Trade fee
            <input inputMode="decimal" className={`${field} mt-1`} value={fee} onChange={(e) => setFee(e.target.value)} />
          </label>
          <label className="text-sm text-muted">
            Date
            <input type="date" className={`${field} mt-1`} value={closedOn} onChange={(e) => setClosedOn(e.target.value)} />
          </label>
          <label className="col-span-2 text-sm text-muted">
            Note
            <input className={`${field} mt-1`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Lowball, trusted" />
          </label>
        </div>
        {error && <p className="mt-3 text-sm text-down">{error}</p>}
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} className="h-11 flex-1 rounded-full border border-line text-sm text-fg">
            Cancel
          </button>
          <button type="submit" className="h-11 flex-1 rounded-full bg-brass text-sm font-semibold text-brass-ink">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}

type Picked = CatalogItem & { qty: number };

function ItemPicker({
  label,
  picked,
  onChange,
}: {
  label: string;
  picked: Picked[];
  onChange: (items: Picked[]) => void;
}) {
  const [catalog, setCatalog] = useState<CatalogItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let live = true;
    loadCatalog()
      .then((items) => {
        if (live) setCatalog(items);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, []);

  const matches = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    if (q.length < 1) return [];
    return catalog
      .filter((item) => item.name.toLowerCase().includes(q) && !picked.some((p) => p.slug === item.slug))
      .slice(0, 6);
  }, [catalog, query, picked]);

  return (
    <div className="col-span-2 text-sm text-muted">
      {label}
      <input
        className="mt-1 h-11 w-full rounded-lg border border-line bg-bg px-3 text-fg"
        value={query}
        placeholder={failed ? "Values list unavailable" : catalog ? "Search items" : "Loading values…"}
        onChange={(e) => setQuery(e.target.value)}
      />
      {picked.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1">
          {picked.map((item) => (
            <li key={item.slug} className="flex items-center justify-between gap-2 rounded-lg bg-raised px-3 py-2 text-fg">
              <span className="min-w-0 truncate">
                {item.name}
                <span className="text-muted"> · {formatMoney(item.value)}</span>
              </span>
              <span className="flex items-center gap-2">
                <button type="button" className="h-11 w-11 rounded-full text-fg" onClick={() => onChange(picked.map((p) => p.slug === item.slug ? { ...p, qty: Math.max(1, p.qty - 1) } : p))}>−</button>
                <span className="w-6 text-center">{item.qty}</span>
                <button type="button" className="h-11 w-11 rounded-full text-fg" onClick={() => onChange(picked.map((p) => p.slug === item.slug ? { ...p, qty: p.qty + 1 } : p))}>+</button>
                <button type="button" className="text-muted" onClick={() => onChange(picked.filter((p) => p.slug !== item.slug))}>
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {matches.length > 0 && (
        <ul className="mt-1 overflow-hidden rounded-lg border border-line">
          {matches.map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-fg hover:bg-raised"
                onClick={() => {
                  onChange([...picked, { ...item, qty: 1 }]);
                  setQuery("");
                }}
              >
                <span className="truncate">{item.name}</span>
                <span className="shrink-0 text-muted">{formatMoney(item.value)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Inventory({
  items,
  cash,
  onCash,
  onAdd,
  onQty,
}: {
  items: Stack[];
  cash: number;
  onCash: (n: number) => void;
  onAdd: (item: Stack) => void;
  onQty: (slug: string, qty: number) => void;
}) {
  const worth = items.reduce((sum, item) => sum + item.value * item.qty, 0);
  const [ad, setAd] = useState("");
  const [copied, setCopied] = useState(false);

  function writeAd() {
    const lines = [...items]
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
      .map((item) => (item.qty > 1 ? `${item.qty}x ${item.name}` : item.name));
    const text = [
      "Trading — The Wild West",
      "",
      "Have:",
      ...(lines.length ? lines : ["(no items listed)"]),
      "",
      cash ? "Also have cash." : "",
      "Send an offer.",
    ]
      .filter((line) => line !== "")
      .join("\n");
    setAd(text);
    setCopied(false);
    void navigator.clipboard?.writeText(text).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  }

  return (
    <section className="mt-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Inventory</h2>
          <p className="mt-1 text-sm text-muted">
            Type what you own. A logged trade takes those items out and puts the new ones in.
          </p>
        </div>
        <p className="font-display text-2xl text-fg">{formatMoney(worth + cash)}</p>
      </div>
      <button type="button" onClick={writeAd} className="mt-4 h-11 rounded-full bg-brass px-5 text-sm font-semibold text-brass-ink">
        {copied ? "Copied trading post" : "Write trading post"}
      </button>
      {ad && (
        <textarea
          readOnly
          value={ad}
          rows={Math.min(16, ad.split("\n").length + 1)}
          className="mt-3 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-fg"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      <label className="mt-4 flex items-center gap-2 text-sm text-muted">
        Cash on hand
        <input
          type="number"
          value={cash}
          onChange={(e) => onCash(Number(e.target.value) || 0)}
          className="h-11 w-36 rounded-lg border border-line bg-bg px-3 text-fg"
        />
      </label>
      <AddRow onAdd={onAdd} />
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nothing listed yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.slug} className="flex items-center gap-2 rounded-lg bg-raised px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-fg">
                {item.name}
                <span className="text-muted"> · {formatMoney(item.value * item.qty)}</span>
              </span>
              <button type="button" className="h-11 w-11 text-fg" onClick={() => onQty(item.slug, item.qty - 1)}>−</button>
              <span className="w-8 text-center text-fg">{item.qty}</span>
              <button type="button" className="h-11 w-11 text-fg" onClick={() => onQty(item.slug, item.qty + 1)}>+</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AddRow({ onAdd }: { onAdd: (item: Stack) => void }) {
  const [picked, setPicked] = useState<Picked[]>([]);
  const [qty, setQty] = useState("1");
  return (
    <div className="mt-3">
      <ItemPicker label="Add an item" picked={picked} onChange={setPicked} />
      <div className="mt-2 flex gap-2">
        <input
          inputMode="numeric"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="h-11 w-20 rounded-lg border border-line bg-bg px-3 text-fg"
          aria-label="Quantity"
        />
        <button
          type="button"
          className="h-11 rounded-full bg-brass px-5 text-sm font-semibold text-brass-ink"
          onClick={() => {
            const n = Math.max(1, Math.round(Number(qty) || 1));
            for (const item of picked) onAdd({ slug: item.slug, name: item.name, value: item.value, qty: n * item.qty });
            setPicked([]);
            setQty("1");
          }}
        >
          Add to inventory
        </button>
      </div>
    </div>
  );
}
