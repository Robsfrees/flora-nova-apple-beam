export const SPOTS = ["Black Market", "Silvertown", "Howling Peak"] as const;

export type Stack = {
  slug: string;
  name: string;
  value: number;
  qty: number;
};

export type Trade = {
  id: string;
  spot: string;
  partner: string;
  gave: string;
  got: string;
  gaveValue: number;
  gotValue: number;
  cashOut: number;
  cashIn: number;
  fee: number;
  closedOn: string;
  notes: string;
  gaveStacks?: Stack[];
  gotStacks?: Stack[];
};

export type Goals = {
  monthlyTarget: number;
};

export function applyStacks(inventory: Stack[], delta: Stack[], sign: 1 | -1): Stack[] {
  const map = new Map(inventory.map((s) => [s.slug, { ...s }]));
  for (const item of delta) {
    const qty = Math.max(0, Math.round(item.qty || 0));
    if (!qty) continue;
    const current = map.get(item.slug) ?? { slug: item.slug, name: item.name, value: item.value, qty: 0 };
    current.qty += sign * qty;
    current.name = item.name;
    current.value = item.value;
    if (current.qty <= 0) map.delete(item.slug);
    else map.set(item.slug, current);
  }
  return [...map.values()].sort((a, b) => b.value * b.qty - a.value * a.qty || a.name.localeCompare(b.name));
}
export function tradePnl(t: Trade): number {
  const got = (Number(t.gotValue) || 0) + (Number(t.cashIn) || 0);
  const gave = (Number(t.gaveValue) || 0) + (Number(t.cashOut) || 0) + (Number(t.fee) || 0);
  return got - gave;
}

export function formatMoney(n: number): string {
  const abs = Math.abs(Math.round(n));
  return `${n < 0 ? "−" : ""}$${abs.toLocaleString()}`;
}

export function formatSigned(n: number): string {
  if (n > 0) return `+${formatMoney(n)}`;
  if (n < 0) return `−${formatMoney(Math.abs(n))}`;
  return formatMoney(0);
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function currentMonthKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export type Stats = {
  net: number;
  wins: number;
  losses: number;
  scratches: number;
  winRate: number;
  profitFactor: number;
  avgWin: number;
  avgLoss: number;
  expectancy: number;
  bestStreak: number;
  worstStreak: number;
};

export function computeStats(trades: Trade[]): Stats {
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
    if (p > 0.5) {
      wins += 1;
      grossWin += p;
      streak = streak > 0 ? streak + 1 : 1;
    } else if (p < -0.5) {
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
    worstStreak,
  };
}

export type EquityPoint = { date: string; equity: number };

export function equityCurve(trades: Trade[]): EquityPoint[] {
  const ordered = [...trades].sort((a, b) => a.closedOn.localeCompare(b.closedOn) || a.id.localeCompare(b.id));
  let equity = 0;
  const points: EquityPoint[] = [];
  for (const t of ordered) {
    equity += tradePnl(t);
    const last = points[points.length - 1];
    if (last && last.date === t.closedOn) last.equity = Math.round(equity);
    else points.push({ date: t.closedOn, equity: Math.round(equity) });
  }
  return points;
}

export function demoTrades(now = new Date()): Trade[] {
  const rows: Array<Omit<Trade, "id" | "closedOn">> = [
    { spot: "Black Market", partner: "DustyBill", gave: "Guycot Carbine", got: "Lancaster + cash", gaveValue: 85000, gotValue: 70000, cashOut: 0, cashIn: 25000, fee: 2500, notes: "" },
    { spot: "Howling Peak", partner: "SilverMae", gave: "Paterson Navy", got: "Prototype Pistol", gaveValue: 40000, gotValue: 52000, cashOut: 5000, cashIn: 0, fee: 1800, notes: "" },
    { spot: "Silvertown", partner: "Rio", gave: "Cash stack", got: "Event revolver", gaveValue: 0, gotValue: 30000, cashOut: 22000, cashIn: 0, fee: 900, notes: "" },
    { spot: "Black Market", partner: "JimmyNo", gave: "Auction rifle", got: "Two pistols", gaveValue: 120000, gotValue: 98000, cashOut: 0, cashIn: 10000, fee: 4000, notes: "Overpaid" },
    { spot: "Howling Peak", partner: "Cinder", gave: "Event knife", got: "Guycot Pistol", gaveValue: 15000, gotValue: 28000, cashOut: 0, cashIn: 0, fee: 700, notes: "" },
  ];
  const out: Trade[] = [];
  const day = new Date(now);
  day.setDate(day.getDate() - 36);
  let i = 0;
  while (out.length < 22 && day <= now) {
    if (day.getDay() !== 0) {
      const base = rows[i % rows.length]!;
      const drift = ((i * 13) % 7) - 3;
      out.push({
        ...base,
        id: `demo-${i}`,
        gaveValue: Math.max(0, base.gaveValue + drift * 1500),
        gotValue: Math.max(0, base.gotValue + ((i % 3) - 1) * 2000),
        closedOn: day.toISOString().slice(0, 10),
      });
      i += 1;
    }
    day.setDate(day.getDate() + 1);
  }
  return out;
}
