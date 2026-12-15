import { boot } from './tests/lib/dom.mjs';
import { seedData } from './tests/lib/seed.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const SCREENS = [
  { name: 'inventory', open: ev => ev("tab='inv';render()") },
  { name: 'inventory-search', open: ev => ev("tab='inv';setQ('جينز');render()") },
  { name: 'inventory-filter-loc', open: ev => ev("tab='inv';setQ('');lowF=false;setFQ({loc:new Set(['أ'])});render()") },
  { name: 'inventory-filter-size', open: ev => ev("tab='inv';setFQ({__size:new Set(['M'])});render()") },
  { name: 'inventory-shortages-filter', open: ev => ev("tab='inv';setFQ({});lowF=true;render()") },
  { name: 'sales-accounts', open: ev => ev("tab='sales';stab='e';sview='n';render()") },
  { name: 'sales-orders', open: ev => ev("tab='sales';stab='s';sview='o';render()") },
  { name: 'sales-orders-returns', open: ev => ev("tab='sales';stab='r';sview='o';render()") },
  { name: 'sales-orders-days', open: ev => ev("tab='sales';stab='d';sview='o';render()") },
  { name: 'sales-week', open: ev => ev("tab='sales';stab='e';sview='n';range='week';render()") },
  { name: 'sales-all', open: ev => ev("tab='sales';stab='e';sview='n';range='all';render()") },
  { name: 'stock', open: ev => ev("tab='stk';render()") },
  /* the filter and the mode belong to the stock screen now, so the screens are
     opened the way the shop opens them: by pressing the chip and the menu */
  { name: 'stock-filter-code', open: ev => ev("tab='stk';render();document.querySelector('[data-sf=\"code\"]').click()") },
  { name: 'stock-edit-mode', open: ev => ev("tab='stk';setStockMode('del');stockState.sel.add('stk-1');render()") },
  { name: 'stock-add', open: ev => ev("tab='stk';render();stkAdd()") },
  { name: 'stock-item-sheet', open: ev => ev("tab='stk';render();stkShow('stk-1')") },
  { name: 'item-sheet', open: ev => ev("show('it-tee')") },
  { name: 'item-sheet-colors', open: ev => ev("show('it-jeans')") },
  { name: 'order-picker', open: ev => ev("tab='inv';render();openOrder()") },
  { name: 'order-with-lines', open: ev => ev("addLine('it-tee',0,'أبيض');addLine('it-jeans',1,'');drawOrder()") },
  { name: 'order-split', open: ev => ev("addLine('it-tee',0,'أبيض');setOrdPay('split');drawOrder()") },
  { name: 'order-discount', open: ev => ev("addLine('it-tee',0,'أبيض');getOrd()[0].p='200';setOrdAuto(false);setOrdT('200');drawOrder()") },
  { name: 'day-end', open: ev => ev('dayEnd()') },
  { name: 'tools', open: ev => ev('toolsSheet()') },
  { name: 'reports', open: ev => ev('openReports()') },
  { name: 'sale-detail', open: ev => ev("tab='sales';stab='s';render();saleDetail('o-seed-1')") },
  { name: 'return-sheet', open: ev => ev("tab='sales';stab='s';render();retOrder('o-seed-1')") },
  { name: 'scan-card', open: ev => ev("openScanResult('629104150021')") },
  { name: 'scan-unknown-code', open: ev => ev("openScanResult('1111111111111')") },
  { name: 'users', open: ev => ev('openUsers()') },
  { name: 'labels', open: ev => ev("openLabels()") },
  { name: 'advanced', open: ev => ev('openAdvanced()') },
  { name: 'stock-count', open: ev => ev('countSheet()') },
  { name: 'reorder-shortages', open: ev => ev('openReorder()') },
  { name: 'csv-export', open: ev => ev('openCsv()') },
  { name: 'sizes', open: ev => ev('openSizes()') },
  { name: 'days-log', open: ev => ev('daysSheet()') },
];

SCREENS.push({ name: 'card-actions', open: ev => ev("tab='inv';render();cardActions(200,300,'it-tee')") });
SCREENS.push({ name: 'sales-light', open: ev => ev("setTheme('light');tab='sales';stab='e';sview='n';render()") });
SCREENS.push({ name: 'sales-orders-light', open: ev => ev("setTheme('light');tab='sales';stab='s';sview='o';render()") });
SCREENS.push({ name: 'settings', open: ev => ev("openSettings('')"), get: ev => ev("document.getElementById('setpg')?document.getElementById('setpg').outerHTML:''") });
SCREENS.push({ name: 'settings-account', open: ev => ev("openSettings('account')"), get: ev => ev("document.getElementById('setpg')?document.getElementById('setpg').outerHTML:''") });
SCREENS.push({ name: 'settings-data', open: ev => ev("openSettings('data')"), get: ev => ev("document.getElementById('setpg')?document.getElementById('setpg').outerHTML:''") });
SCREENS.push({ name: 'settings-theme', open: ev => ev("openSettings('theme')"), get: ev => ev("document.getElementById('setpg')?document.getElementById('setpg').outerHTML:''") });
SCREENS.push({ name: 'settings-advanced', open: ev => ev("openSettings('adv')"), get: ev => ev("document.getElementById('setpg')?document.getElementById('setpg').outerHTML:''") });
SCREENS.push({ name: 'editor', open: ev => ev("tab='inv';render();edit(null)") });
SCREENS.push({ name: 'editor-existing', open: ev => ev("tab='inv';render();edit('it-tee')") });
SCREENS.push({ name: 'login', open: ev => ev("renderLogin&&renderLogin()") });

mkdirSync('/tmp/web-ref',{recursive:true});
for (const s of SCREENS) {
  const app = await boot({ seed: seedData() });
  try {
    s.open(app.ev);
    await app.settle(2000);
    writeFileSync('/tmp/web-ref/' + s.name + '.html', s.get ? s.get(app.ev) : app.html());
  } finally { app.close(); }
  console.log('ok', s.name);
}
process.exit(0);
