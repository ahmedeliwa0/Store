// Builds app.js from the TypeScript parts in src/parts.
//
// Step 1 of the migration: the parts are plain scripts, not modules, and they
// share one top-level scope — exactly like the two inline <script> blocks they
// were cut from. So the build is a plain concatenation in file-name order: the
// output is the same code the page used to carry inline, nothing is rewritten,
// reordered, minified or wrapped. (A wrapper would hide the page-scope names
// that native.js and the scan card reach for, and that would change behaviour.)
//
// Later steps move areas into real modules under src/data and src/screens; from
// then on this file bundles them with esbuild and the parts shrink to the glue
// that has not moved yet.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const dir = new URL('./parts/', import.meta.url);
const parts = readdirSync(dir)
  .filter(f => f.endsWith('.ts'))
  .sort();
if (!parts.length) throw new Error('no parts in src/parts');

let body = '';
for (const [i, f] of parts.entries()) {
  const text = readFileSync(new URL(f, dir), 'utf8');
  // A part that does not end with a newline would be glued to the next one's
  // first line. Fail loudly instead of producing code that still parses.
  if (i < parts.length - 1 && !text.endsWith('\n')) {
    throw new Error(`${f} does not end with a newline; the concatenation would join two lines`);
  }
  body += text;
}

/* The data layer is a real ES module. The rest of the page is still one shared
   scope, so the entry creates the engine and drops it in that scope before the
   parts run — same as any other name the parts read. */
