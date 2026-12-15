import { createServerFn } from "@tanstack/react-start";

export type CatalogItem = {
  slug: string;
  name: string;
  kind: string;
  value: number;
};

let cache: { at: number; items: CatalogItem[] } | null = null;

export const loadCatalog = createServerFn({ method: "GET" }).handler(async (): Promise<CatalogItem[]> => {
  if (cache && Date.now() - cache.at < 30 * 60 * 1000) return cache.items;
  const res = await fetch("https://twwauction.com/api/prices", {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error("Could not load item values");
  const raw = (await res.json()) as Array<{
    slug?: string;
    name?: string;
    kind?: string;
    value?: number;
    trade?: { value?: number };
  }>;
  const items = raw
    .filter((row) => row.name && typeof row.value === "number")
    .map((row) => {
      const trade = row.trade?.value;
      const shown = typeof trade === "number" ? trade : row.value!;
      return {
        slug: row.slug || row.name!,
        name: row.name!,
        kind: row.kind || "Item",
        value: Math.round(shown),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  cache = { at: Date.now(), items };
  return items;
});
