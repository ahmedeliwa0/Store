/* The three tabs at the bottom, the pill that slides between them, and the two
   touch guards that stop the phone's own menus and drags on the page.

   The chosen tab, whether it is animating, and the edit flag are page state; the
   rest is the page's render. Behaviour is unchanged: start() runs where the
   listeners and the click bindings used to sit in the part. */

export interface TabsDeps {
  $: (sel: string) => any;
  hap: (pattern: any) => void;
  render: () => void;
  viewState: () => any;
  viewPush: (v: any) => void;
  toolsSheet: () => void;
  state: { tab: any; tabAnim: any; editSales: any };
}

export function createTabs(pg: TabsDeps) {
  const st = pg.state;
  const $ = pg.$;

  function goTab(t) {
    if (t === st.tab) { pg.render(); return }
    const pv = pg.viewState();
    st.tabAnim = true; st.tab = t; st.editSales = false;
    pg.render();
    if (pg.viewState().tab !== pv.tab) pg.viewPush(pv);
  }

  function movePill() {
    const b = document.querySelector('.tabs button.on'), p = $('#pill');
    if (!b || !p) return;
    if (!(movePill as any).init) {
      p.style.transition = 'none'; p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px';
      void p.offsetWidth; p.style.transition = ''; (movePill as any).init = 1;
    } else {
      p.style.left = b.offsetLeft + 'px'; p.style.width = b.offsetWidth + 'px';
    }
  }

  function start() {
    document.addEventListener('pointerdown', e => {
      if (e.target.closest && e.target.closest('.btn,.chip,.card,.tabs button')) pg.hap(6);
    }, { passive: true });
    {
      const inField = e => e.target && e.target.closest && e.target.closest('input,textarea,select');
      ['contextmenu', 'selectstart', 'dragstart'].forEach(t =>
        document.addEventListener(t, e => { if (!inField(e)) e.preventDefault() }));
    }
    $('#t1').onclick = () => goTab('inv');
    $('#t2').onclick = () => goTab('sales');
    $('#t3').onclick = () => goTab('stk');
    $('#tools').onclick = () => pg.toolsSheet();
    window.addEventListener('resize', () => {
      const p = $('#pill');
      if (p) { p.style.transition = 'none'; (movePill as any).init = 0; movePill(); void p.offsetWidth; p.style.transition = '' }
    });
  }

  return { goTab, movePill, start };
}
