import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyStacks, demoTrades, type Goals, type Stack, type Trade } from "@/lib/trading";

type State = {
  trades: Trade[];
  goals: Goals;
  seeded: boolean;
  inventory: Stack[];
  cash: number;
  addTrade: (t: Omit<Trade, "id">) => void;
  removeTrade: (id: string) => void;
  setTarget: (n: number) => void;
  setCash: (n: number) => void;
  addStack: (item: Stack) => void;
  setStackQty: (slug: string, qty: number) => void;
  loadDemo: () => void;
  clearAll: () => void;
};

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export const useLedger = create<State>()(
  persist(
    (set) => ({
      trades: demoTrades(),
      goals: { monthlyTarget: 100000 },
      seeded: true,
      inventory: [],
      cash: 0,
      addTrade: (t) =>
        set((s) => {
          let inventory = applyStacks(s.inventory ?? [], t.gaveStacks ?? [], -1);
          inventory = applyStacks(inventory, t.gotStacks ?? [], 1);
          return {
            trades: [{ ...t, id: uid() }, ...s.trades],
            inventory,
            cash: (s.cash || 0) - (t.cashOut || 0) + (t.cashIn || 0) - (t.fee || 0),
            seeded: false,
          };
        }),
      removeTrade: (id) =>
        set((s) => {
          const trade = s.trades.find((t) => t.id === id);
          if (!trade) return s;
          let inventory = applyStacks(s.inventory ?? [], trade.gotStacks ?? [], -1);
          inventory = applyStacks(inventory, trade.gaveStacks ?? [], 1);
          return {
            trades: s.trades.filter((t) => t.id !== id),
            inventory,
            cash: (s.cash || 0) + (trade.cashOut || 0) - (trade.cashIn || 0) + (trade.fee || 0),
            seeded: false,
          };
        }),
      setTarget: (n) => set((s) => ({ goals: { ...s.goals, monthlyTarget: n } })),
      setCash: (n) => set({ cash: n }),
      addStack: (item) => set((s) => ({ inventory: applyStacks(s.inventory ?? [], [item], 1) })),
      setStackQty: (slug, qty) =>
        set((s) => ({
          inventory:
            qty <= 0
              ? s.inventory.filter((item) => item.slug !== slug)
              : s.inventory.map((item) => (item.slug === slug ? { ...item, qty } : item)),
        })),
      loadDemo: () => set({ trades: demoTrades(), seeded: true }),
      clearAll: () => set({ trades: [], seeded: false }),
    }),
    { name: "ledger-tww-v1" },
  ),
);