const head = `import { createLocalFirst } from './data/lf';
import { spOf, cstO, lpOf, cqPrGet, r2, dv, alloc, walOf, payTot, splitC } from './data/money';
import { esc, N, tot, uid, norm, csvEsc, csvDate, csvDay } from './data/text';
import { downloadCSV as saveCsv } from './data/download';
import { startLoginWatch } from './screens/login';
import { registerServiceWorker } from './screens/service-worker';
import { createTools } from './screens/tools';
import { createSettings } from './screens/settings';
import { createBackup } from './screens/backup';
import { createSeed } from './screens/seed';
import { createReports } from './screens/reports';
import { createBarcode } from './screens/barcode';
import { createShape } from './screens/shape';
import { createSalesMath } from './data/sales-math';
import { createDays } from './screens/days';
import { createExpenses } from './screens/expenses';
import { createSaleDetail } from './screens/sale-detail';
import { createPeriod } from './screens/period';
import { createSales } from './screens/sales';
import { createSync } from './data/sync';
import { createFirebase } from './data/firebase';
import { ICONS } from './data/icons';
import { createTheme } from './data/theme';
import { createToast } from './data/toast';
import { createState, STATE_KEYS } from './data/state';
import { createCountUp } from './screens/count-up';
import { createTabs } from './screens/tabs';
import { createLists } from './data/lists';
import { $ as domQuery } from './data/dom';
import { hap as hapNow } from './data/haptics';
import { normCode as codesNormCode, createToStock } from './data/codes';
import * as APP_VERSION from './data/version';
import { payLbl, tlab, bothP, szS, hasAB, szT, szH, cpS, cqGet, cqAdd, avail, rowData, saveSz, coverH, photosOf, gal, colorsOf, lineGroups, lineLabel } from './data/variants';
import { createStockScreen, mbarReserve, resetStockMode, setStockMode, stockState } from './screens/stock';
import { createScanner } from './screens/scanner';
import { createCountScreen } from './screens/count';
import { createSheets } from './screens/sheets';
import { createSizesSheet } from './screens/sizes';
import { createRender } from './screens/render';
import { createFilters } from './screens/filters';
import { createCsv } from './screens/csv';
import { createShortages } from './screens/shortages';
import { createUsers } from './screens/users';
import { createAdvanced } from './screens/advanced';
import { createRules } from './screens/rules';
import { createOrder } from './screens/order';
import { createGallery } from './screens/gallery';
import { createReturns } from './screens/returns';
/* The sheets and the piece form. It owns the draft, so the page reads it with
   getEd() and writes it with setEd(); the rest of the page's names come in as
   thunks because most of them are declared after this point. */
var SHEETS = createSheets({
  $: (s) => $(s), esc: (s) => esc(s), N: (n) => N(n), ic: (n) => ic(n), hap: (n) => hap(n),
  toast: (m, u) => toast(m, u), uid: (p) => uid(p), norm: (s) => norm(s),
  db: () => db, items: () => items, stk: () => stk,
  cfg: () => cfg, setCfg: (v) => { cfg = v; },
  ROLE: () => ROLE, PROFIT_ON: () => PROFIT_ON, LOCS: () => LOCS, GRPS: () => GRPS,
  allLocs: () => allLocs(), allGrps: () => allGrps(), grpName: (k) => grpName(k),
  colorsOf: (it) => colorsOf(it), cqGet: (x, c) => cqGet(x, c), cqPrGet: (x, c) => cqPrGet(x, c),
  szH: (x) => szH(x), szPr: (it, x) => szPr(it, x), szList: () => szList(), saveSz: (x, sc) => saveSz(x, sc),
  openSizes: (b) => openSizes(b), rowData: (r) => rowData(r), anch: (y0, id) => anch(y0, id),
  ytop: (id) => ytop(id), lockS: (on) => lockS(on), navPush: (b, k) => navPush(b, k), navDrop: () => navDrop(),
  stepBack: () => stepBack(), consumeGuard: () => consumeGuard(),
  delDoc: (c, id) => delDoc(c, id), toStock: (it) => toStock(it), sellForm2: (id, i) => sellForm2(id, i),
  ensureCodes: (it) => ensureCodes(it), bcBlock: (it) => bcBlock(it), bcBind: (it) => bcBind(it),
  gal: (it) => gal(it), scanSheet: (cb, t) => scanSheet(cb, t),
  stkShow: (id) => stkShow(id), addRow: () => addRow(), renLRow: () => renLRow(), renRow: () => renRow(),
});
var sheet = SHEETS.sheet;
var close = SHEETS.close;
var closeNow = SHEETS.closeNow;
var show = SHEETS.show;
var edit = SHEETS.edit;
var drawEd = SHEETS.drawEd;
var photoNew = SHEETS.photoNew;
var ask = SHEETS.ask;
var initGal = SHEETS.initGal;
var getEd = SHEETS.getEd;
var setEd = SHEETS.setEd;
/* The size list and its screen. The list is part of the config, so it goes
   through the page; the sheet frame is the sheets module's. */
var SIZES = createSizesSheet({
  $: (s) => $(s), esc: (s) => esc(s), norm: (s) => norm(s), toast: (m, u) => toast(m, u),
  db: () => db, cfg: () => cfg, setCfg: (v) => { cfg = v; },
  sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(),
});
var szList = SIZES.szList;
var saveSzList = SIZES.saveSzList;
var openSizes = SIZES.openSizes;
/* The render frame: the tab dispatch and the small redraw helpers. The tab, the
   loading flag and the screens themselves stay on the page and come in as thunks. */
var RENDER = createRender({
  $: (s) => $(s), ready: () => ready, RELV: () => RELV, tab: () => tab, db: () => db,
  tabAnim: () => tabAnim, setTabAnim: (v) => { tabAnim = v; },
  movePill: () => movePill(), grid: () => grid(), salesList: () => salesList(),
  renderInv: () => renderInv(), renderSales: () => renderSales(), renderStock: () => renderStock(),
});
var rnc = RENDER.rnc;
var morphGrid = RENDER.morphGrid;
var setH = RENDER.setH;
var render = RENDER.render;
var ytop = RENDER.ytop;
var anch = RENDER.anch;
var lockS = RENDER.lockS;
/* The filter engine. It owns the chosen filters and the price buckets; the
   pieces, the flags and the screens stay on the page. */
var FILTERS = createFilters({
  $: (s) => $(s), items: () => items, LOW: () => LOW, tot: (it) => tot(it), szT: (x) => szT(x),
  colorsOf: (it) => colorsOf(it), grpName: (k) => grpName(k), N: (n) => N(n), esc: (s) => esc(s),
  setH: (el, h, after) => setH(el, h, after), renderInv: () => renderInv(),
  sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(),
  lowF: () => lowF, setLowF: (v) => { lowF = v; }, lOpen: () => lOpen,
});
var facetDefs = FILTERS.facetDefs;
var matchesF = FILTERS.matchesF;
var fm = FILTERS.fm;
var searchBlob = FILTERS.searchBlob;
var chipRow = FILTERS.chipRow;
var fBar = FILTERS.fBar;
var fRows = FILTERS.fRows;
var bindC = FILTERS.bindC;
var bindF = FILTERS.bindF;
var openFilters = FILTERS.openFilters;
var toggleF = FILTERS.toggleF;
var clearF = FILTERS.clearF;
var FQV = FILTERS.FQV;
var dropF = FILTERS.dropF;
var setFQ = FILTERS.setFQ;
/* The CSV export screen. It owns the chosen period; the rows come from the page. */
var CSV = createCsv({
  $: (s) => $(s), items: () => items, sales: () => sales, expenses: () => expenses,
  NUMS: () => NUMS, okey: (s) => okey(s), grpName: (k) => grpName(k), colorsOf: (it) => colorsOf(it),
  szT: (x) => szT(x), costOf: (s) => costOf(s), lowRows: () => lowRows(),
  downloadCSV: (n, r) => downloadCSV(n, r), sheet: (h, b, lg) => sheet(h, b, lg), toolsSheet: () => toolsSheet(),
});
var csvItems = CSV.csvItems;
var csvSales = CSV.csvSales;
var csvExpenses = CSV.csvExpenses;
var openCsv = CSV.openCsv;
/* The shortages screen and the banner that points at it. */
var SHORT = createShortages({
  $: (s) => $(s), items: () => items, cqGet: (x, c) => cqGet(x, c), szT: (x) => szT(x), norm: (s) => norm(s),
  photosOf: (x) => photosOf(x), esc: (s) => esc(s), sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(),
  copyTxt: (t) => copyTxt(t), downloadCSV: (n, r) => downloadCSV(n, r),
});
var lowRows = SHORT.lowRows;
var lowBanH = SHORT.lowBanH;
var lowBanBind = SHORT.lowBanBind;
var openReorder = SHORT.openReorder;
/* The users screen (admin only). */
var USERS = createUsers({
  $: (s) => $(s), toast: (m, u) => toast(m, u), esc: (s) => esc(s), copyTxt: (t) => copyTxt(t),
  sheet: (h, b, lg) => sheet(h, b, lg), openAdvanced: () => openAdvanced(),
});
var openUsers = USERS.openUsers;
var ROLELBL = USERS.ROLELBL;
/* The advanced settings screen (owner tools). */
var ADV = createAdvanced({
  $: (s) => $(s), ROLE: () => ROLE, sheet: (h, b, lg) => sheet(h, b, lg), toolsSheet: () => toolsSheet(),
  openUsers: () => openUsers(), openRules: () => openRules(), seedCreate: () => seedCreate(), seedClear: () => seedClear(),
});
var openAdvanced = ADV.openAdvanced;
/* The Firestore rules text and its screen. */
var RULES = createRules({ $: (s) => $(s), sheet: (h, b, lg) => sheet(h, b, lg), copyTxt: (t) => copyTxt(t) });
var openRules = RULES.openRules;
var RULES_TXT = RULES.RULES_TXT;
/* The order draft. It owns the draft; the page reads it with getOrd and friends. */
var ORDER = createOrder({
  $: (s) => $(s), items: () => items, db: () => db, toast: (m, u) => toast(m, u),
  sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(), show: (id) => show(id), render: () => render(),
  ytop: (id) => ytop(id), anch: (y0, id) => anch(y0, id), colorsOf: (it) => colorsOf(it), szT: (x) => szT(x),
  avail: (it, i, c) => avail(it, i, c), cqGet: (x, c) => cqGet(x, c), restock: (rows) => restock(rows),
  photosOf: (x) => photosOf(x), openDay: () => openDay(), autoClose: () => autoClose(), noDay: () => noDay(),
  scanForOrder: () => scanForOrder(),
});
var addLine = ORDER.addLine;
var sellForm2 = ORDER.sellForm2;
var chooseVar = ORDER.chooseVar;
var openOrder = ORDER.openOrder;
var pickItem = ORDER.pickItem;
var calc = ORDER.calc;
var lineHtml = ORDER.lineHtml;
var refresh = ORDER.refresh;
var drawOrder = ORDER.drawOrder;
var confirmOrder = ORDER.confirmOrder;
var getOrd = ORDER.getOrd;
var setOrd = ORDER.setOrd;
var getOrdT = ORDER.getOrdT;
var setOrdT = ORDER.setOrdT;
var getOrdAuto = ORDER.getOrdAuto;
var setOrdAuto = ORDER.setOrdAuto;
var getOrdPay = ORDER.getOrdPay;
var setOrdPay = ORDER.setOrdPay;
/* The gallery (the inventory screen). It owns nothing; the page's pieces, search
   text and flags come in, and the drawing goes through the filters, the
   shortages banner and the order draft. */
var GALLERY = createGallery({
  $: (s) => $(s), items: () => items, ready: () => ready, LOW: () => LOW,
  q: () => q, setQ: (v) => { q = v; }, lowF: () => lowF, lOpen: () => lOpen, getOrd: () => getOrd(),
  tot: (it) => tot(it), norm: (s) => norm(s), esc: (s) => esc(s), szT: (x) => szT(x), colorsOf: (it) => colorsOf(it),
  coverH: (ph) => coverH(ph), photosOf: (x) => photosOf(x), ic: (n) => ic(n), toast: (m, u) => toast(m, u),
  setH: (el, h, after) => setH(el, h, after), morphGrid: (g, t, k, b) => morphGrid(g, t, k, b),
  facetDefs: () => facetDefs(), FQV: (k) => FQV(k), matchesF: (it) => matchesF(it), searchBlob: (it) => searchBlob(it),
  dropF: (k) => dropF(k), toggleF: (k, v) => toggleF(k, v), fBar: () => fBar(), bindC: () => bindC(),
  fRows: () => fRows(), bindF: () => bindF(), lowBanH: () => lowBanH(), lowBanBind: () => lowBanBind(),
  sheet: (h, b, lg) => sheet(h, b, lg), show: (id) => show(id), edit: (id) => edit(id), openOrder: () => openOrder(),
  sellForm2: (id, i) => sellForm2(id, i), printLabelItem: (it) => printLabelItem(it),
  scanSheet: (cb, t) => scanSheet(cb, t), findByCode: (c) => findByCode(c),
});
/* الضغطة الطويلة على الكارت: نفس اللي بيحصل بالإصبع، مكشوف للتصوير */
var cardActions = GALLERY.ringOpen;
var invLive = GALLERY.invLive;
var renderInv = GALLERY.renderInv;
var grid = GALLERY.grid;
/* The return and exchange screens. They own the exchange draft. */
var RETURNS = createReturns({
  $: (s) => $(s), ROLE: () => ROLE, items: () => items, db: () => db, NUMS: () => NUMS, okey: (s) => okey(s), dy: (t) => dy(t),
  sales: () => sales, normCode: (s) => normCode(s), setEditSales: (v) => { editSales = v; },
  ask: (m, o, f) => ask(m, o, f), sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(),
  toast: (m, u) => toast(m, u), scanSheet: (cb, t) => scanSheet(cb, t),
  openDay: () => openDay(), autoClose: () => autoClose(), noDay: () => noDay(),
});
var retOrder = RETURNS.retOrder;
var retEdit = RETURNS.retEdit;
var exOrder = RETURNS.exOrder;
var cancelOrder = RETURNS.cancelOrder;
var restock = RETURNS.restock;
var colSel = RETURNS.colSel;
/* The tools sheet. Every action it offers belongs to another screen, so it is
   all passed in. */
var TOOLS = createTools({
  $: (s) => $(s), ROLE: () => ROLE, APP_VER: () => APP_VER, days: () => days,
  sheet: (h, b, lg) => sheet(h, b, lg), esc: (s) => esc(s), ic: (n) => ic(n),
  dayBar: () => dayBar(), THM: () => THM(), setTheme: (t) => setTheme(t),
  dayEnd: () => dayEnd(), dayStart: () => dayStart(), countSheet: () => countSheet(),
  daysSheet: () => daysSheet(), openReorder: () => openReorder(), openCsv: () => openCsv(),
  openLabels: () => openLabels(), openReports: () => openReports(), openAdvanced: () => openAdvanced(),
  doBackup: () => doBackup(), doRestore: (f) => doRestore(f),
});
/* الإعدادات بقت صفحة كاملة بقايمة رأسية. الشيت القديم لسه موجود في tools.ts
   لأن الشاشات بتستعمله كرجوع، وكل استعمالاته بقت بتفتح صفحة الإعدادات. */
var SETTINGS = createSettings({
  ROLE: () => ROLE, APP_VER: () => APP_VER, EMAIL: () => window.USEREMAIL || '',
  THM: () => THM(), setTheme: (t) => setTheme(t), days: () => days,
  ic: (n) => ic(n), esc: (s) => esc(s), toast: (m) => toast(m),
  doBackup: () => doBackup(), doRestore: (f) => doRestore(f),
  openReports: () => openReports(), openReorder: () => openReorder(), openCsv: () => openCsv(),
  openLabels: () => openLabels(), countSheet: () => countSheet(), daysSheet: () => daysSheet(),
  openUsers: () => openUsers(), logout: () => { try { window.__logout && window.__logout() } catch (e) {} },
  navPush: (up) => navPush(up),
});
var openSettings = SETTINGS.openSettings;
var toolsSheet = () => SETTINGS.openSettings(SETTINGS.current());
/* The days log, the backup and the restore. */
var BACKUP = createBackup({
  $: (s) => $(s), items: () => items, sales: () => sales, stk: () => stk, days: () => days, expenses: () => expenses,
  ready: () => ready, lastBk: () => lastBk, setLastBk: (v) => { lastBk = v; }, cfg: () => cfg, db: () => db,
  sheet: (h, b, lg) => sheet(h, b, lg), setH: (el, h, after) => setH(el, h, after),
  toast: (m, u) => toast(m, u), ask: (m, o, f) => ask(m, o, f),
  dayLog: () => dayLog(), dayShifts: (n) => dayShifts(n), dy: (t) => dy(t),
});
var daysSheet = BACKUP.daysSheet;
var doBackup = BACKUP.doBackup;
var doRestore = BACKUP.doRestore;
var fixPhotos = BACKUP.fixPhotos;
/* The demo data the advanced screen can drop in and clear again. */
var SEED = createSeed({ ROLE: () => ROLE, toast: (m, u) => toast(m, u) });
var seedCreate = SEED.seedCreate;
var seedClear = SEED.seedClear;
/* The reports screen. It owns the chosen range; the data comes from the page. */
var REPORTS = createReports({
  $: (s) => $(s), sales: () => sales, expenses: () => expenses, days: () => days, items: () => items,
  PROFIT_ON: () => PROFIT_ON, okey: (s) => okey(s), costOf: (s) => costOf(s), copyTxt: (t) => copyTxt(t),
  downloadCSV: (n, r) => downloadCSV(n, r), toolsSheet: () => toolsSheet(), sheet: (h, b, lg) => sheet(h, b, lg),
  esc: (s) => esc(s), szS: (t, s) => szS(t, s),
});
var openReports = REPORTS.openReports;
var repCalc = REPORTS.repCalc;
var repBuckets = REPORTS.repBuckets;
var repBar = REPORTS.repBar;
var repRange = REPORTS.repRange;
/* Barcodes: the codes, the labels and the label sheet. */
var BARCODE = createBarcode({
  $: (s) => $(s), db: () => db, items: () => items, lowRows: () => lowRows(), matchesF: (it) => matchesF(it),
  searchBlob: (it) => searchBlob(it), norm: (s) => norm(s), normCode: (s) => normCode(s),
  sheet: (h, b, lg) => sheet(h, b, lg), toolsSheet: () => toolsSheet(), esc: (s) => esc(s), szT: (x) => szT(x),
});
var code128 = BARCODE.code128;
var drawBarcode = BARCODE.drawBarcode;
var genBase = BARCODE.genBase;
var genTail = BARCODE.genTail;
var variantCodes = BARCODE.variantCodes;
var ensureCodes = BARCODE.ensureCodes;
var findByCode = BARCODE.findByCode;
var printCSS = BARCODE.printCSS;
var openLabels = BARCODE.openLabels;
var bcBlock = BARCODE.bcBlock;
var bcBind = BARCODE.bcBind;
/* The shape touches and the piece card after a scan. */
var SHAPE = createShape({
  $: (s) => $(s), sales: () => sales, N: (n) => N(n), esc: (s) => esc(s), dy: (t) => dy(t),
  toast: (m, u) => toast(m, u), findByCode: (c) => findByCode(c), variantCodes: (it) => variantCodes(it),
  photosOf: (x) => photosOf(x), addLine: (id, i, c) => addLine(id, i, c), drawOrder: () => drawOrder(),
  chooseVar: (id, i0, back, st, noAuto) => chooseVar(id, i0, back, st, noAuto), pickItem: () => pickItem(),
  avail: (it, i, c) => avail(it, i, c), edit: (id) => edit(id), printCSS: () => printCSS(),
  drawBarcode: (cv, t, o) => drawBarcode(cv, t, o), setEd: (v) => setEd(v), drawEd: () => drawEd(),
  scanSheet: (cb, t) => scanSheet(cb, t), sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(),
});
var scanForOrder = SHAPE.scanForOrder;
var openScanResult = SHAPE.openScanResult;
var newItemWithCode = SHAPE.newItemWithCode;
var printLabelItem = SHAPE.printLabelItem;
/* The sales maths: cost, profit, day keys and the date and line formatting. */
var SMATH = createSalesMath({ items: () => items, expenses: () => expenses, days: () => days });
var costOf = SMATH.costOf;
var profitOf = SMATH.profitOf;
var exSum = SMATH.exSum;
var toLocal = SMATH.toLocal;
var monthWeeks = SMATH.monthWeeks;
var eod = SMATH.eod;
var dayKey = SMATH.dayKey;
var fd = SMATH.fd;
var szRows = SMATH.szRows;
var lineSum = SMATH.lineSum;
/* The day: open, close, the log and the shifts, and the report text. */
var DAYS = createDays({
  $: (s) => $(s), db: () => db, days: () => days, sales: () => sales, expenses: () => expenses,
  salesLoaded: () => salesLoaded, range: () => range, PROFIT_ON: () => PROFIT_ON, profitOf: (S) => profitOf(S),
  uid: (p) => uid(p), close: () => close(), daysSheet: () => daysSheet(),
  eod: (t) => eod(t), fd: (t) => fd(t), dy: (t) => dy(t), okey: (s) => okey(s),
  sheet: (h, b, lg) => sheet(h, b, lg), toast: (m, u) => toast(m, u), ask: (m, o, f) => ask(m, o, f),
});
var openDay = DAYS.openDay;
var autoClose = DAYS.autoClose;
var noDay = DAYS.noDay;
var daySum = DAYS.daySum;
var dayBar = DAYS.dayBar;
var dayStart = DAYS.dayStart;
var dayEnd = DAYS.dayEnd;
var dRange = DAYS.dRange;
var dayBody = DAYS.dayBody;
var dayLog = DAYS.dayLog;
var dayShifts = DAYS.dayShifts;
var repText = DAYS.repText;
var repLabel = DAYS.repLabel;
var copyTxt = DAYS.copyTxt;
var ordW = DAYS.ordW;
/* The version, from src/data/version.ts. */
var APP_VER = APP_VERSION.APP_VER;
var BUILD_STAMP = APP_VERSION.BUILD_STAMP;
/* The expenses: the list under the sales screen and the sheet that edits one. */
var EXPS = createExpenses({
  $: (s) => $(s), sheet: (h, b, lg) => sheet(h, b, lg), toast: (m, u) => toast(m, u),
  ask: (m, o, f) => ask(m, o, f), db: () => db, uid: (p) => uid(p), delDoc: (c, i) => delDoc(c, i),
  esc: (s) => esc(s), toLocal: (t) => toLocal(t), norm: (s) => norm(s), dy: (t) => dy(t),
  rng: () => rng(), sq2: () => sq2, expenses: () => expenses, close: () => close(),
});
var expList = EXPS.expList;
var expSheet = EXPS.expSheet;
var ECATS = EXPS.ECATS;
/* The sale and the return detail sheets, with the order numbers they print. */
var SD = createSaleDetail({
  $: (s) => $(s), sales: () => sales, NUMS: () => NUMS, sheet: (h, b, lg) => sheet(h, b, lg), esc: (s) => esc(s),
  payLbl: (u) => payLbl(u), szRows: (st, sz) => szRows(st, sz), dy: (t) => dy(t), rng: () => rng(),
});
var saleDetail = SD.saleDetail;
var retDetail = SD.retDetail;
var okey = SD.okey;
var buildNums = SD.buildNums;
/* The chosen period: the ends of the range, the week row and the day chips. */
var PERIOD = createPeriod({
  range: () => range, wday: () => wday, ywk: () => ywk, openDay: () => openDay(),
  monthWeeks: (y, wd) => monthWeeks(y, wd),
});
var rng = PERIOD.rng;
var ywRow = PERIOD.ywRow;
var dayChips = PERIOD.dayChips;
/* The sales screen: counters, tabs, chips and the order list. */
var SALES = createSales({
  state: {
    get range() { return range; }, set range(v) { range = v; },
    get wday() { return wday; }, set wday(v) { wday = v; },
    get ywk() { return ywk; }, set ywk(v) { ywk = v; },
    get stab() { return stab; }, set stab(v) { stab = v; },
    get sview() { return sview; }, set sview(v) { sview = v; },
    get payF() { return payF; }, set payF(v) { payF = v; },
    get editSales() { return editSales; }, set editSales(v) { editSales = v; },
    get sq2() { return sq2; }, set sq2(v) { sq2 = v; },
    get NUMS() { return NUMS; }, set NUMS(v) { NUMS = v; },
  },
  $: (s) => $(s), rng: () => rng(), profitOf: (S) => profitOf(S), payTot: (S, RT) => payTot(S, RT),
  exSum: (inR) => exSum(inR), esc: (s) => esc(s), toast: (m, u) => toast(m, u), viewState: () => viewState(), viewPush: (v) => viewPush(v),
  copyTxt: (t, h) => copyTxt(t, h), repText: (f, t, l, v, dr) => repText(f, t, l, v, dr),
  repLabel: (f, t) => repLabel(f, t), animAll: () => animAll(), expSheet: (e) => expSheet(e),
  dayChips: () => dayChips(), okey: (s) => okey(s), dayLog: () => dayLog(), dayShifts: (i) => dayShifts(i),
  ask: (m, o, f) => ask(m, o, f), norm: (s) => norm(s), buildNums: () => buildNums(),
  cancelOrder: (k) => cancelOrder(k), retOrder: (k) => retOrder(k), exOrder: (k) => exOrder(k),
  retEdit: (k) => retEdit(k), retDetail: (k) => retDetail(k), saleDetail: (k) => saleDetail(k),
  openReports: () => openReports(), dayEnd: () => dayEnd(), dayStart: () => dayStart(),
  ROLE: () => ROLE, sales: () => sales, expenses: () => expenses, days: () => days,
  PROFIT_ON: () => PROFIT_ON, db: () => db,
});
var renderSales = SALES.renderSales;
var upd = SALES.upd;
var bindWk = SALES.bindWk;
var salesList = SALES.salesList;
var orderRow = SALES.orderRow;
var profTab = SALES.profTab;
var fixList = SALES.fixList;
var dy = SALES.dy;
/* The codes the shop types and scans, and the move into the stock. */
var normCode = codesNormCode;
var TOSTOCK = createToStock({ db: () => db, uid: (p) => uid(p), photosOf: (x) => photosOf(x) });
var toStock = TOSTOCK.toStock;
/* The two page helpers: the DOM lookup and the vibration. */
var $ = domQuery;
var hap = hapNow;
/* The shop's lists: locations, groups, the add rows and the price line. */
var LISTS = createLists({
  cfg: () => cfg, getEd: () => getEd(), esc: (s) => esc(s), spOf: (it, x) => spOf(it, x),
});
var LOW = LISTS.LOW;
var LOCS = LISTS.LOCS;
var GRPS = LISTS.GRPS;
var allLocs = LISTS.allLocs;
var allGrps = LISTS.allGrps;
var grpName = LISTS.grpName;
var addRow = LISTS.addRow;
var renLRow = LISTS.renLRow;
var renRow = LISTS.renRow;
var szPr = LISTS.szPr;
/* The tabs, the pill and the touch guards. */
var TABS = createTabs({
  $: (s) => $(s), hap: (n) => hap(n), render: () => render(), viewState: () => viewState(),
  viewPush: (v) => viewPush(v), toolsSheet: () => toolsSheet(),
  state: {
    get tab() { return tab; }, set tab(v) { tab = v; },
    get tabAnim() { return tabAnim; }, set tabAnim(v) { tabAnim = v; },
    get editSales() { return editSales; }, set editSales(v) { editSales = v; },
  },
});
var goTab = TABS.goTab;
var movePill = TABS.movePill;
/* The count-up on the money figures. */
var COUNTUP = createCountUp();
var animAll = COUNTUP.animAll;
/* The page state. Every name below is defined on the page as a getter and
   setter onto this object, so the screens keep reading and writing the same
   names they always did. */
var STATE = createState();
STATE_KEYS.forEach(k => Object.defineProperty(window, k, {
  get: () => STATE[k], set: (v) => { STATE[k] = v; }, configurable: true,
}));
/* The toast and the delete with undo. */
var FEEDBACK = createToast({
  $: (s) => $(s), hap: (n) => hap(n), ROLE: () => ROLE, db: () => db,
  items: () => items, stk: () => stk, expenses: () => expenses,
});
var toast = FEEDBACK.toast;
var delDoc = FEEDBACK.delDoc;
/* The theme. */
var THEME = createTheme({
  state: { get thmMem() { return thmMem; }, set thmMem(v) { thmMem = v; } },
  db: () => db, ROLE: () => ROLE,
});
var THM = THEME.THM;
var applyTheme = THEME.applyTheme;
var setTheme = THEME.setTheme;
/* The icons. */
var IC = ICONS.IC;
var ic = ICONS.ic;
/* Firebase: the error bar, the diagnosis, the sign-in and the role gate. */
var FIREBASE = createFirebase({ ready: () => ready });
/* The boot wiring: the engine, the sign-in and the collection listeners. */
var SYNC = createSync({
  state: {
    get db() { return db; }, set db(v) { db = v; },
    get items() { return items; }, set items(v) { items = v; },
    get sales() { return sales; }, set sales(v) { sales = v; },
    get salesLoaded() { return salesLoaded; }, set salesLoaded(v) { salesLoaded = v; },
    get stk() { return stk; }, set stk(v) { stk = v; },
    get days() { return days; }, set days(v) { days = v; },
    get expenses() { return expenses; }, set expenses(v) { expenses = v; },
    get cfg() { return cfg; }, set cfg(v) { cfg = v; },
    get ready() { return ready; }, set ready(v) { ready = v; },
    get thmMem() { return thmMem; }, set thmMem(v) { thmMem = v; },
    get lastBk() { return lastBk; }, set lastBk(v) { lastBk = v; },
  },
  $: (s) => $(s), LF: () => LF, rnc: (c) => rnc(c), autoClose: () => autoClose(),
  THM: () => THM(), applyTheme: () => applyTheme(),
});
var downloadCSV = (name, rows) => saveCsv(name, rows, (m, u) => toast(m, u));
/* the sign-in watcher: it polls for Firebase itself, so it can start here */
startLoginWatch();
registerServiceWorker();
var LF = createLocalFirst({ toast: (m, u) => toast(m, u) });
var STOCK = createStockScreen({
  stk: () => stk, ready: () => ready, draft: () => stkDraft, draftQ: () => stkQ,
  setDraft: (v) => { stkDraft = v; }, setDraftQ: (v) => { stkQ = v; },
  photosOf: (x) => photosOf(x), szT: (x) => szT(x),
  morphGrid: (g, t, k, b) => morphGrid(g, t, k, b), norm: (s) => norm(s), esc: (s) => esc(s), $: (s) => $(s),
  toast: (m, u) => toast(m, u), db: () => db, uid: (p) => uid(p), ask: (m, o, f) => ask(m, o, f),
  sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(), coverH: (p) => coverH(p),
  delDoc: (c, i) => delDoc(c, i), hap: (n) => hap(n), initGal: () => initGal(), normCode: (s) => normCode(s),
  photoNew: (f) => photoNew(f), scanSheet: (cb, t) => scanSheet(cb, t), setEd: (v) => setEd(v),
  tot: (it) => tot(it), ROLE: () => ROLE, grpName: (k) => grpName(k), szPr: (it, x) => szPr(it, x),
});

var renderStock = STOCK.render;
var SCANNER = createScanner({
  $: (s) => $(s), esc: (s) => esc(s), normCode: (s) => normCode(s),
  sheet: (h, b, lg) => sheet(h, b, lg), close: () => close(), hap: (n) => hap(n),
});
var scanSheet = SCANNER.scanSheet;
var COUNT = createCountScreen({
  items: () => items, db: () => db, $: (s) => $(s), sheet: (h, b, lg) => sheet(h, b, lg), esc: (s) => esc(s), norm: (s) => norm(s),
  photosOf: (x) => photosOf(x), tot: (x) => tot(x), szT: (x) => szT(x), cqGet: (x, c) => cqGet(x, c), cpS: (x) => cpS(x),
  toast: (m, u) => toast(m, u), ask: (m, o, f) => ask(m, o, f), toolsSheet: () => toolsSheet(),
});
var countSheet = COUNT.countSheet;
/* The bundle is one classic script, so these names are globals the page can
   reach by name — inline handlers do, and the tests do. esbuild renames a
   binding when it collides with one inside a module, which would quietly hide
   it, so the page API is put back on window under its own name. */
Object.assign(window, {
  sheet, close, closeNow, show, edit, drawEd, photoNew, getEd, setEd, ask, initGal,
  szList, saveSzList, openSizes, render, ytop, anch, lockS, rnc, morphGrid, setH,
  facetDefs, matchesF, fm, searchBlob, chipRow, fBar, fRows, bindC, bindF,
  openFilters, toggleF, clearF, FQV, dropF, setFQ,
  csvItems, csvSales, csvExpenses, openCsv, lowRows, lowBanH, lowBanBind, openReorder,
  openUsers, ROLELBL, openAdvanced, openRules, RULES_TXT, invLive, renderInv, grid,
  /* the page's search text: outside the bundle (the tests) reaches it by name,
     and esbuild renames the binding when it collides with one in a module */
  getQ: () => q, setQ: (v) => { q = v; },
  /* the pure helpers the parts and the tests read by name */
  esc, N, tot, uid, norm, csvEsc, csvDate, csvDay,
  spOf, cstO, lpOf, cqPrGet, r2, dv, alloc, walOf, payTot, splitC,
  payLbl, tlab, bothP, szS, hasAB, szT, szH, cpS, cqGet, cqAdd, avail, rowData, saveSz, coverH, photosOf, gal, colorsOf, lineGroups, lineLabel,
  costOf, profitOf, exSum, toLocal, monthWeeks, eod, dayKey, fd, szRows, lineSum,
  openDay, autoClose, noDay, daySum, dayBar, dayStart, dayEnd, dRange, dayBody, dayLog, dayShifts, repText, repLabel, copyTxt, ordW,
  expList, expSheet, ECATS, saleDetail, retDetail, okey, buildNums, rng, ywRow, dayChips,
  renderSales, upd, bindWk, salesList, orderRow, profTab, fixList, dy, SYNC, FIREBASE, IC, ic, THEME, THM, applyTheme, setTheme, toast, delDoc, STATE, animAll, normCode, toStock, TABS, goTab, movePill, LISTS, LOW, LOCS, GRPS, allLocs, allGrps, grpName, addRow, renLRow, renRow, szPr, $, hap,
  downloadCSV, toolsSheet, daysSheet, doBackup, doRestore, fixPhotos, seedCreate, seedClear, openReports, openLabels, bcBlock, bcBind, ensureCodes, findByCode, variantCodes, printCSS, drawBarcode,
  scanForOrder, openScanResult, newItemWithCode, printLabelItem,
  retOrder, retEdit, exOrder, cancelOrder, restock, colSel,
  ...STOCK.page,
});

`;

