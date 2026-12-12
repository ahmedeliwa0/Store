/* The money math: what a piece costs, what the order adds up to, how a total
   is split across pieces, and how the cash/wallet split of a sale is read back.
   These are the functions the shop's numbers depend on, so they live in one
   place with their behaviour unchanged — the same code, line for line, that
   used to sit in the middle of the page script.

   Nothing here touches the screen or the database: they take an item, a line or
   a list of sales and return a number. */

/** One size/colour row of an item. */
export interface Variant {
  s?: string;
  t?: string;
  q?: number;
  /** per-colour counts, and the price of that colour when it differs */
  cq?: { c: string; q: number; pr?: number | '' }[];
  [k: string]: any;
}

/** A piece in the shop. */
export interface Item {
  price?: number | string;
  sizes?: Variant[];
  [k: string]: any;
}

/** A line of an order: which size index, which colour, how many, and the price
    the shop typed for it (empty string = use the piece's own price). */
export interface Line {
  i: number;
  c: string;
  n: number;
  p: string | number;
  [k: string]: any;
}

/** The price of one size/colour row: its own price when it has one, else the
    piece's price. */
export const spOf = (it: Item, x: Variant | undefined): number =>
  x && x.pr != null && x.pr !== '' && +x.pr >= 0 ? +x.pr : +(it.price as number);

/** The cost of a piece, only when the shop actually recorded one. */
export const cstO = (e: any): { cost?: number } =>
  e.cost !== '' && e.cost != null && !isNaN(+e.cost) && +e.cost >= 0 ? { cost: +e.cost } : {};

/** The price of one order line: the colour's price, else the size's, else the piece's. */
export const lpOf = (it: Item, l: Line): number => {
  const x = (it.sizes || [])[l.i];
  const ce = x && x.cq && x.cq.find(e => e.c === l.c);
  return ce && ce.pr != null && ce.pr !== '' && +ce.pr >= 0 ? +ce.pr : spOf(it, x);
};

/** The stored price of one colour of one size ('' when it has none). */
export const cqPrGet = (x: Variant, c: string): number | '' => {
  const e = (x.cq || []).find(e => e.c === c);
  return e && e.pr != null ? e.pr : '';
};

export const r2 = (n: number): number => Math.round(n * 100) / 100;

/** The discount a line carries, as a percentage and as an amount. */
export const dv = (it: Item, l: Line): { pct: number | ''; amt: number | '' } => {
  const o = lpOf(it, l);
  const p = l.p === '' ? null : +(l.p as number);
  if (p == null || !(o > 0) || p > o || isNaN(p)) return { pct: '', amt: '' };
  return { pct: r2(((o - p) / o) * 100), amt: r2(o - p) };
};

/** Spreads the order's total over its pieces in whole piastres: the pieces with
    a typed price keep it, the rest share what is left in proportion to their
    own prices, and the rounding remainder goes to the largest fractions. */
export function alloc(c: any): { l: Line; it: Item; cents?: number }[] {
  const out: any[] = [], freeP: any[] = [], Tc = Math.round(c.T * 100);
  c.L.forEach((o: any) => {
    for (let k = 0; k < o.l.n; k++) {
      const e: any = { l: o.l, it: o.it };
      if (c.isF(o.l)) e.cents = Math.round(+o.l.p * 100);
      else freeP.push(e);
      out.push(e);
    }
  });
  const Rc = Tc - out.filter(e => e.cents != null).reduce((a, e) => a + e.cents, 0);
  const W = freeP.reduce((a, e) => a + lpOf(e.it, e.l), 0);
  if (freeP.length) {
    if (W > 0) {
      const ideal = freeP.map(e => (Rc * lpOf(e.it, e.l)) / W);
      const fl = ideal.map(Math.floor);
      let rem = Rc - fl.reduce((a, b) => a + b, 0);
      const ord2 = ideal.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
      for (let k = 0; k < rem; k++) fl[ord2[k % ord2.length][1]]++;
      freeP.forEach((e, i) => (e.cents = fl[i]));
    } else {
      const base = Math.floor(Rc / freeP.length), rem = Rc - base * freeP.length;
      freeP.forEach((e, i) => (e.cents = base + (i < rem ? 1 : 0)));
    }
  }
  return out;
}

/** How much of one sale line was paid from the wallet. */
export const walOf = (x: any, a: number): number =>
  x.pay === 'wallet' ? a : x.pay === 'split' && +x.price > 0 ? Math.round(a * (+x.wal || 0) / x.price * 100) / 100 : 0;

/** Cash and wallet totals for a set of sales, after the returns. */
export const payTot = (S: any[], RT: any[]): { wallet: number; cash: number } => {
  const rf = (x: any) => +x.refund || 0;
  const w = S.reduce((t, x) => t + walOf(x, x.price), 0) - RT.reduce((t, x) => t + walOf(x, rf(x)), 0);
  const all = S.reduce((t, x) => t + x.price, 0) - RT.reduce((t, x) => t + rf(x), 0);
  return { wallet: Math.round(w * 100) / 100, cash: Math.round((all - w) * 100) / 100 };
};

/** Splits an amount over n units in whole piastres, so the parts add up exactly. */
export const splitC = (total: number, n: number): number[] => {
  const c = Math.round(total * 100), b = Math.floor(c / n), r = c - b * n;
  return Array.from({ length: n }, (_, i) => (b + (i < r ? 1 : 0)) / 100);
};
