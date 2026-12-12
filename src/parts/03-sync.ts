/* The boot wiring lives in src/data/sync.ts now. This part keeps the order of
   the page: the collections each tab needs, and the call that starts it. */
const RELV={inv:['items','cfg'],stk:['stock'],sales:['sales','days','expenses']};
SYNC.start();