const out = buildSync({
  stdin: { contents: head + body, resolveDir: new URL('.', import.meta.url).pathname, loader: 'ts' },
  bundle: true,
  format: 'esm',
  target: 'es2020',
  charset: 'utf8',
  legalComments: 'none',
  write: false,
}).outputFiles[0].text;

/* --check: build in memory and fail if the committed files are stale, without
   writing anything. Used by the tests and available to anyone in a hurry. */
const check = process.argv.includes('--check');
const stale = [];
const appPath = new URL('../app.js', import.meta.url);
if (check) {
  if (readFileSync(appPath, 'utf8') !== out) stale.push('app.js');
} else {
  writeFileSync(appPath, out);
}

/* The page asks for app.js?v=<version> so a new build is never served from a
   stale cache. Keep that number equal to the version the app reports, so the
   two can never drift apart. */
const ver = /APP_VER\s*=\s*['"]([^'"]+)['"]/.exec(
  readFileSync(new URL('./data/version.ts', import.meta.url), 'utf8'),
);
const htmlPath = new URL('../index.html', import.meta.url);
const html = readFileSync(htmlPath, 'utf8');
if (ver) {
  const next = html.replace(/(<script src="app\.js\?v=)[^"]*(")/, `$1${ver[1]}$2`);
  if (next !== html) {
    if (check) stale.push('index.html');
    else writeFileSync(htmlPath, next);
  }
}

if (check) {
  if (stale.length) {
    console.error(`stale build output: ${stale.join(', ')} — run npm run build`);
    process.exit(1);
  }
  console.log(`app.js is up to date: ${parts.length} parts, ${out.length} bytes, v${ver ? ver[1] : '?'}`);
}

console.log(`app.js: ${parts.length} parts, ${out.length} bytes, v${ver ? ver[1] : '?'}`);
