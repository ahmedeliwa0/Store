/* The page's own state: the shop, the sales, the days, the expenses, and the
   tab and filters the screens are showing.

   The values live here. The page still reads and writes them by their old names,
   because the build defines each name on the page as a getter and setter onto
   this object, so no screen had to change. Behaviour is unchanged. */

export interface PageState {
  db: any;
  items: any;
  stk: any;
  sales: any;
  days: any;
  expenses: any;
  salesLoaded: any;
  tab: any;
  q: any;
  cat: any;
  gF: any;
  lF: any;
  lOpen: any;
  cfg: any;
  range: any;
  ready: any;
  editSales: any;
  sq2: any;
  stab: any;
  wday: any;
  sview: any;
  lowF: any;
  lastBk: any;
  payF: any;
  thmMem: any;
  tabAnim: any;
  stkDraft: any;
  stkQ: any;
}

export function createState(): PageState {
  return {
    db: null,
    items: [],
    stk: [],
    sales: [],
    days: [],
    expenses: [],
    salesLoaded: false,
    tab: 'inv',
    q: '',
    cat: '',
    gF: '',
    lF: '',
    lOpen: false,
    cfg: { locs: [], grps: [], hg: [], hl: [], gn: {}, sz: [] },
    range: 'today',
    ready: false,
    editSales: false,
    sq2: '',
    stab: 's',
    wday: -1,
    sview: 'n',
    lowF: false,
    lastBk: null,
    payF: 'all',
    thmMem: null,
    tabAnim: false,
    stkDraft: null,
    stkQ: Promise.resolve(),
  };
}

export const STATE_KEYS = [
  'db',
  'items',
  'stk',
  'sales',
  'days',
  'expenses',
  'salesLoaded',
  'tab',
  'q',
  'cat',
  'gF',
  'lF',
  'lOpen',
  'cfg',
  'range',
  'ready',
  'editSales',
  'sq2',
  'stab',
  'wday',
  'sview',
  'lowF',
  'lastBk',
  'payF',
  'thmMem',
  'tabAnim',
  'stkDraft',
  'stkQ',
];
