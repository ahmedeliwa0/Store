// src/data/lf.ts
function createLocalFirst(deps) {
  const COLS = ["items", "sales", "stock", "days", "expenses", "cfg"];
  const mir = {}, loaded = {}, subs = [], dirty = /* @__PURE__ */ new Set();
  COLS.forEach((c) => mir[c] = /* @__PURE__ */ new Map());
  let real = null, idb = null, q2 = [], recent = [], seq = 0, cache = false, netOk = true, fl = false, fails = 0, ft = null, mt = null, wasOff = false, hadPend = false, bar = null;
  const clone = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
  const sleepErr = (ms) => new Promise((_, j) => setTimeout(() => j(new Error("timeout")), ms));
  const idbOpen = () => Promise.race([new Promise((r) => {
    try {
      const o = indexedDB.open("jard-lf", 1);
      o.onupgradeneeded = () => o.result.createObjectStore("kv");
      o.onsuccess = () => r(o.result);
      o.onerror = () => r(null);
      o.onblocked = () => r(null);
    } catch (e) {
      r(null);
    }
  }), new Promise((r) => setTimeout(() => r(null), 2500))]);
  const kvGet = (k) => new Promise((r) => {
    if (!idb) return r(null);
    try {
      const t = idb.transaction("kv").objectStore("kv").get(k);
      t.onsuccess = () => r(t.result === void 0 ? null : t.result);
      t.onerror = () => r(null);
    } catch (e) {
      r(null);
    }
  });
  const kvSet = (k, v) => new Promise((r) => {
    if (!idb) return r();
    try {
      const t = idb.transaction("kv", "readwrite");
      t.objectStore("kv").put(v, k);
      t.oncomplete = () => r();
      t.onerror = () => r();
      t.onabort = () => r();
    } catch (e) {
      r();
    }
  });
  const persistQ = () => kvSet("q", q2);
  const saveMir = () => {
    clearTimeout(mt);
    mt = null;
    const cols = {};
    COLS.forEach((c) => {
      if (loaded[c]) cols[c] = [...mir[c]];
    });
    return kvSet("mir", { cols });
  };
  const saveMirSoon = () => {
    if (!mt) mt = setTimeout(saveMir, 500);
  };
  function apply(m, o) {
    if (o.op === "delete") m.delete(o.id);
    else if (o.op === "set") m.set(o.id, clone(o.data));
    else {
      const cur = m.get(o.id);
      if (cur) m.set(o.id, { ...cur, ...clone(o.data) });
    }
  }
  function view(c) {
    const m = new Map(mir[c]), now = Date.now();
    recent = recent.filter((x) => x.t > now - 6e3);
    for (const o of recent) if (o.c === c) apply(m, o);
    for (const o of q2) if (o.c === c) apply(m, o);
    return m;
  }
  let es = false;
  function emit(c) {
    if (c) dirty.add(c);
    if (es) return;
    es = true;
    queueMicrotask(() => {
      es = false;
      const cs = [...dirty];
      dirty.clear();
      cs.forEach(push);
    });
  }
  function push(c) {
    const l = subs.filter((s) => s.c === c);
    if (!l.length || !loaded[c]) return;
    const v = view(c);
    let sig = null;
    try {
      sig = JSON.stringify([...v].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    } catch (e) {
    }
    const snap = { docs: [...v].map(([id, d]) => ({ id, data: () => d })) };
    l.forEach((s) => {
      if (sig !== null && s.sig === sig) return;
      s.sig = sig;
      try {
        s.cb(snap);
      } catch (e) {
        console.error(e);
      }
    });
  }
  function write(c, id, op, data) {
    q2.push({ n: ++seq, c, id, op, data: clone(data), t: Date.now(), tries: 0 });
    emit(c);
    setTimeout(flush, 0);
    return persistQ();
  }
  const send = (o) => {
    const d = real.collection(o.c).doc(o.id);
    return o.op === "delete" ? d.delete() : d[o.op](clone(o.data));
  };
  async function flush() {
    if (fl || !real || !q2.length) return;
    fl = true;
    let bad = false;
    try {
      const g = /* @__PURE__ */ new Map();
      q2.slice().forEach((o) => {
        const k = o.c + "/" + o.id;
        if (!g.has(k)) g.set(k, []);
        g.get(k).push(o);
      });
      await Promise.all([...g.values()].map(async (arr) => {
        for (const o of arr) {
          try {
            await Promise.race([send(o), sleepErr(1e4)]);
            q2 = q2.filter((x) => x !== o);
            recent.push({ ...o, t: Date.now() });
            if (loaded[o.c]) apply(mir[o.c], o);
          } catch (e) {
            bad = true;
            o.tries = (o.tries || 0) + 1;
            if (navigator.onLine && e && e.message !== "timeout" && o.tries >= 6) {
              q2 = q2.filter((x) => x !== o);
              try {
                deps.toast("عملية واحدة ماتزامنتش");
              } catch (_) {
              }
            }
            break;
          }
        }
      }));
      await persistQ();
      saveMirSoon();
    } finally {
      fl = false;
    }
    if (bad) {
      fails++;
      netOk = false;
      clearTimeout(ft);
      ft = setTimeout(flush, Math.min(3e3 * fails, 2e4));
    } else {
      fails = 0;
      netOk = true;
      if (q2.length) setTimeout(flush, 0);
    }
    paintBar();
  }
  function listen(c) {
    let un = null, t = null;
    const go = () => {
      try {
        un && un();
      } catch (e) {
      }
      try {
        un = real.collection(c).onSnapshot((s) => {
          const m = /* @__PURE__ */ new Map();
          s.docs.forEach((d) => m.set(d.id, d.data()));
          mir[c] = m;
          loaded[c] = true;
          netOk = true;
          saveMirSoon();
          emit(c);
          try {
            const E = window.__cerr = window.__cerr || {};
            delete E[c];
            if (!Object.keys(E).length) window.__diagOk();
          } catch (_) {
          }
        }, (err) => {
          netOk = false;
          paintBar();
          try {
            const cd = String(err && (err.code || err.message) || "?").replace("firestore/", "");
            (window.__cerr = window.__cerr || {})[c] = cd;
            window.__diag(cd);
          } catch (_) {
          }
          clearTimeout(t);
          t = setTimeout(go, 8e3);
        });
      } catch (e) {
        netOk = false;
        clearTimeout(t);
        t = setTimeout(go, 8e3);
      }
    };
    go();
    window.addEventListener("online", () => {
      clearTimeout(t);
      go();
    });
  }
  function attach(r) {
    if (real || !r) return;
    real = r;
    COLS.forEach(listen);
    flush();
  }
  function paintBar() {
    if (!bar) return;
    const off = !navigator.onLine || !netOk, n = q2.length;
    let txt = "", bg = "";
    if (off) {
      wasOff = true;
      if (n) hadPend = true;
      txt = "النت قاطع — كمّل شغل عادي، كله بيتحفظ على الجهاز" + (n ? " (" + n + " في الانتظار)" : "");
      bg = "#ff6b7d";
    } else if (n && Date.now() - q2[0].t > 3e3) {
      txt = "جاري مزامنة " + n + " عملية…";
      bg = "#f4b740";
    } else if (wasOff && !n) {
      wasOff = false;
      try {
        deps.toast(hadPend ? "اتزامن كل الشغل ✓" : "النت رجع ✓");
      } catch (e) {
      }
      hadPend = false;
    }
    bar.style.display = "none";
  }
  async function init() {
    idb = await idbOpen();
    const m = await kvGet("mir");
    if (m && m.cols) COLS.forEach((c) => {
      if (m.cols[c]) {
        mir[c] = new Map(m.cols[c]);
        loaded[c] = true;
        cache = true;
      }
    });
    const sq = await kvGet("q");
    if (Array.isArray(sq) && sq.length) {
      q2 = sq;
      seq = Math.max(...q2.map((o) => o.n || 0));
      cache = true;
    }
    const h = document.querySelector("header");
    bar = document.createElement("div");
    bar.id = "netbar";
    bar.style.cssText = "display:none;text-align:center;font-size:13px;font-weight:700;color:#07070c;padding:5px 10px;margin:-10px -14px 8px";
    (h || document.body).prepend(bar);
    window.addEventListener("online", () => {
      netOk = true;
      fails = 0;
      clearTimeout(ft);
      flush();
      paintBar();
    });
    window.addEventListener("offline", () => {
      netOk = false;
      paintBar();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") saveMir();
      else {
        flush();
        paintBar();
      }
    });
    setInterval(() => {
      if (q2.length) flush();
      paintBar();
    }, 3e3);
    paintBar();
  }
  const db2 = { collection: (c) => ({
    doc: (id) => ({ set: (d) => write(c, id, "set", d), update: (d) => write(c, id, "update", d), delete: () => write(c, id, "delete") }),
    onSnapshot: (cb) => {
      const s = { c, cb };
      subs.push(s);
      if (loaded[c]) emit(c);
      return () => {
        const i = subs.indexOf(s);
        if (i >= 0) subs.splice(i, 1);
      };
    }
  }) };
  return { init, attach, db: db2, hasCache: () => cache, pending: () => q2.length, _flush: flush };
  return { init, attach, db: db2, hasCache: () => cache, pending: () => q2.length, _flush: flush };
}

// src/data/money.ts
var spOf = (it, x) => x && x.pr != null && x.pr !== "" && +x.pr >= 0 ? +x.pr : +it.price;
var cstO = (e) => e.cost !== "" && e.cost != null && !isNaN(+e.cost) && +e.cost >= 0 ? { cost: +e.cost } : {};
var lpOf = (it, l) => {
  const x = (it.sizes || [])[l.i];
  const ce = x && x.cq && x.cq.find((e) => e.c === l.c);
  return ce && ce.pr != null && ce.pr !== "" && +ce.pr >= 0 ? +ce.pr : spOf(it, x);
};
var cqPrGet = (x, c) => {
  const e = (x.cq || []).find((e2) => e2.c === c);
  return e && e.pr != null ? e.pr : "";
};
var r2 = (n) => Math.round(n * 100) / 100;
var dv = (it, l) => {
  const o = lpOf(it, l);
  const p = l.p === "" ? null : +l.p;
  if (p == null || !(o > 0) || p > o || isNaN(p)) return { pct: "", amt: "" };
  return { pct: r2((o - p) / o * 100), amt: r2(o - p) };
};
function alloc(c) {
  const out = [], freeP = [], Tc = Math.round(c.T * 100);
  c.L.forEach((o) => {
    for (let k = 0; k < o.l.n; k++) {
      const e = { l: o.l, it: o.it };
      if (c.isF(o.l)) e.cents = Math.round(+o.l.p * 100);
      else freeP.push(e);
      out.push(e);
    }
  });
  const Rc = Tc - out.filter((e) => e.cents != null).reduce((a, e) => a + e.cents, 0);
  const W = freeP.reduce((a, e) => a + lpOf(e.it, e.l), 0);
  if (freeP.length) {
    if (W > 0) {
      const ideal = freeP.map((e) => Rc * lpOf(e.it, e.l) / W);
      const fl = ideal.map(Math.floor);
      let rem = Rc - fl.reduce((a, b) => a + b, 0);
      const ord2 = ideal.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
      for (let k = 0; k < rem; k++) fl[ord2[k % ord2.length][1]]++;
      freeP.forEach((e, i) => e.cents = fl[i]);
    } else {
      const base = Math.floor(Rc / freeP.length), rem = Rc - base * freeP.length;
      freeP.forEach((e, i) => e.cents = base + (i < rem ? 1 : 0));
    }
  }
  return out;
}
var walOf = (x, a) => x.pay === "wallet" ? a : x.pay === "split" && +x.price > 0 ? Math.round(a * (+x.wal || 0) / x.price * 100) / 100 : 0;
var payTot = (S, RT) => {
  const rf = (x) => +x.refund || 0;
  const w = S.reduce((t, x) => t + walOf(x, x.price), 0) - RT.reduce((t, x) => t + walOf(x, rf(x)), 0);
  const all = S.reduce((t, x) => t + x.price, 0) - RT.reduce((t, x) => t + rf(x), 0);
  return { wallet: Math.round(w * 100) / 100, cash: Math.round((all - w) * 100) / 100 };
};
var splitC = (total, n) => {
  const c = Math.round(total * 100), b = Math.floor(c / n), r = c - b * n;
  return Array.from({ length: n }, (_, i) => (b + (i < r ? 1 : 0)) / 100);
};

// src/data/text.ts
var esc2 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var N2 = (n) => (Math.round((+n || 0) * 100) / 100).toLocaleString("en-US");
var tot = (it) => (it.sizes || []).reduce((a, x) => a + (+x.q || 0), 0);
var uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function norm(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640\u200f\u200e]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/\s+/g, " ").trim();
}
var csvEsc = (v) => {
  const s = String(v == null ? "" : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
var csvDate = (ts) => {
  const d = new Date(ts), p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
};
var csvDay2 = (ts) => {
  const d = new Date(ts), p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
};

// src/data/download.ts
function downloadCSV(name, rows, toast2) {
  const csv = "\uFEFF" + rows.map((r) => r.map(csvEsc).join(",")).join("\r\n");
  const b = new Blob([csv], { type: "text/csv;charset=utf-8" }), u = URL.createObjectURL(b), a = document.createElement("a");
  a.href = u;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5e3);
  toast2("اتنزّل الملف: " + name);
}

// src/screens/login.ts
function startLoginWatch() {
  const g = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  };
  const d = (k) => {
    try {
      localStorage.removeItem(k);
    } catch (e) {
    }
  };
  let started = false;
  function start() {
    if (started) return;
    if (!window.firebase || !firebase.auth) return;
    started = true;
    let auth;
    try {
      auth = firebase.auth();
    } catch (e) {
      started = false;
      return;
    }
    auth.onAuthStateChanged((u) => {
      if (!u) {
        d("jard-out");
        return;
      }
      if (g("jard-out") === "1") {
        const go = () => {
          d("jard-out");
          try {
            location.replace(location.pathname + location.search);
          } catch (e) {
            location.reload();
          }
        };
        try {
          auth.signOut().then(go).catch(go);
        } catch (e) {
          go();
        }
      }
    });
  }
  const iv = setInterval(() => {
    try {
      start();
    } catch (e) {
    }
    if (started) clearInterval(iv);
  }, 300);
  setTimeout(() => clearInterval(iv), 3e4);
}

// src/screens/service-worker.ts
function registerServiceWorker() {
  try {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol.indexOf("http") !== 0) return;
    const reg = () => {
      try {
        navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
        });
      } catch (e) {
      }
    };
    if (document.readyState === "complete") reg();
    else window.addEventListener("load", reg);
  } catch (e) {
  }
}

// src/screens/tools.ts
function createTools(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  function toolsSheet3() {
    const admin = pg.ROLE() === "admin";
    pg.sheet(`<div class="nm" style="font-size:18px">أدوات</div>
  <label>اليوم</label>${pg.dayBar().replace("margin-bottom:10px", "margin-bottom:0")}
  <label>التقارير والملفات</label>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    ${admin ? `<button class="btn g" id="trep" style="padding:14px;font-size:15px">📊 التقارير</button>` : ""}
    <button class="btn g" id="tlow" style="padding:14px;font-size:15px">⚠️ النواقص</button>
    <button class="btn g" id="tcsv" style="padding:14px;font-size:15px">📄 تصدير CSV</button>
    <button class="btn g" id="tcnt" style="padding:14px;font-size:15px">🧮 جرد المخزون</button>
    <button class="btn g" id="tlbl" style="padding:14px;font-size:15px">🏷️ ملصقات باركود</button>
  </div>
  <label>المظهر</label><div class="chips" style="gap:8px;overflow:visible;flex-wrap:wrap">${[["dark", "moon", "داكن"], ["light", "sun", "فاتح"], ["auto", "auto", "تلقائي"]].map(([k, i, t]) => `<button class="chip ${pg.THM() === k ? "on" : ""}" data-th="${k}" style="padding:12px 18px;font-size:16px">${pg.ic(i)}${t}</button>`).join("")}</div>
  <button class="btn g" id="tdl" style="width:100%;margin-top:12px;padding:16px;font-size:16px">سجل الأيام (${pg.days().filter((d) => d.close).length})</button>
  ${admin ? `<button class="btn g" id="tbk" style="width:100%;margin-top:10px;padding:16px;font-size:16px">حفظ نسخة احتياطية</button>
  <label class="btn g" id="trl" style="display:block;position:relative;text-align:center;margin:10px 0 0;padding:16px;font-size:16px;color:var(--tx)">استرجاع من نسخة<input id="trs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>` : ""}
  <button class="btn g" id="tlo" style="width:100%;margin-top:10px;padding:16px;font-size:16px">تسجيل خروج</button>
  <div id="drw" hidden></div>
  <div class="sub" style="margin-top:12px;text-align:center;font-size:12px">${pg.ROLE() === "none" ? '<span style="opacity:.75">جاري التحقق من الصلاحية…</span>' : (window.USEREMAIL ? pg.esc(window.USEREMAIL) : '<span style="opacity:.75">بدون إيميل</span>') + (pg.ROLE() === "admin" ? " • مسؤول" : pg.ROLE() === "staff" ? " • موظف" : pg.ROLE() === "pending" ? " • موقوف" : "")}</div>
  <div class="sub" style="margin-top:6px;text-align:center;font-size:11.5px;opacity:.65">الإصدار ${pg.esc(pg.APP_VER())}</div>
  ${admin ? `<div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--bd);text-align:center"><button id="tadv" style="background:none;border:0;color:var(--mut);font:inherit;font-size:12px;padding:8px 6px;text-decoration:underline;text-underline-offset:3px">إعدادات متقدمة</button></div>` : ""}
  `);
    document.querySelectorAll("[data-th]").forEach((b) => b.onclick = () => {
      pg.setTheme(b.dataset.th);
      toolsSheet3();
    });
    if (pg.$("#de")) pg.$("#de").onclick = pg.dayEnd;
    if (pg.$("#ds")) pg.$("#ds").onclick = pg.dayStart;
    if (pg.$("#tlo")) pg.$("#tlo").onclick = () => window.__logout && window.__logout();
    if (pg.$("#tcnt")) pg.$("#tcnt").onclick = pg.countSheet;
    pg.$("#tdl").onclick = pg.daysSheet;
    if (pg.$("#tlow")) pg.$("#tlow").onclick = pg.openReorder;
    if (pg.$("#tcsv")) pg.$("#tcsv").onclick = pg.openCsv;
    if (pg.$("#tlbl")) pg.$("#tlbl").onclick = pg.openLabels;
    if (pg.$("#trep")) pg.$("#trep").onclick = pg.openReports;
    if (pg.$("#tadv")) pg.$("#tadv").onclick = pg.openAdvanced;
    if (pg.$("#tbk")) pg.$("#tbk").onclick = pg.doBackup;
    if (pg.$("#trs")) pg.$("#trs").onchange = (e) => {
      const f = e.target.files[0];
      if (f) pg.doRestore(f);
    };
  }
  return { toolsSheet: toolsSheet3 };
}

// src/screens/settings.ts
function createSettings(pg) {
  let el = null;
  let page = "";
  const role = () => pg.ROLE();
  const admin = () => role() === "admin";
  const roleLbl = () => role() === "admin" ? "مسؤول" : role() === "staff" ? "موظف" : role() === "pending" ? "موقوف" : role() === "none" ? "مش محددة" : "";
  const row = (key, title, danger = false, id = "", gear = false) => `<button class="setrow${danger ? " danger" : ""}" ${key ? `data-setrow="${key}"` : ""}${id ? ` id="${id}"` : ""}>${gear ? `<span class="setgear">${pg.ic("gear")}</span>` : ""}<span>${title}</span></button>`;
  const head = (title, back) => back ? `<div class="sethead"><button class="setback" id="setback">${pg.ic("arrow")}</button><div class="setttl">${title}</div></div>` : "";
  function listPage() {
    const n = pg.days().filter((d) => d.close).length;
    return head("الإعدادات", false) + `<div class="setlist">
        ${row("account", "الحساب")}
        ${row("data", "البيانات والتقارير")}
        ${row("theme", "المظهر")}
        ${admin() ? row("adv", "إعدادات متقدمة", false, "", true) : ""}
        ${row("out", "تسجيل خروج", true)}
      </div>
      <div class="setver">الإصدار ${pg.esc(pg.APP_VER())}</div>`;
  }
  function accountPage() {
    return head("الحساب", true) + `<div class="setwho">${pg.EMAIL() ? pg.esc(pg.EMAIL()) : "بدون إيميل"}${roleLbl() ? " • " + roleLbl() : ""}</div><div class="setlist">
        ${row("", "حفظ نسخة احتياطية", false, "setbk")}
        <label class="setrow" id="setrl" style="position:relative;display:block">استرجاع من نسخة<input id="setrs" type="file" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>
      </div>`;
  }
  function dataPage() {
    const n = pg.days().filter((d) => d.close).length;
    return head("البيانات والتقارير", true) + `<div class="setlist">
        ${admin() ? row("", "التقارير", false, "setrep") : ""}
        ${row("", "النواقص", false, "setlow")}
        ${row("", "تصدير CSV", false, "setcsv")}
        ${row("", "جرد المخزون", false, "setcnt")}
        ${row("", "ملصقات باركود", false, "setlbl")}
        ${row("", `سجل الأيام (${n})`, false, "setdays")}
      </div>`;
  }
  function themePage() {
    const t = pg.THM();
    const one = (k, lb) => `<button class="setrow${t === k ? " on" : ""}" data-setth="${k}">${lb}${t === k ? '<span class="setdot">✓</span>' : ""}</button>`;
    return head("المظهر", true) + `<div class="setlist">${one("dark", "داكن")}${one("light", "فاتح")}${one("auto", "تلقائي")}</div>`;
  }
  function advPage() {
    return head("إعدادات متقدمة", true) + `<div class="setlist">${row("", "المستخدمين والصلاحيات", false, "setusr")}</div>`;
  }
  function body() {
    return page === "account" ? accountPage() : page === "data" ? dataPage() : page === "theme" ? themePage() : page === "adv" ? advPage() : listPage();
  }
  function paint() {
    if (!el) {
      el = document.createElement("div");
      el.id = "setpg";
      el.dir = "rtl";
      el.className = "setpg";
      document.body.appendChild(el);
      el.addEventListener("click", (e) => {
        if (e.target === el) close3();
      });
      let sx = 0, sy = 0, drag = false;
      el.addEventListener("touchstart", (e) => {
        const p = el.querySelector(".setpanel");
        if (!p || !p.contains(e.target) || e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        drag = true;
      }, { passive: true });
      el.addEventListener("touchmove", (e) => {
        if (!drag || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - sx, dy2 = Math.abs(e.touches[0].clientY - sy);
        const p = el.querySelector(".setpanel");
        if (!p) return;
        if (dx > 8 && dx > dy2) {
          p.style.transition = "none";
          p.style.transform = "translateX(" + Math.min(dx, p.offsetWidth) + "px)";
        }
      }, { passive: true });
      el.addEventListener("touchend", (e) => {
        if (!drag) return;
        drag = false;
        const p = el.querySelector(".setpanel");
        if (!p) return;
        const dx = e.changedTouches[0].clientX - sx;
        p.style.transition = "";
        p.style.transform = "";
        if (dx > 70) close3();
      }, { passive: true });
    }
    el.innerHTML = `<div class="setpanel">${body()}</div>`;
    bind();
    requestAnimationFrame(() => {
      if (el) el.classList.add("in");
    });
  }
  function bind() {
    const q2 = (s) => el.querySelector(s);
    const back = q2("#setback");
    if (back) back.onclick = () => go("");
    el.querySelectorAll("[data-setrow]").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.setrow;
        if (k === "out") {
          close3();
          pg.logout();
          return;
        }
        go(k);
      };
    });
    if (q2("#setbk")) q2("#setbk").onclick = () => pg.doBackup();
    if (q2("#setrs")) q2("#setrs").onchange = (e) => {
      const f = e.target.files[0];
      if (f) pg.doRestore(f);
    };
    if (q2("#setrep")) q2("#setrep").onclick = () => {
      close3();
      pg.openReports();
    };
    if (q2("#setlow")) q2("#setlow").onclick = () => {
      close3();
      pg.openReorder();
    };
    if (q2("#setcsv")) q2("#setcsv").onclick = () => {
      close3();
      pg.openCsv();
    };
    if (q2("#setcnt")) q2("#setcnt").onclick = () => {
      close3();
      pg.countSheet();
    };
    if (q2("#setlbl")) q2("#setlbl").onclick = () => {
      close3();
      pg.openLabels();
    };
    if (q2("#setdays")) q2("#setdays").onclick = () => {
      close3();
      pg.daysSheet();
    };
    if (q2("#setusr")) q2("#setusr").onclick = () => {
      close3();
      pg.openUsers();
    };
    el.querySelectorAll("[data-setth]").forEach((b) => {
      b.onclick = () => {
        pg.setTheme(b.dataset.setth);
        paint();
      };
    });
  }
  function go(p) {
    const from = page;
    page = p;
    paint();
    pg.navPush(() => {
      page = from;
      if (el) paint();
      else close3();
    });
  }
  function openSettings2(p = "") {
    const wasOpen = !!el;
    page = p;
    paint();
    if (!wasOpen) pg.navPush(() => close3());
  }
  function close3() {
    if (!el) return;
    const node = el;
    el = null;
    page = "";
    node.classList.remove("in");
    setTimeout(() => node.remove(), 220);
    el = null;
    page = "";
  }
  return { openSettings: openSettings2, closeSettings: close3, current: () => page };
}

// src/screens/backup.ts
function createBackup(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  function daysSheet2() {
    pg.sheet(`<div class="nm" style="font-size:18px">سجل الأيام</div><div style="margin-top:10px">${pg.dayLog()}</div>${pg.days().some((d) => d.close) ? '<button class="btn r" id="clrd" style="margin-top:14px;width:100%">مسح سجل الأيام</button>' : ""}`, toolsSheet);
    document.querySelectorAll("[data-dg]").forEach((r) => r.onclick = () => pg.dayShifts(+r.dataset.dg));
    if (pg.$("#clrd")) pg.$("#clrd").onclick = () => pg.ask("تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)", "أيوه، امسح", async () => {
      await Promise.all(pg.days().filter((d) => d.close).map((d) => pg.db().collection("days").doc(d.id).delete()));
      pg.toast("اتمسح سجل الأيام");
    });
  }
  async function doBackup2() {
    let dl = null;
    try {
      dl = await window.claude.use("downloads");
    } catch (e) {
    }
    if (!dl) return pg.toast("الحفظ مش متاح هنا");
    const d = /* @__PURE__ */ new Date(), nm = "jard-almahal-backup-" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + ".json";
    pg.toast("جاري تجهيز النسخة مع الصور…");
    const urls = /* @__PURE__ */ new Set();
    [...pg.items(), ...pg.stk()].forEach((o) => [o.photo, ...o.photos || []].forEach((u) => {
      if (u && !/^data:/.test(u)) urls.add(u);
    }));
    const photos = {};
    let bad = 0;
    const ul = [...urls];
    for (let i = 0; i < ul.length; i += 6) await Promise.all(ul.slice(i, i + 6).map(async (u) => {
      try {
        const r = await Promise.race([fetch(u), new Promise((_, j) => setTimeout(() => j(0), 15e3))]);
        if (!r.ok) throw 0;
        const b = await r.blob();
        photos[u] = await new Promise((res, rej) => {
          const f = new FileReader();
          f.onload = () => res(f.result);
          f.onerror = rej;
          f.readAsDataURL(b);
        });
      } catch (e) {
        bad++;
      }
    }));
    if (bad) pg.toast(bad + " صورة ماقدرتش أحفظها (الرابط مش شغال)");
    const data = JSON.stringify({ app: "jard-almahal", v: 2, ts: Date.now(), items: pg.items(), sales: pg.sales(), stock: pg.stk(), days: pg.days(), expenses: pg.expenses(), cfg: pg.cfg().locs && pg.cfg().locs.length || pg.cfg().grps && pg.cfg().grps.length || pg.cfg().sz && pg.cfg().sz.length ? [{ id: "lists", locs: pg.cfg().locs || [], grps: pg.cfg().grps || [], hg: pg.cfg().hg || [], hl: pg.cfg().hl || [], gn: pg.cfg().gn || {}, sz: pg.cfg().sz || [] }] : [], photos });
    try {
      await dl.save({ filename: nm, data });
      pg.toast("اتحفظت النسخة");
      pg.setLastBk(Date.now());
      try {
        await pg.db().collection("cfg").doc("backup").set({ ts: pg.lastBk() });
      } catch (e2) {
      }
    } catch (e) {
      pg.toast(e && e.code === "declined" ? "اتلغى الحفظ" : "الحفظ فشل، جرب تاني");
    }
  }
  async function fixPhotos2(P, L) {
    const ks = Object.keys(P || {});
    if (!ks.length) return;
    pg.toast("جاري استرجاع الصور…");
    const map = {}, blobOf = (du) => {
      const [h, b] = du.split(","), m = (h.match(/:(.*?);/) || [])[1] || "image/jpeg", s = atob(b), a = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return new Blob([a], { type: m });
    };
    const small = (du) => new Promise((r) => {
      const im = new Image();
      im.onerror = () => r(du);
      im.onload = () => {
        const k = Math.min(1, 360 / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        r(c.toDataURL("image/jpeg", 0.7));
      };
      im.src = du;
    });
    let as = null;
    if (navigator.onLine) {
      try {
        as = await Promise.race([window.claude.use("assets"), new Promise((r) => setTimeout(() => r(null), 6e3))]);
      } catch (e) {
      }
    }
    for (let i = 0; i < ks.length; i += 4) await Promise.all(ks.slice(i, i + 4).map(async (u) => {
      try {
        if (navigator.onLine) {
          const r = await Promise.race([fetch(u), new Promise((_, j) => setTimeout(() => j(0), 8e3))]);
          if (r.ok) {
            map[u] = u;
            return;
          }
        }
      } catch (e) {
      }
      try {
        if (as) {
          const r = await Promise.race([as.upload(blobOf(P[u])), new Promise((_, j) => setTimeout(() => j(0), 12e3))]);
          if (r && r.url) {
            map[u] = r.url;
            return;
          }
        }
      } catch (e) {
      }
      map[u] = await small(P[u]);
    }));
    L.forEach(([c, o]) => {
      if (c !== "items" && c !== "stock") return;
      if (o.photo && map[o.photo]) o.photo = map[o.photo];
      if (Array.isArray(o.photos)) o.photos = o.photos.map((u) => map[u] || u);
    });
  }
  function doRestore2(f) {
    const fr = new FileReader();
    fr.onerror = () => pg.toast("الملف مش بيتقري");
    fr.onload = () => {
      let d;
      try {
        d = JSON.parse(fr.result);
      } catch (e) {
        return pg.toast("الملف مش نسخة صحيحة");
      }
      if (!d || d.app !== "jard-almahal" || d.v !== 1 && d.v !== 2) return pg.toast("الملف مش نسخة من إدارة المتجر");
      const L = [["items", d.items], ["sales", d.sales], ["stock", d.stock], ["days", d.days], ["expenses", d.expenses], ["cfg", d.cfg]].flatMap(([c, a]) => Array.isArray(a) ? a.filter((o) => o && o.id).map((o) => [c, o]) : []);
      if (!L.length) return pg.toast("النسخة فاضية");
      pg.ask("هترجع " + L.length + " سجل من نسخة " + pg.dy(d.ts) + ". اللي بنفس الرقم هيتبدل بالقديم، واللي مش في النسخة هيفضل زي ما هو.", "أيوه، استرجع", async () => {
        await fixPhotos2(d.photos, L);
        for (let i = 0; i < L.length; i += 25) await Promise.all(L.slice(i, i + 25).map(([c, o]) => {
          const { id, ...r } = o;
          if (c === "cfg") {
            const cur = pg.cfg().grps || [], m = { locs: [.../* @__PURE__ */ new Set([...pg.cfg().locs || [], ...r.locs || []])], grps: [...cur, ...(r.grps || []).filter((g) => !cur.some((x) => x.k === g.k))] };
            return pg.db().collection("cfg").doc(id).set(m);
          }
          return pg.db().collection(c).doc(id).set(r);
        }));
        pg.toast("اترجعت النسخة");
      });
    };
    fr.readAsText(f);
  }
  return { daysSheet: daysSheet2, doBackup: doBackup2, doRestore: doRestore2, fixPhotos: fixPhotos2 };
}

// src/screens/seed.ts
function createSeed(pg) {
  const SEED_TAG = "demo-seed-1";
  const SEED_HEX = {
    "أبيض": "#f0f0f0",
    "أسود": "#23232b",
    "رمادي": "#9aa0a6",
    "أزرق": "#2f5fa8",
    "أزرق فاتح": "#6fa8dc",
    "أحمر": "#c0392b",
    "بيج": "#d8c9a3",
    "كحلي": "#22314f",
    "موف": "#a4417a",
    "أصفر": "#e8c33a",
    "أخضر": "#2f7d6b",
    "وردي": "#d97ba0"
  };
  const SEED_SPEC = [
    {
      n: "تيشيرت قطن رجالي",
      cat: "تيشيرتات",
      code: "TS101",
      price: 250,
      cost: 150,
      loc: "أ",
      cols: ["أبيض", "أسود", "رمادي"],
      sizes: ["M", "L", "XL", "XXL"],
      grid: [[6, 4, 2], [5, 3, 1], [3, 2, 0], [0, 0, 0]]
    },
    {
      n: "بنطلون جينز",
      cat: "بناطيل",
      code: "JN201",
      price: 480,
      cost: 300,
      loc: "ب",
      cols: ["أزرق", "أسود"],
      sizes: ["40", "42", "44", "46"],
      grid: [[4, 3], [5, 2], [2, 1], [0, 0]]
    },
    {
      n: "فستان سواريه",
      cat: "فساتين",
      code: "DR301",
      price: 1200,
      cost: 700,
      loc: "ج",
      cols: ["أحمر"],
      sizes: ["S", "M", "L"],
      grid: [[2], [1], [0]],
      prPerSize: true
    },
    {
      n: "جاكيت شتوي",
      cat: "جاكيتات",
      code: "JK401",
      price: 850,
      cost: 520,
      loc: "أ",
      cols: ["بيج", "أسود"],
      sizes: ["L", "XL", "XXL"],
      grid: [[3, 2], [2, 1], [0, 0]]
    },
    {
      n: "جيبة بليسيه",
      cat: "جيبات",
      code: "SK501",
      price: 390,
      cost: 210,
      loc: "ب",
      cols: ["أسود", "بيج"],
      sizes: ["S", "M", "L"],
      grid: [[4, 2], [3, 1], [0, 0]]
    },
    {
      n: "قميص كلاسيك",
      cat: "قمصان",
      code: "SH601",
      price: 320,
      cost: 180,
      loc: "أ",
      cols: ["أبيض", "أزرق فاتح"],
      sizes: ["M", "L", "XL"],
      grid: [[5, 3], [4, 2], [1, 0]],
      prPerSize: true
    },
    {
      n: "تيشيرت أطفال",
      cat: "تيشيرتات",
      code: "KD701",
      price: 150,
      cost: 80,
      loc: "ت",
      cols: ["موف", "أصفر"],
      sizes: ["4-5 سنين", "6-7 سنين"],
      grid: [[8, 5], [4, 2]],
      age: true
    },
    {
      n: "طقم رياضي",
      cat: "أطقم",
      code: "TR801",
      price: 700,
      cost: 430,
      loc: "ب",
      cols: ["كحلي"],
      sizes: ["ONE"],
      grid: [[0]]
    }
  ];
  function seedShape(x, cat) {
    x.beginPath();
    if (cat === "بناطيل") {
      x.moveTo(116, 74);
      x.lineTo(204, 74);
      x.lineTo(208, 104);
      x.lineTo(198, 258);
      x.lineTo(166, 258);
      x.lineTo(160, 150);
      x.lineTo(154, 258);
      x.lineTo(122, 258);
      x.lineTo(112, 104);
      x.closePath();
    } else if (cat === "فساتين") {
      x.moveTo(122, 74);
      x.quadraticCurveTo(160, 92, 198, 74);
      x.lineTo(214, 110);
      x.quadraticCurveTo(252, 190, 250, 252);
      x.lineTo(70, 252);
      x.quadraticCurveTo(68, 190, 106, 110);
      x.closePath();
    } else if (cat === "جيبات") {
      x.moveTo(124, 84);
      x.lineTo(196, 84);
      x.lineTo(240, 244);
      x.lineTo(80, 244);
      x.closePath();
    } else {
      x.moveTo(120, 74);
      x.lineTo(200, 74);
      x.lineTo(248, 108);
      x.lineTo(230, 152);
      x.lineTo(206, 140);
      x.lineTo(206, 254);
      x.lineTo(114, 254);
      x.lineTo(114, 140);
      x.lineTo(90, 152);
      x.lineTo(72, 108);
      x.closePath();
    }
  }
  function seedPhoto(sp) {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 320;
    const x = c.getContext("2d");
    x.fillStyle = "#f4f1ea";
    x.fillRect(0, 0, 320, 320);
    x.strokeStyle = "rgba(0,0,0,.10)";
    x.lineWidth = 2;
    x.strokeRect(6, 6, 308, 308);
    x.fillStyle = SEED_HEX[sp.cols[0]] || "#6c63ff";
    x.strokeStyle = "rgba(0,0,0,.28)";
    x.lineWidth = 3;
    x.lineJoin = "round";
    seedShape(x, sp.cat);
    x.fill();
    x.stroke();
    if (sp.cat !== "بناطيل" && sp.cat !== "جيبات" && sp.cat !== "فساتين") {
      x.fillStyle = "#f4f1ea";
      x.beginPath();
      x.arc(160, 74, 26, 0, Math.PI);
      x.fill();
    }
    if (sp.cols.length > 1) {
      x.fillStyle = SEED_HEX[sp.cols[1]] || "rgba(0,0,0,.25)";
      x.globalAlpha = 0.85;
      x.fillRect(114, 226, 92, 14);
      x.globalAlpha = 1;
    }
    x.direction = "rtl";
    x.textAlign = "center";
    x.fillStyle = "#2a2a33";
    let fs = 21;
    do {
      x.font = "bold " + fs + "px system-ui,-apple-system,sans-serif";
      fs -= 1;
    } while (x.measureText(sp.n).width > 280 && fs > 12);
    x.fillText(sp.n, 160, 284);
    return c.toDataURL("image/jpeg", 0.7);
  }
  function seedDoc(sp) {
    const cols = sp.cols || [], grid2 = sp.grid || [];
    const sizes = (sp.sizes || []).map((s, si) => {
      const row = { s, t: sp.age ? "age" : "size" };
      if (sp.prPerSize) row.pr = Math.round(sp.price * (1 + 0.06 * si) / 5) * 5;
      const cq = cols.map((c, ci) => ({ c, q: grid2[si] && +grid2[si][ci] || 0 }));
      if (cq.length) {
        row.cq = cq;
        row.q = cq.reduce((a, e) => a + e.q, 0);
      } else row.q = grid2[si] && +grid2[si][0] || 0;
      return row;
    });
    const photo = seedPhoto(sp);
    return {
      name: sp.n,
      code: sp.code,
      cat: sp.cat,
      color: cols.join("، "),
      price: sp.price,
      cost: sp.cost,
      photo,
      photos: [photo],
      sizes,
      loc: sp.loc || "",
      grp: "",
      seed: SEED_TAG,
      ts: Date.now()
    };
  }
  function seedAsk(title, body, okText) {
    return new Promise((res) => {
      try {
        const o = document.getElementById("seedask");
        if (o) o.remove();
      } catch (e) {
      }
      const ov = document.createElement("div");
      ov.id = "seedask";
      ov.style.cssText = "position:fixed;inset:0;z-index:1006;background:rgba(7,7,12,.9);color:#efeef8;display:flex;align-items:center;justify-content:center;padding:22px;direction:rtl;font-family:inherit";
      const w = document.createElement("div");
      w.style.cssText = "width:100%;max-width:340px;background:#12121c;border:1px solid #252437;border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;text-align:center";
      const h = document.createElement("div");
      h.style.cssText = "font-size:17px;font-weight:800";
      h.textContent = title;
      const p = document.createElement("div");
      p.style.cssText = "font-size:13px;line-height:1.9;color:#c9c7dd";
      p.textContent = body;
      const b1 = document.createElement("button");
      b1.textContent = okText;
      b1.id = "seedok";
      b1.style.cssText = "border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:14px;font:inherit;font-weight:800;font-size:15px";
      const b2 = document.createElement("button");
      b2.textContent = "إلغاء";
      b2.id = "seedno";
      b2.style.cssText = "border:1px solid #252437;background:none;color:#8f8ea8;border-radius:12px;padding:12px;font:inherit";
      b1.onclick = () => {
        ov.remove();
        res(true);
      };
      b2.onclick = () => {
        ov.remove();
        res(false);
      };
      w.appendChild(h);
      w.appendChild(p);
      w.appendChild(b1);
      w.appendChild(b2);
      ov.appendChild(w);
      document.body.appendChild(ov);
    });
  }
  async function seedCreate2() {
    if (pg.ROLE() !== "admin") return pg.toast("لصاحب المحل بس");
    const fs = window.__rawFs && window.__rawFs();
    if (!fs) return pg.toast("مفيش اتصال بقاعدة البيانات");
    const yes = await seedAsk("بيانات تجريبية؟", "هيتعمل " + SEED_SPEC.length + " قطعة بصور وأسعار وكميات، ومتعلّمة بعلامة خاصة عشان تمسحها لوحدها بعدين.");
    if (!yes) return;
    pg.toast("جاري إنشاء البيانات…");
    let made = 0, failed = 0;
    for (const sp of SEED_SPEC) {
      try {
        await fs.collection("items").doc(uid("i")).set(seedDoc(sp));
        made++;
      } catch (e) {
        failed++;
      }
    }
    if (failed) pg.toast("اتعملت " + made + " قطعة، و" + failed + " فشلت");
    else pg.toast("اتعملت " + made + " قطعة تجريبية");
  }
  async function seedClear2() {
    if (pg.ROLE() !== "admin") return pg.toast("لصاحب المحل بس");
    const fs = window.__rawFs && window.__rawFs();
    if (!fs) return pg.toast("مفيش اتصال بقاعدة البيانات");
    let mine = [];
    try {
      const s = await fs.collection("items").get();
      mine = s.docs.filter((d) => (d.data() || {}).seed === SEED_TAG);
    } catch (e) {
      return pg.toast("مش قادر أقرأ القطع");
    }
    if (!mine.length) return pg.toast("مفيش بيانات تجريبية");
    const yes = await seedAsk("مسح البيانات التجريبية؟", "هيتشال " + mine.length + " قطعة ات عملت من الزرار ده. أي قطعة تانية مش هتتأثر.");
    if (!yes) return;
    let gone = 0, failed = 0;
    for (const d of mine) {
      if ((d.data() || {}).seed !== SEED_TAG) continue;
      try {
        await fs.collection("items").doc(d.id).delete();
        gone++;
      } catch (e) {
        failed++;
      }
    }
    if (failed) pg.toast("اتمسحت " + gone + " قطعة، و" + failed + " فشلت");
    else pg.toast("اتمسحت " + gone + " قطعة تجريبية");
  }
  return { seedCreate: seedCreate2, seedClear: seedClear2, SEED_TAG };
}

// src/screens/reports.ts
function createReports(pg) {
  const sheet2 = pg.sheet;
  const $3 = pg.$;
  const MON = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  let repR = "month", repM = null;
  function repRange2() {
    const now = /* @__PURE__ */ new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (repR === "today") return { from: d0.getTime(), to: Infinity, label: "النهارده " + d0.getDate() + "/" + (d0.getMonth() + 1) };
    if (repR === "week") {
      const a = new Date(d0);
      a.setDate(a.getDate() - 6);
      return { from: a.getTime(), to: Infinity, label: "آخر 7 أيام" };
    }
    if (repR === "month") {
      if (repM) {
        const [y, m] = repM.split("-").map(Number);
        return { from: new Date(y, m - 1, 1).getTime(), to: new Date(y, m, 1).getTime(), label: MON[m - 1] + " " + y };
      }
      return { from: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), to: Infinity, label: MON[now.getMonth()] + " " + now.getFullYear() };
    }
    if (repR === "year") return { from: new Date(now.getFullYear(), 0, 1).getTime(), to: Infinity, label: "سنة " + now.getFullYear() };
    return { from: 0, to: Infinity, label: "كل الفترات" };
  }
  function repCalc2(from, to) {
    const inR = (t) => t >= from && t < to;
    const S = pg.sales().filter((s) => inR(s.ts)), RT = pg.sales().filter((s) => s.ret && inR(s.ret)), K = S.filter((s) => !s.ret);
    const gross = S.reduce((a, s) => a + (+s.price || 0), 0), refund = RT.reduce((a, s) => a + (+s.refund || 0), 0), net = gross - refund;
    const disc = K.reduce((a, s) => a + ((+s.list || 0) - (+s.price || 0)), 0);
    const exL = pg.expenses().filter((e) => inR(e.ts)), ex = exL.reduce((a, e) => a + (+e.amount || 0), 0);
    const itemsM = /* @__PURE__ */ new Map();
    let cogs = 0, noCostU = 0;
    S.forEach((s) => {
      const k = s.itemId || "n:" + (s.name || "");
      let o = itemsM.get(k);
      if (!o) {
        o = { id: k, name: s.name || "", code: s.code || "", units: 0, unitsNet: 0, rev: 0, cost: 0, noCost: 0 };
        itemsM.set(k, o);
      }
      o.units++;
      o.rev += (+s.price || 0) - (+s.refund || 0);
      if (!s.ret) {
        o.unitsNet++;
        const c = pg.costOf(s);
        if (c == null) {
          o.noCost++;
          noCostU++;
        } else {
          o.cost += c;
          cogs += c;
        }
      }
    });
    const bySize = /* @__PURE__ */ new Map(), byColor = /* @__PURE__ */ new Map();
    S.forEach((s) => {
      if (s.ret) return;
      const sk = s.size ? pg.szS(s.st || "size", s.size) : "—";
      const a = bySize.get(sk) || { n: 0, rev: 0 };
      a.n++;
      a.rev += +s.price || 0;
      bySize.set(sk, a);
      const ck = s.color || "—";
      const b = byColor.get(ck) || { n: 0, rev: 0 };
      b.n++;
      b.rev += +s.price || 0;
      byColor.set(ck, b);
    });
    return {
      S,
      K,
      RT,
      gross,
      refund,
      net,
      disc,
      ex,
      exL,
      orders: new Set(S.map(pg.okey)).size,
      pieces: K.length,
      itemsM,
      profit: net - cogs,
      cogs,
      noCostU,
      bySize,
      byColor
    };
  }
  function repBuckets2(from, to) {
    const now = Date.now(), endMs = to === Infinity ? now : to - 1;
    let startMs = from;
    if (!startMs) {
      let m = Infinity;
      [...pg.sales().map((s) => s.ts), ...pg.expenses().map((e) => e.ts)].forEach((t) => {
        if (t < m) m = t;
      });
      startMs = m === Infinity ? now : m;
    }
    const daily = endMs - startMs <= 92 * 864e5, out = [];
    if (daily) {
      const d = new Date(startMs);
      d.setHours(0, 0, 0, 0);
      while (d.getTime() <= endMs) {
        const b = new Date(d);
        b.setDate(b.getDate() + 1);
        out.push({ from: d.getTime(), to: b.getTime(), label: d.getDate() + "/" + (d.getMonth() + 1) });
        d.setDate(d.getDate() + 1);
      }
    } else {
      const d = new Date(startMs);
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      while (d.getTime() <= endMs) {
        const b = new Date(d.getFullYear(), d.getMonth() + 1, 1);
        out.push({ from: d.getTime(), to: b.getTime(), label: MON[d.getMonth()] + " " + String(d.getFullYear()).slice(2) });
        d.setMonth(d.getMonth() + 1);
      }
    }
    return out.slice(-26);
  }
  function repBar2(rows) {
    const mx = Math.max(1, ...rows.map((r) => Math.max(r.sales, r.ex)));
    return `<div style="display:flex;align-items:flex-end;gap:4px;height:96px;margin:10px 0 4px;padding:0 2px">${rows.map((r) => {
      const hs = Math.max(1, Math.round(r.sales / mx * 84)), he = Math.max(1, Math.round(r.ex / mx * 84));
      return `<div style="flex:1;min-width:0;display:flex;align-items:flex-end;gap:1px;height:100%" title="${pg.esc(r.label)} — بيع ${N(r.sales)} / مصاريف ${N(r.ex)}">
      <div style="flex:1;height:${hs}px;background:var(--ac);border-radius:2px 2px 0 0"></div>
      <div style="flex:1;height:${he}px;background:var(--amb);border-radius:2px 2px 0 0;opacity:.85"></div></div>`;
    }).join("")}</div>
  <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--mut)"><span>${pg.esc(rows[0] ? rows[0].label : "")}</span><span>${pg.esc(rows[rows.length - 1] ? rows[rows.length - 1].label : "")}</span></div>
  <div class="sub" style="font-size:11px;margin-top:2px"><span style="color:var(--ac)">■</span> مبيعات &nbsp; <span style="color:var(--amb)">■</span> مصاريف</div>`;
  }
  function openReports2() {
    const R = repRange2(), d = repCalc2(R.from, R.to), bk = repBuckets2(R.from, R.to);
    const rows = bk.map((b) => {
      const s = repCalc2(b.from, b.to);
      return { label: b.label, sales: s.net, ex: s.ex, orders: s.orders, pieces: s.pieces, profit: s.profit, gross: s.gross, refund: s.refund };
    });
    const mv = [...d.itemsM.values()].sort((a, b) => b.unitsNet - a.unitsNet);
    const best = mv.slice(0, 8), slowAll = pg.items().map((it) => {
      const o = d.itemsM.get(it.id) || { unitsNet: 0, rev: 0, cost: 0, noCost: 0 };
      const last = pg.sales().filter((s) => s.itemId === it.id && !s.ret).reduce((a, s) => Math.max(a, s.ts), 0);
      return { name: it.name, id: it.id, units: o.unitsNet, last };
    }).sort((a, b) => a.units - b.units || a.last - b.last).slice(0, 8);
    const prof = [...d.itemsM.values()].map((o) => ({ ...o, profit: o.rev - o.cost })).sort((a, b) => b.profit - a.profit);
    const sizes = [...d.bySize].sort((a, b) => b[1].n - a[1].n).slice(0, 8), colors = [...d.byColor].sort((a, b) => b[1].n - a[1].n).slice(0, 8);
    const margin = d.net > 0 ? Math.round(d.profit / d.net * 1e3) / 10 : 0;
    const prevM = () => {
      const b = repM ? /* @__PURE__ */ new Date(repM + "-01") : /* @__PURE__ */ new Date();
      const x = new Date(b.getFullYear(), b.getMonth() - 1, 1);
      return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0");
    };
    const nextM = () => {
      const b = repM ? /* @__PURE__ */ new Date(repM + "-01") : /* @__PURE__ */ new Date();
      const x = new Date(b.getFullYear(), b.getMonth() + 1, 1);
      return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0");
    };
    const kv = (a, b) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid var(--bd);font-size:13px"><span class="mut">${a}</span><b style="white-space:nowrap">${b}</b></div>`;
    pg.sheet(`<div class="nm" style="font-size:18px">التقارير</div>
  ${pg.PROFIT_ON() ? `<div style="background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:8px;font-size:12.5px;line-height:1.9">
    <div><b>ربح القطعة</b> = سعر البيع − سعر الشراء</div>
    <div><b>ربح البضاعة</b> = مجموع أرباح القطع اللي اتباعت</div>
    <div><b>صافي الشهر</b> = مجموع الأرباح − المصاريف</div>
  </div>` : ""}
  <div class="chips" style="padding:8px 0 4px">${[["today", "النهارده"], ["week", "آخر 7 أيام"], ["month", "بالشهر"], ["year", "السنة"], ["all", "الكل"]].map(([k, l]) => `<button class="chip ${repR === k ? "on" : ""}" data-rr="${k}">${l}</button>`).join("")}</div>
  ${repR === "month" ? `<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px"><button class="chip" id="rmp">›</button><b class="grow" style="text-align:center">${pg.esc(R.label)}</b><button class="chip" id="rmn">‹</button><button class="chip" id="rmall">الشهر الحالي</button></div>` : `<div class="sub" style="margin-bottom:8px">${pg.esc(R.label)}</div>`}
  <div class="sum">
    <div class="sc bl">صافي المبيعات<b>${N(d.net)} ج</b><span class="dis" style="display:block;font-size:12px">خصم ${N(d.disc)} • مرتجع ${N(d.refund)}</span></div>
    <div class="sc or">المصاريف<b>${N(d.ex)} ج</b></div>
    ${pg.PROFIT_ON() ? `<div class="sc ${d.profit - d.ex >= 0 ? "gr" : "ro"} big">صافي الربح بعد المصاريف<b>${N(d.profit - d.ex)} ج</b>
      <div class="cw"><div class="r"><span>ربح البضاعة</span><b>${N(d.profit)} ج</b></div><div class="r"><span>النسبة</span><b>${margin}%</b></div></div></div>` : `<div class="sc big">الصافي بعد المصاريف<b>${N(d.net - d.ex)} ج</b></div>`}
    <div class="sc">عدد الأوردرات<b>${d.orders}</b></div>
    <div class="sc">عدد القطع<b>${d.pieces}</b></div>
  </div>
  ${pg.PROFIT_ON() && d.noCostU ? `<div class="dis" style="margin:-4px 2px 10px;font-size:12px">${d.noCostU} قطعة من غير سعر شراء مش داخلة في ربح البضاعة</div>` : ""}
  <label>مبيعات ومصاريف ${rows.length > 1 && rows.length <= 26 ? "(" + rows[0].label + " → " + rows[rows.length - 1].label + ")" : ""}</label>
  ${repBar2(rows)}
  <div style="overflow:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
    <tr style="color:var(--mut)"><th style="text-align:start;padding:4px">الفترة</th><th style="padding:4px">قطع</th><th style="padding:4px">مبيعات</th>${pg.PROFIT_ON() ? '<th style="padding:4px">ربح البضاعة</th>' : ""}<th style="padding:4px">مصاريف</th>${pg.PROFIT_ON() ? '<th style="padding:4px">الصافي</th>' : ""}</tr>
    ${rows.map((r) => `<tr style="border-top:1px solid var(--bd)"><td style="padding:4px;white-space:nowrap">${pg.esc(r.label)}</td><td style="padding:4px;text-align:center">${r.pieces}</td><td style="padding:4px;text-align:center">${N(r.sales)}</td>${pg.PROFIT_ON() ? `<td style="padding:4px;text-align:center;color:var(--ok)">${N(r.profit)}</td>` : ""}<td style="padding:4px;text-align:center;color:var(--amb)">${N(r.ex)}</td>${pg.PROFIT_ON() ? `<td style="padding:4px;text-align:center;color:${r.profit - r.ex >= 0 ? "var(--ok)" : "var(--red)"}">${N(r.profit - r.ex)}</td>` : ""}</tr>`).join("")}
  </table></div>
  <label>أكتر حاجة بتتباع (بالعدد)</label>
  ${best.length ? best.map((o) => kv(pg.esc(o.name) + (o.code ? " • " + pg.esc(o.code) : ""), o.unitsNet + " قطعة • " + (pg.PROFIT_ON() ? "ربح " + N(o.rev - o.cost) : "إيراد " + N(o.rev)) + " ج")).join("") : '<div class="empty">مفيش مبيعات في الفترة</div>'}
  <label>أبطأ حاجة بتتحرك</label>
  ${slowAll.map((o) => kv(pg.esc(o.name), o.units + " قطعة" + (o.last ? " • آخر بيع " + csvDay(o.last) : " • مبيعتش خالص"))).join("")}
  <label>المقاسات الأكتر مبيعًا</label>
  ${sizes.length ? sizes.map(([k, v]) => kv(pg.esc(k), v.n + " قطعة • " + N(v.rev) + " ج")).join("") : '<div class="empty">—</div>'}
  <label>الألوان الأكتر مبيعًا</label>
  ${colors.length ? colors.map(([k, v]) => kv(pg.esc(k), v.n + " قطعة • " + N(v.rev) + " ج")).join("") : '<div class="empty">—</div>'}
  ${pg.PROFIT_ON() ? `<label>الربح لكل قطعة (ربح القطعة = بيع − شراء)</label>
  ${prof.length ? prof.slice(0, 15).map((o) => {
      const u = o.unitsNet ? Math.round((o.rev - o.cost) / o.unitsNet * 100) / 100 : 0;
      return kv(pg.esc(o.name), "ربح القطعة " + N(u) + " ج • الإجمالي " + N(o.rev - o.cost) + " ج" + (o.noCost ? " ⚠" : "") + " • " + o.unitsNet + " قطعة");
    }).join("") : '<div class="empty">—</div>'}
  ${prof.length > 15 ? `<div class="sub" style="font-size:12px;margin-top:4px">… و${prof.length - 15} قطعة تانية في ملف CSV</div>` : ""}` : ""}
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="rexp">تصدير التقرير CSV</button><button class="btn g" id="rcpy">نسخ الملخص</button></div>`, pg.toolsSheet, 1);
    document.querySelectorAll("[data-rr]").forEach((b) => b.onclick = () => {
      repR = b.dataset.rr;
      repM = null;
      openReports2();
    });
    if ($3("#rmp")) $3("#rmp").onclick = () => {
      repM = prevM();
      openReports2();
    };
    if ($3("#rmn")) $3("#rmn").onclick = () => {
      repM = nextM();
      openReports2();
    };
    if ($3("#rmall")) $3("#rmall").onclick = () => {
      repM = null;
      openReports2();
    };
    $3("#rcpy").onclick = () => pg.copyTxt(["تقرير " + R.label, "صافي المبيعات: " + N(d.net) + " ج", "المرتجع: " + N(d.refund) + " ج", "المصاريف: " + N(d.ex) + " ج", ...pg.PROFIT_ON() ? ["ربح البضاعة: " + N(d.profit) + " ج", "الصافي بعد المصاريف: " + N(d.profit - d.ex) + " ج"] : ["الصافي بعد المصاريف: " + N(d.net - d.ex) + " ج"], "أوردرات: " + d.orders + " • قطع: " + d.pieces, "أكتر مقاس: " + (sizes[0] ? sizes[0][0] + " (" + sizes[0][1].n + ")" : "—"), "أكتر لون: " + (colors[0] ? colors[0][0] + " (" + colors[0][1].n + ")" : "—")].join("\n"));
    $3("#rexp").onclick = () => {
      const out = [
        ["تقرير " + R.label],
        [],
        ["صافي المبيعات", d.net],
        ["المرتجع", d.refund],
        ["الخصم", d.disc],
        ["المصاريف", d.ex]
      ];
      if (pg.PROFIT_ON()) out.push(["ربح البضاعة", d.profit], ["الصافي بعد المصاريف", d.profit - d.ex]);
      else out.push(["الصافي بعد المصاريف", d.net - d.ex]);
      out.push(["أوردرات", d.orders], ["قطع", d.pieces], []);
      out.push(pg.PROFIT_ON() ? ["الفترة", "أوردرات", "قطع", "مبيعات", "مصاريف", "ربح"] : ["الفترة", "أوردرات", "قطع", "مبيعات", "مصاريف"]);
      rows.forEach((r) => out.push(pg.PROFIT_ON() ? [r.label, r.orders, r.pieces, r.sales, r.ex, r.profit - r.ex] : [r.label, r.orders, r.pieces, r.sales, r.ex]));
      if (pg.PROFIT_ON()) out.push([], ["القطعة", "قطع", "إيراد", "تكلفة", "ربح"], ...prof.map((o) => [o.name, o.unitsNet, o.rev, o.cost, o.rev - o.cost]));
      out.push(
        [],
        ["المقاس", "قطع", "إيراد"],
        ...sizes.map(([k, v]) => [k, v.n, v.rev]),
        [],
        ["اللون", "قطع", "إيراد"],
        ...colors.map(([k, v]) => [k, v.n, v.rev]),
        [],
        ["أبطأ القطع", "قطع", "آخر بيع"],
        ...slowAll.map((o) => [o.name, o.units, o.last ? csvDay(o.last) : "—"])
      );
      pg.downloadCSV("jard-report-" + csvDay(Date.now()) + ".csv", out);
    };
  }
  return { openReports: openReports2, repCalc: repCalc2, repBuckets: repBuckets2, repBar: repBar2, repRange: repRange2 };
}

// src/screens/barcode.ts
function createBarcode(pg) {
  const sheet2 = pg.sheet;
  const $3 = pg.$;
  const C128 = ["11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100", "10011001000", "10011000100", "10001100100", "11001001000", "11001000100", "11000100100", "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110", "11001110010", "11001011100", "11001001110", "11011100100", "11001110100", "11101101110", "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010", "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110", "10110001000", "10001101000", "10001100010", "11010001000", "11000101000", "11000100010", "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110", "11101110110", "11010001110", "11000101110", "11011101000", "11011100010", "11011101110", "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010", "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000", "10010000110", "10000101100", "10000100110", "10110010000", "10110000100", "10011010000", "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010", "11000010100", "10001111010", "10100111100", "10010111100", "10010011110", "10111100100", "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110", "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000", "10111100010", "11110101000", "11110100010", "10111011110", "10111101110", "11101011110", "11110101110", "11010000100", "11010010000", "11010011100", "1100011101011"];
  function code1282(str) {
    const s = String(str || "").replace(/[^\x20-\x7E]/g, "");
    if (!s) return "";
    let out = C128[104], sum = 104;
    for (let i = 0; i < s.length; i++) {
      const v = s.charCodeAt(i) - 32;
      out += C128[v];
      sum += v * (i + 1);
    }
    return out + C128[sum % 103] + C128[106];
  }
  function drawBarcode2(cv, text, opt) {
    opt = opt || {};
    const pat = code1282(text);
    if (!pat) {
      cv.width = cv.height = 1;
      return;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = opt.w || 240, H = opt.h || 54, txtH = opt.text === false ? 0 : 11;
    const mods = pat.length + 16, mw = Math.max(1, Math.floor(W / mods)), bw = mods * mw;
    cv.width = Math.round(bw * dpr);
    cv.height = Math.round((H + txtH) * dpr);
    cv.style.width = bw + "px";
    cv.style.height = H + txtH + "px";
    cv.style.display = "block";
    const g = cv.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#fff";
    g.fillRect(0, 0, bw, H + txtH);
    g.fillStyle = "#000";
    for (let i = 0; i < pat.length; i++) if (pat[i] === "1") g.fillRect((8 + i) * mw, 0, mw, H);
    if (txtH) {
      g.font = "bold 9px ui-monospace,monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, bw / 2, H + txtH / 2);
    }
  }
  const B32 = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const b32n = (n, len) => {
    let s = "";
    for (let i = 0; i < len; i++) {
      s = B32[n % 32] + s;
      n = Math.floor(n / 32);
    }
    return s;
  };
  function genBase2(it) {
    let h = 2166136261;
    const src = String(it.id || "") + "|" + String(it.name || "");
    for (let i = 0; i < src.length; i++) {
      h ^= src.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "J" + b32n(h >>> 0, 4);
  }
  const genTail2 = () => b32n(Math.floor(Math.random() * 1024), 2);
  function variantCodes2(it) {
    const out = [];
    (it.sizes || []).forEach((x, si) => {
      if (x.cq && x.cq.length) x.cq.forEach((e, ci) => out.push({ si, ci, c: e.c, bc: e.bc || "", size: x, label: pg.szT(x) + (e.c ? " • " + e.c : ""), q: e.q }));
      else out.push({ si, ci: -1, c: "", bc: x.bc || "", size: x, label: pg.szT(x), q: +x.q || 0 });
    });
    return out;
  }
  async function ensureCodes2(it) {
    if (!it) return null;
    const bc = it.bc || genBase2(it);
    let changed = !it.bc;
    const sz = JSON.parse(JSON.stringify(it.sizes || []));
    sz.forEach((x, si) => {
      if (x.cq && x.cq.length) {
        x.cq.forEach((e) => {
          if (!e.bc) {
            e.bc = bc + "-" + (si + 1) + "-" + genTail2();
            changed = true;
          }
        });
      } else if (!x.bc) {
        x.bc = bc + "-" + (si + 1);
        changed = true;
      }
    });
    if (changed && pg.db()) {
      try {
        await pg.db().collection("items").doc(it.id).update({ bc, sizes: sz });
      } catch (e) {
      }
    }
    return { bc, sizes: sz, changed };
  }
  function findByCode2(code) {
    const c = pg.normCode(code).toUpperCase();
    if (!c) return null;
    for (const it of pg.items()) for (const v of variantCodes2(it))
      if (v.bc && v.bc.toUpperCase() === c) return { it, si: v.si, ci: v.ci, c: v.c };
    for (const it of pg.items()) {
      if (it.bc && it.bc.toUpperCase() === c) return { it, si: -1, ci: -1, c: "" };
      if (it.code && pg.normCode(it.code).toUpperCase() === c) return { it, si: -1, ci: -1, c: "" };
    }
    return null;
  }
  function printCSS2() {
    if (document.getElementById("lblcss")) return;
    const st = document.createElement("style");
    st.id = "lblcss";
    st.textContent = "#lblprint{display:none}@media print{body *{visibility:hidden!important}#lblprint,#lblprint *{visibility:visible!important}#lblprint{display:grid!important;position:absolute;inset:0;grid-template-columns:repeat(3,1fr);gap:3mm;padding:6mm;background:#fff}.lbl{border:1px dashed #bbb;border-radius:2mm;padding:2mm;text-align:center;break-inside:avoid;color:#000;font-family:system-ui,sans-serif;background:#fff}.lbl .n{font-size:8pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lbl .s{font-size:7pt;color:#333}.lbl .p{font-size:9pt;font-weight:800}.lbl canvas{max-width:100%;height:auto}#lblprint .lbl,#lblprint .lbl *{color:#000!important}#lblprint .lbl{border:1px solid #e3e3e3;border-radius:2px}@page{size:A4;margin:0}}";
    document.head.appendChild(st);
  }
  let LBL_SCOPE = "all";
  function openLabels2() {
    printCSS2();
    const lowIds = pg.lowRows().map((r) => r.it.id);
    const list = () => LBL_SCOPE === "low" ? pg.items().filter((i) => lowIds.includes(i.id)) : LBL_SCOPE === "filtered" ? pg.items().filter((i) => pg.matchesF(i) && (!q || pg.norm(pg.searchBlob(i)).includes(pg.norm(q)))) : pg.items();
    const total = list().reduce((a, it) => a + variantCodes2(it).length, 0);
    pg.sheet(`<div class="nm" style="font-size:18px">ملصقات الباركود</div>
  <div class="sub">التطبيق بيولّد كود لكل مقاس وكل لون، والملصقات بتطبع على A4 (24 ملصق في الصفحة)</div>
  <label>القطع</label><div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">
    <button class="chip ${LBL_SCOPE === "all" ? "on" : ""}" data-ls="all">كل القطع (${pg.items().length})</button>
    <button class="chip ${LBL_SCOPE === "filtered" ? "on" : ""}" data-ls="filtered">المفلترة (${pg.items().filter((i) => pg.matchesF(i)).length})</button>
    <button class="chip ${LBL_SCOPE === "low" ? "on" : ""}" data-ls="low">النواقص (${lowIds.length})</button></div>
  <div class="sub" style="margin-top:10px;font-weight:700">${total} ملصق • ${Math.ceil(total / 24) || 1} صفحة</div>
  <button class="btn" id="lgen" style="width:100%;margin-top:10px;padding:14px">تجهيز الملصقات</button>
  <div id="lprev"></div>
  <div id="lblprint"></div>`, pg.toolsSheet, 1);
    document.querySelectorAll("[data-ls]").forEach((b) => b.onclick = () => {
      LBL_SCOPE = b.dataset.ls;
      openLabels2();
    });
    $3("#lgen").onclick = async () => {
      const bt = $3("#lgen");
      bt.disabled = true;
      bt.textContent = "جاري تجهيز الأكواد…";
      const box = $3("#lblprint"), prev = $3("#lprev");
      box.innerHTML = "";
      prev.innerHTML = "";
      let n = 0;
      for (const it0 of list()) {
        const codes = await ensureCodes2(it0);
        const it = { ...it0, ...codes || {} };
        for (const v of variantCodes2(it)) {
          if (!v.bc) continue;
          const d = document.createElement("div");
          d.className = "lbl";
          const nm = document.createElement("div");
          nm.className = "n";
          nm.textContent = it.name;
          const sm = document.createElement("div");
          sm.className = "s";
          sm.textContent = v.label;
          const pz = document.createElement("div");
          pz.className = "p";
          pz.textContent = N(it.price) + " ج";
          const cv = document.createElement("canvas");
          d.appendChild(nm);
          d.appendChild(sm);
          d.appendChild(pz);
          d.appendChild(cv);
          box.appendChild(d);
          n++;
          drawBarcode2(cv, v.bc, { w: 200, h: 38 });
          if (n <= 6) {
            const cp = d.cloneNode(true);
            prev.appendChild(cp);
            drawBarcode2(cp.querySelector("canvas"), v.bc, { w: 130, h: 30 });
          }
          d.dataset.bc = v.bc;
        }
      }
      bt.disabled = false;
      bt.textContent = "اطبع (" + n + " ملصق)";
      bt.onclick = () => window.print();
      const note = document.createElement("div");
      note.className = "sub";
      note.style.fontWeight = "700";
      note.textContent = n + " ملصق جاهز. اضغط اطبع، وبعدين قصّهم والصقهم على القطع.";
      prev.insertBefore(note, prev.firstChild);
    };
  }
  function bcBlock2(it) {
    const vs = variantCodes2(it).filter((v) => v.bc);
    if (!vs.length) return "";
    return `<div style="margin-top:10px;border-top:1px solid var(--bd);padding-top:8px"><div class="sub" style="font-weight:700;margin-bottom:6px">أكواد الباركود</div>
  ${vs.map((v) => `<div style="display:flex;gap:8px;align-items:center;padding:3px 0"><span class="sub grow" style="min-width:0">${pg.esc(v.label)}</span><canvas data-bcx="${pg.esc(v.bc)}"></canvas></div>`).join("")}
  <button class="btn g" id="bcpr" style="width:100%;margin-top:8px;font-size:13px;padding:8px">طباعة ملصقات</button></div>`;
  }
  function bcBind2(it) {
    document.querySelectorAll("[data-bcx]").forEach((cv) => drawBarcode2(cv, cv.dataset.bcx, { w: 150, h: 34 }));
    if ($3("#bcpr")) $3("#bcpr").onclick = openLabels2;
  }
  return {
    code128: code1282,
    drawBarcode: drawBarcode2,
    genBase: genBase2,
    genTail: genTail2,
    variantCodes: variantCodes2,
    ensureCodes: ensureCodes2,
    findByCode: findByCode2,
    printCSS: printCSS2,
    openLabels: openLabels2,
    bcBlock: bcBlock2,
    bcBind: bcBind2
  };
}

// src/screens/shape.ts
function createShape(pg) {
  const $3 = pg.$;
  (function() {
    if (document.getElementById("polish")) return;
    const st = document.createElement("style");
    st.id = "polish";
    st.textContent = `
  :root{--rad:14px}
  body{background-image:radial-gradient(900px 320px at 100% -5%,rgba(116,102,247,.10),transparent 65%),radial-gradient(700px 260px at 0% 0%,rgba(76,214,138,.05),transparent 60%)}
  :root[data-jt=light] body{background-image:radial-gradient(900px 320px at 100% -5%,rgba(91,76,224,.07),transparent 65%)}
  header .tabs{box-shadow:0 4px 18px rgba(0,0,0,.22)}
  :root[data-jt=light] header .tabs{box-shadow:0 4px 14px rgba(30,20,90,.08)}
  .card{box-shadow:0 1px 3px rgba(0,0,0,.16);transition:transform .12s ease,box-shadow .18s ease}
  .card:active{transform:scale(.985)}
  .sc,.sale{border-radius:var(--rad)}
  .sc b{letter-spacing:-.2px}
  .btn{border-radius:11px;transition:transform .1s ease,filter .15s ease}
  .btn:active{transform:scale(.97);filter:brightness(1.08)}
  .chip{font-weight:600;transition:background .15s,border-color .15s,transform .1s}
  .chip:active{transform:scale(.97)}
  input,select,textarea{border-radius:11px}
  input:focus,select:focus,textarea:focus{outline:none;border-color:var(--ac);box-shadow:0 0 0 3px rgba(116,102,247,.20)}
  label{font-size:12.5px;font-weight:600}
  .nm{letter-spacing:-.1px}
  .sh{border-top:1px solid var(--bd);box-shadow:0 -8px 40px rgba(0,0,0,.45)}
  table th{font-weight:700;font-size:11.5px;text-transform:none}
  @media(min-width:760px){main{max-width:760px;margin:0 auto}.grid{grid-template-columns:repeat(4,1fr)}}
  @media(prefers-reduced-motion:reduce){.card,.btn,.chip{transition:none}}`;
    document.head.appendChild(st);
  })();
  function scanForOrder2() {
    pg.scanSheet((code) => openScanResult2(code), "مسح قطعة للأوردر");
  }
  function openScanResult2(code) {
    const hit = pg.findByCode(code);
    if (!hit) {
      pg.sheet(`<div class="nm" style="font-size:17px">مفيش قطعة بالكود ده</div>
    <div class="dis" style="margin:10px 0;font-size:17px;text-align:center;font-weight:800">${pg.esc(code)}</div>
    <button class="btn" id="snew" style="width:100%;padding:14px">أضف قطعة بالكود ده</button>
    <button class="btn g" id="sagain" style="width:100%;margin-top:8px;padding:12px">امسح تاني</button>`, pg.close, 1);
      pg.$("#snew").onclick = () => newItemWithCode2(code);
      pg.$("#sagain").onclick = () => scanForOrder2();
      return;
    }
    const it = hit.it, vs = pg.variantCodes(it), ph = pg.photosOf(it)[0];
    const mv = pg.sales().filter((x) => x.itemId === it.id || it.code && x.code === it.code).sort((a, b) => b.ts - a.ts)[0];
    const lastMove = mv ? (mv.ret ? "مرتجع" : "بيع") + " • " + pg.dy(mv.ts) + " • " + pg.N(mv.price) + " ج" + (mv.size ? " • " + mv.size : "") + (mv.color ? " • " + mv.color : "") : "مفيش حركة مسجلة";
    const marked = (v) => hit.si === v.si && (hit.ci < 0 || hit.ci === v.ci);
    const rows = vs.map((v, i) => `<div class="row" data-svi="${i}" style="cursor:pointer;${marked(v) ? "outline:2px solid var(--ac);border-radius:10px" : ""}">
    <div class="grow"><div class="nm" style="font-size:13.5px">${pg.esc(v.label)}</div>${v.bc ? `<div class="sub">كود ${pg.esc(v.bc)}</div>` : ""}</div>
    <div style="font-weight:800;color:${v.q > 0 ? "var(--ok)" : "var(--red)"}">${v.q}</div></div>`).join("");
    pg.sheet(`<div class="nm" style="font-size:17px">${pg.esc(it.name)}</div>
  <div style="display:flex;gap:10px;margin-top:10px;align-items:flex-start">
    ${ph ? `<img src="${pg.esc(ph)}" style="width:88px;height:88px;object-fit:cover;border-radius:12px" alt="">` : ""}
    <div class="grow">
      <div class="sub">كود: <b style="color:var(--tx)">${pg.esc(code)}</b>${it.code && it.code !== code ? " • كود القطعة " + pg.esc(it.code) : ""}</div>
      <div style="font-size:19px;font-weight:800;margin-top:4px">${pg.N(it.price)} ج</div>
      <div class="sub">${pg.esc([it.cat, it.loc].filter(Boolean).join(" • "))}</div>
      <div class="sub">${vs.reduce((a, v) => a + v.q, 0)} قطعة متاحة</div>
    </div></div>
  <div class="sub" style="margin-top:12px;font-weight:700">المقاسات والألوان (المتاح)</div>
  <div>${rows || '<div class="empty">مفيش مقاسات</div>'}</div>
  <div class="sub" style="margin-top:12px">آخر حركة: ${pg.esc(lastMove)}</div>
  <div style="display:flex;gap:8px;margin-top:14px">
    <button class="btn grow" id="sadd" style="padding:14px">أضف للأوردر</button>
    <button class="btn g" id="sedit" style="padding:14px">تعديل</button>
    <button class="btn g" id="sprt" style="padding:14px">ملصق</button></div>
  <button class="btn g" id="sagain" style="width:100%;margin-top:8px;padding:12px">امسح تاني</button>`, pg.close, 1);
    const addVariant = (v) => {
      if (!v) return;
      if (v.q < 1) return pg.toast("المقاس ده خلص");
      pg.addLine(it.id, v.si, v.ci >= 0 ? v.c : void 0);
      pg.drawOrder();
    };
    const add = () => {
      if (hit.si < 0) return pg.chooseVar(it.id, null, pg.pickItem);
      addVariant({ si: hit.si, ci: hit.ci, c: hit.c, q: pg.avail(it, hit.si, hit.c) });
    };
    pg.$("#sadd").onclick = add;
    pg.$("#sedit").onclick = () => pg.edit(it.id);
    pg.$("#sprt").onclick = () => printLabelItem2(it);
    pg.$("#sagain").onclick = () => scanForOrder2();
    document.querySelectorAll("[data-svi]").forEach((r) => r.onclick = () => addVariant(vs[+r.dataset.svi]));
  }
  function newItemWithCode2(code) {
    pg.setEd({ id: null, name: "", code, cat: "", color: "", price: "", photo: "", sizes: [{ s: "", q: 1 }] });
    pg.drawEd();
  }
  function printLabelItem2(it) {
    pg.printCSS();
    const vs = pg.variantCodes(it).filter((v) => v.bc);
    if (!vs.length) return pg.toast("القطعة دي ملهاش أكواد باركود لسه");
    let box = document.getElementById("lblprint");
    if (box) box.remove();
    box = document.createElement("div");
    box.id = "lblprint";
    vs.forEach((v) => {
      const d = document.createElement("div");
      d.className = "lbl";
      const nm = document.createElement("div");
      nm.className = "n";
      nm.textContent = it.name;
      const sm = document.createElement("div");
      sm.className = "s";
      sm.textContent = v.label;
      const pz = document.createElement("div");
      pz.className = "p";
      pz.textContent = pg.N(it.price) + " ج";
      const cv = document.createElement("canvas");
      d.appendChild(nm);
      d.appendChild(sm);
      d.appendChild(pz);
      d.appendChild(cv);
      box.appendChild(d);
      pg.drawBarcode(cv, v.bc, { w: 200, h: 38 });
    });
    document.body.appendChild(box);
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        try {
          box.remove();
        } catch (e) {
        }
      }, 2500);
    }, 200);
  }
  return { scanForOrder: scanForOrder2, openScanResult: openScanResult2, newItemWithCode: newItemWithCode2, printLabelItem: printLabelItem2 };
}

// src/data/variants.ts
var payLbl = (a) => {
  const p = a[0].pay;
  if (p === "wallet") return "محفظة إلكترونية";
  if (p === "split") {
    const w = a.reduce((t2, x) => t2 + (+x.wal || 0), 0), t = a.reduce((t2, x) => t2 + (+x.price || 0), 0);
    return "مقسّم: كاش " + N(t - w) + " + محفظة " + N(w);
  }
  return "كاش";
};
var tlab = (t) => t === "age" ? "عمر" : t === "both" ? "مقاس وعمر" : "مقاس";
var bothP = (a, b) => [a && "مقاس " + a, b && "عمر " + b].filter(Boolean).join(" • ");
var szS = (t, s) => {
  if (t !== "both") return tlab(t) + " " + s;
  s = String(s);
  const k = s.lastIndexOf(" / ");
  return k < 0 ? "مقاس وعمر " + s : bothP(s.slice(0, k), s.slice(k + 3));
};
var hasAB = (x) => x.t === "both" && (x.a != null || x.b != null);
var szT = (x) => hasAB(x) ? bothP(x.a, x.b) : szS(x.t, x.s);
var szH2 = (x) => hasAB(x) ? [x.a && `<span class="mut">مقاس</span> <b>${esc2(x.a)}</b>`, x.b && `<span class="mut">عمر</span> <b>${esc2(x.b)}</b>`].filter(Boolean).join(' <span class="mut">•</span> ') : x.t === "both" ? `<span class="mut">${esc2(szS(x.t, x.s))}</span>` : `<span class="mut">${tlab(x.t)}</span> <b>${esc2(x.s)}</b>`;
var cpS2 = (x) => {
  const o = { ...x };
  if (x.cq) o.cq = x.cq.map((e) => ({ ...e }));
  return o;
};
var cqGet = (x, c) => {
  const e = (x.cq || []).find((e2) => e2.c === c);
  return e ? e.q : 0;
};
var cqAdd = (x, c, d) => {
  x.cq = x.cq || [];
  const e = x.cq.find((e2) => e2.c === c);
  if (e) e.q = Math.max(0, e.q + d);
  else x.cq.push({ c, q: Math.max(0, d) });
};
function avail(it, i, c) {
  const x = it.sizes[i];
  if (!x) return 0;
  return x.cq && x.cq.some((e) => e.c === c) ? cqGet(x, c) : x.q;
}
function rowData(r) {
  const cq = [...r.querySelectorAll(".cqi")].map((i) => {
    const pv = r.querySelector('.cqp[data-c="' + i.dataset.c + '"]'), o2 = { c: i.dataset.c, q: Math.max(0, +i.value || 0) };
    if (pv && pv.value !== "" && +pv.value >= 0) o2.pr = +pv.value;
    return o2;
  }), sq = r.querySelector(".sq");
  const t = r.querySelector(".st").value, ss = r.querySelector(".ss"), sa = r.querySelector(".sa"), sb = r.querySelector(".sb");
  const a = sa ? sa.value : ss ? ss.value : "", b = sb ? sb.value : "";
  const o = { s: t === "both" ? [a.trim(), b.trim()].filter(Boolean).join(" / ") : sa ? a || b : a, t, q: cq.length ? cq.reduce((x, e) => x + e.q, 0) : +(sq && sq.value) || 0 };
  if (t === "both") {
    o.a = a;
    o.b = b;
  }
  if (cq.length) o.cq = cq;
  const sp = r.querySelector(".spr");
  if (sp && sp.value !== "" && +sp.value >= 0) o.pr = +sp.value;
  return o;
}
function saveSz(x, SC) {
  const o = { s: x.s.trim(), t: x.t || "size" };
  if (x.t === "both") {
    o.a = (x.a || "").trim();
    o.b = (x.b || "").trim();
  }
  if (SC.length) {
    o.cq = SC.map((c, i) => {
      const cur = x.cq ? x.cq.find((e) => e.c === c) : null, e2 = { c, q: Math.max(0, cur ? cur.q : i ? 0 : +x.q || 0) };
      if (cur && cur.pr != null && cur.pr !== "") e2.pr = +cur.pr;
      return e2;
    });
    o.q = o.cq.reduce((a, e) => a + e.q, 0);
  } else o.q = Math.max(0, +x.q || 0);
  if (x.pr != null && x.pr !== "" && !isNaN(+x.pr) && +x.pr >= 0) o.pr = +x.pr;
  return o;
}
function coverH(l) {
  if (!l.length) return '<div class="ph">بدون صورة</div>';
  if (l.length === 1) return `<img class="ph" src="${esc2(l[0])}" alt="">`;
  const sh = l.slice(0, 4), c = sh.length === 2 ? 2 : 2, more = l.length - 4;
  return `<div class="ph" style="position:relative;display:grid;grid-template-columns:repeat(${c},minmax(0,1fr));grid-auto-rows:1fr;gap:2px;overflow:hidden;background:var(--bd)">${sh.map((u, i) => `<img src="${esc2(u)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;min-height:0;${sh.length === 3 && i === 0 ? "grid-row:span 2;" : ""}">`).join("")}${more > 0 ? `<span style="position:absolute;bottom:4px;inset-inline-start:4px;background:rgba(0,0,0,.65);color:#fff;border-radius:9px;padding:1px 7px;font-size:12px;font-weight:700">+${more}</span>` : ""}</div>`;
}
function photosOf(it) {
  return it.photos && it.photos.length ? it.photos : it.photo ? [it.photo] : [];
}
function gal2(it) {
  const p = photosOf(it);
  if (!p.length) return "";
  if (p.length === 1) return `<img class="ph" style="border-radius:12px;max-height:300px" src="${esc2(p[0])}" alt="">`;
  return `<div style="position:relative"><div class="gal" id="gal">${p.map((u) => `<img src="${esc2(u)}" alt="">`).join("")}</div><div id="gcn" style="direction:ltr;unicode-bidi:isolate;position:absolute;bottom:8px;left:8px;background:#000a;color:#fff;border-radius:10px;padding:2px 10px;font-size:13px">1 / ${p.length}</div><button class="btn g" id="gnx" style="position:absolute;top:45%;left:6px;padding:6px 14px;opacity:.85">‹</button><button class="btn g" id="gpv" style="position:absolute;top:45%;right:6px;padding:6px 14px;opacity:.85">›</button></div>`;
}
function colorsOf(it) {
  return (it && it.color || "").split(/[,،\/]|\sو\s/).map((x) => x.trim()).filter(Boolean);
}
function lineGroups(units) {
  const L = /* @__PURE__ */ new Map();
  units.forEach((x) => {
    const k = [x.itemId, x.color, x.size].join("|");
    if (!L.has(k)) L.set(k, { units: [] });
    L.get(k).units.push(x);
  });
  return [...L.values()];
}
function lineLabel(x) {
  return esc2(szS(x.st, x.size) + (x.color ? " • " + x.color : ""));
}

// src/data/sales-math.ts
function createSalesMath(pg) {
  const costOf2 = (s) => {
    if (s.cost != null && s.cost !== "" && !isNaN(+s.cost)) return +s.cost;
    const it = pg.items().find((x) => x.id === s.itemId);
    return it && it.cost != null && it.cost !== "" && !isNaN(+it.cost) ? +it.cost : null;
  };
  function profitOf2(S) {
    let p = 0, b = 0, m = 0;
    S.forEach((s) => {
      const c = costOf2(s);
      if (c == null) {
        if (!s.ret) m++;
        return;
      }
      if (s.ret) {
        p += s.price - (+s.refund || 0);
      } else {
        p += s.price - c;
        b += s.price;
      }
    });
    return { p, b, m };
  }
  const exSum2 = (f) => pg.expenses().filter((e) => f(e.ts)).reduce((a, e) => a + (+e.amount || 0), 0);
  const toLocal2 = (ts) => {
    const d = new Date(ts);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  };
  function monthWeeks2(y0, m0) {
    const n = /* @__PURE__ */ new Date(), y = y0 ?? n.getFullYear(), m = m0 ?? n.getMonth(), ld = new Date(y, m + 1, 0).getDate(), st = [1];
    for (let d = 8; d <= ld; d += 7) st.push(d);
    const k = st.length;
    return st.slice(0, k).map((a, i) => [a, i < k - 1 ? st[i + 1] - 1 : ld]);
  }
  const eod2 = (ts) => {
    const e = new Date(ts);
    e.setHours(23, 59, 59, 999);
    return e.getTime();
  };
  function dayKey3(ts) {
    const d = pg.days().find((x) => ts >= x.open && (!x.close || ts <= x.close));
    if (d) return d.id;
    const e = new Date(ts);
    e.setHours(0, 0, 0, 0);
    return e.getTime();
  }
  const fd2 = (ts) => {
    const x = new Date(ts);
    return x.getDate() + "/" + (x.getMonth() + 1) + "/" + x.getFullYear();
  };
  function szRows2(t, sz) {
    if (t !== "both") return [[t === "age" ? "العمر" : "المقاس", sz]];
    const q2 = String(sz), k = q2.lastIndexOf(" / ");
    return k < 0 ? [["المقاس والعمر", q2]] : [["المقاس", q2.slice(0, k)], ["العمر", q2.slice(k + 3)]];
  }
  function lineSum2(u) {
    const m = /* @__PURE__ */ new Map(), names = new Set(u.map((x) => x.name));
    u.forEach((x) => {
      const k = [x.name, x.st, x.size, x.color].join("|"), o = m.get(k);
      if (o) o.n++;
      else m.set(k, { x, n: 1 });
    });
    const a = [...m.values()].map((o) => `${names.size > 1 ? o.x.name + " " : ""}${szS(o.x.st, o.x.size)}${o.x.color ? " " + o.x.color : ""}${o.n > 1 ? " (" + o.n + " قطع)" : ""}`);
    return a.length > 4 ? a.slice(0, 4).join(" • ") + " …" : a.join(" • ");
  }
  return {
    costOf: costOf2,
    profitOf: profitOf2,
    exSum: exSum2,
    toLocal: toLocal2,
    monthWeeks: monthWeeks2,
    eod: eod2,
    dayKey: dayKey3,
    fd: fd2,
    szRows: szRows2,
    lineSum: lineSum2
  };
}

// src/screens/days.ts
function createDays(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const openDay2 = () => pg.days().find((x) => !x.close && Date.now() <= pg.eod(x.open));
  async function autoClose2() {
    if (!pg.db() || !pg.salesLoaded() || autoClose2.b) return;
    const ex = pg.days().filter((x) => !x.close && Date.now() > pg.eod(x.open));
    if (!ex.length) return;
    autoClose2.b = true;
    try {
      for (const d of ex) {
        const tc = pg.eod(d.open), s = daySum2(d.open, tc);
        await pg.db().collection("days").doc(d.id).update({ close: tc, closeCash: null, auto: true, sum: s.sum, rtn: s.rtn, net: s.net, orders: s.orders, pieces: s.pieces, disc: s.disc, cash: s.cash, wallet: s.wallet });
      }
    } catch (e) {
    }
    autoClose2.b = false;
  }
  function noDay2() {
    pg.sheet(`<div class="nm" style="font-size:17px">مفيش يوم مفتوح</div><button class="btn" id="nd" style="margin-top:14px;width:100%">بداية اليوم</button>`);
    pg.$("#nd").onclick = dayStart2;
  }
  function daySum2(from, to) {
    const inR = (t) => t >= from && t <= to, S = pg.sales().filter((s) => inR(s.ts)), K = S.filter((s) => !s.ret), RT = pg.sales().filter((s) => s.ret && inR(s.ret));
    const sum = S.reduce((a, s) => a + s.price, 0), rtn = RT.reduce((a, s) => a + (+s.refund || 0), 0);
    return { orders: new Set(S.map(pg.okey)).size, pieces: K.length, sum, rtn, net: sum - rtn, disc: K.reduce((a, s) => a + s.list - s.price, 0), ...pg.PROFIT_ON() ? { profit: pg.profitOf(S).p } : {}, ...payTot(S, RT) };
  }
  function dayBar2() {
    const d = openDay2();
    return d ? `<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow"><b style="font-size:15px">اليوم مفتوح</b><div class="sub">من ${pg.dy(d.open)}${d.openCash ? " • رصيد البداية " + N2(d.openCash) + " ج" : ""}</div></div><button class="btn r" id="de" style="font-size:13px;padding:8px 12px">نهاية اليوم</button></div>` : `<div class="sc" style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div class="grow sub">مفيش يوم مفتوح</div><button class="btn" id="ds" style="font-size:13px;padding:8px 12px">بداية اليوم</button></div>`;
  }
  function dayStart2() {
    const last = pg.days().find((d) => d.close);
    pg.sheet(`<div class="nm" style="font-size:17px">بداية اليوم</div><label>الفلوس اللي في الدرج دلوقتي</label><input id="oc" type="number" inputmode="decimal" value="${last && last.closeCash != null ? last.closeCash : ""}" placeholder="0">
  <button class="btn" id="os" style="margin-top:14px;width:100%">ابدأ اليوم</button>`);
    pg.$("#os").onclick = async () => {
      const od = openDay2();
      if (od) return pg.toast("فيه يوم مفتوح بالفعل");
      pg.$("#os").disabled = true;
      try {
        await autoClose2();
        await pg.db().collection("days").doc(pg.uid("d")).set({ open: Date.now(), openCash: +pg.$("#oc").value || 0, close: 0 });
        pg.toast("اتفتح اليوم");
        pg.close();
      } catch (e) {
        pg.toast("فشل، جرب تاني");
        pg.$("#os").disabled = false;
      }
    };
  }
  const repLabel2 = (f, t) => pg.range() === "all" ? "كل الفترات" : pg.range() === "today" ? "النهارده " + pg.fd(f) : t === Infinity ? "من " + pg.fd(f) + " لحد دلوقتي" : t - f <= 9e7 ? pg.fd(f) : "من " + pg.fd(f) + " إلى " + pg.fd(t - 1);
  function repText2(from, to, label, dr) {
    const inR = (t) => t >= from && t <= to, S = pg.sales().filter((s) => inR(s.ts)), K = S.filter((s) => !s.ret), RT = pg.sales().filter((s) => s.ret && inR(s.ret));
    const sum = S.reduce((a, s) => a + s.price, 0), rtn = RT.reduce((a, s) => a + (+s.refund || 0), 0), disc = K.reduce((a, s) => a + s.list - s.price, 0), pt = payTot(S, RT), ex = pg.expenses().filter((e) => inR(e.ts)).reduce((a, e) => a + (+e.amount || 0), 0), P = pg.profitOf(S);
    const L = ["تقرير جرد المحل", label, "", "الأوردرات: " + new Set(K.map(pg.okey)).size, "القطع: " + K.length, "إجمالي المبيعات: " + N2(sum) + " ج"];
    if (rtn) L.push("المرتجعات: " + N2(rtn) + " ج");
    L.push("الصافي بعد المرتجعات: " + N2(sum - rtn) + " ج", "كاش: " + N2(pt.cash) + " ج");
    if (pt.wallet) L.push("محافظ إلكترونية: " + N2(pt.wallet) + " ج");
    if (disc > 4e-3) L.push("الخصم: " + N2(disc) + " ج");
    L.push("المصاريف: " + N2(ex) + " ج");
    if (pg.PROFIT_ON() && (P.b > 0 || P.p)) {
      L.push("", "الربح: " + N2(P.p) + " ج" + (P.b > 0 ? " (" + Math.round(P.p / P.b * 100) + "%)" : ""), "صافي الربح بعد المصاريف: " + N2(P.p - ex) + " ج");
      if (P.m) L.push("(" + P.m + " قطعة من غير سعر شراء مش داخلة في الربح)");
    }
    if (dr && dr.act != null) L.push("", "المتوقع في الدرج (كاش): " + N2(dr.exp) + " ج", "الفعلي في الدرج: " + N2(dr.act) + " ج", "الفرق: " + N2(dr.act - dr.exp) + " ج");
    return L.join("\n");
  }
  async function copyTxt2(t, host) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch (e) {
    }
    if (ok) {
      pg.toast("تم النسخ");
      if (host) host.innerHTML = "";
      return;
    }
    if (!host) return pg.toast("النسخ مش متاح هنا");
    host.innerHTML = '<div class="sub" style="margin:8px 0 4px">انسخ النص من هنا:</div><textarea readonly style="width:100%;height:220px;direction:rtl;font-size:14px;line-height:1.7"></textarea>';
    const ta = host.querySelector("textarea");
    ta.value = t;
    ta.focus();
    ta.select();
  }
  function dayEnd2() {
    const d = openDay2();
    if (!d) return;
    const t = daySum2(d.open, Date.now()), exp = (d.openCash || 0) + t.cash;
    pg.sheet(`<div class="nm" style="font-size:17px">نهاية اليوم</div><div class="sub">من ${pg.dy(d.open)} لحد دلوقتي</div>
  <div class="sum" style="margin-top:10px"><div class="sc">عدد الأوردرات<b>${t.orders}</b></div><div class="sc">عدد القطع<b>${t.pieces}</b></div><div class="sc">إجمالي المبيعات<b>${N2(t.sum)} ج</b></div><div class="sc">المرتجعات<b style="color:var(--red)">${N2(t.rtn)} ج</b></div><div class="sc big">الصافي<b>${N2(t.net)} ج</b></div>${pg.PROFIT_ON() ? `<div class="sc">ربح البضاعة (بيع − شراء)<b>${N2(t.profit || 0)} ج</b></div>` : ""}<div class="sc">كاش<b>${N2(t.cash)} ج</b></div><div class="sc">محافظ إلكترونية<b>${N2(t.wallet)} ج</b></div><div class="sc">الخصم<b class="dis" style="font-size:20px">${N2(t.disc)} ج</b></div><div class="sc">رصيد البداية<b>${N2(d.openCash || 0)} ج</b></div></div>
  <div class="sub" style="margin-top:8px">المتوقع في الدرج (كاش فقط): <b>${N2(exp)} ج</b></div>
  <label>الموجود فعليا في الدرج</label><input id="cc" type="number" inputmode="decimal"><div id="cd" style="margin-top:6px;font-weight:700"></div>
  <button class="btn g" id="cr" style="margin-top:14px;width:100%">نسخ تقرير اليوم</button><div id="crt"></div>
  <button class="btn r" id="ce" style="margin-top:10px;width:100%">إقفال اليوم</button>`);
    pg.$("#cc").oninput = () => {
      const v = pg.$("#cc").value;
      pg.$("#cd").textContent = v === "" ? "" : "الفرق: " + N2(+v - exp) + " ج";
    };
    pg.$("#cr").onclick = () => {
      const v = pg.$("#cc").value;
      copyTxt2(repText2(d.open, Date.now(), "اليوم: " + dRange2(d), v === "" ? null : { exp, act: +v }), pg.$("#crt"));
    };
    pg.$("#ce").onclick = () => {
      const v = pg.$("#cc").value;
      pg.ask("تقفل اليوم؟ هيتحفظ ملخصه في سجل الأيام.", "أيوه، اقفله", async () => {
        const tc = Date.now(), s = daySum2(d.open, tc);
        await pg.db().collection("days").doc(d.id).update({ close: tc, closeCash: v === "" ? null : +v, sum: s.sum, rtn: s.rtn, net: s.net, orders: s.orders, pieces: s.pieces, disc: s.disc, cash: s.cash, wallet: s.wallet });
        pg.toast("اتقفل اليوم");
      });
    };
  }
  function dRange2(d) {
    const f = (t) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }), g = (t) => {
      const x = new Date(t);
      return x.getDate() + "/" + (x.getMonth() + 1);
    }, o = new Date(d.open);
    let r = g(d.open) + " • " + f(d.open) + " ← ";
    if (!d.close) return r + "مفتوح";
    return r + (g(d.close) === g(d.open) ? "" : g(d.close) + " • ") + f(d.close);
  }
  function dayBody2(d) {
    return `${d.close ? `<div class="sub">${d.orders} أوردر • ${d.pieces} قطعة • مبيعات ${N2(d.sum)} • مرتجع ${N2(d.rtn)}</div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="pr">الصافي ${N2(d.net)} ج</div>${pg.PROFIT_ON() && d.profit != null ? `<div class="sub">ربح البضاعة ${N2(d.profit)} ج</div>` : ""}${d.auto ? '<span class="mut" style="font-size:12px">قفل تلقائي</span>' : ""}</div>${d.wallet ? `<div class="sub">كاش ${N2(d.cash)} ج • محافظ ${N2(d.wallet)} ج</div>` : ""}${d.closeCash != null ? `<div class="sub">الفعلي في الدرج ${N2(d.closeCash)} • الفرق ${N2(d.closeCash - ((d.openCash || 0) + d.net))} ج</div>` : ""}` : '<div class="sub">اليوم لسه مفتوح</div>'}`;
  }
  let DG = [];
  const ordW2 = (i) => "الوردية " + (["الأولى", "التانية", "التالتة", "الرابعة", "الخامسة", "السادسة"][i] || i + 1);
  function dayLog2() {
    if (!pg.days().length) return '<div class="empty">مفيش أيام مسجلة لسه</div>';
    const g = /* @__PURE__ */ new Map();
    pg.days().forEach((d) => {
      const k = pg.fd(d.open);
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(d);
    });
    DG = [...g.values()].map((a) => a.sort((x, y) => x.open - y.open)).sort((a, b) => b[b.length - 1].open - a[a.length - 1].open);
    return DG.map((a, i) => {
      if (a.length === 1) return `<div class="sale" style="display:block"><div class="nm" style="font-size:15px">${dRange2(a[0])}</div>${dayBody2(a[0])}</div>`;
      const c = a.filter((d) => d.close), T = (k) => c.reduce((s, d) => s + (+d[k] || 0), 0), o = a.some((d) => !d.close), dt = new Date(a[0].open);
      return `<div class="sale" data-dg="${i}" style="display:block;cursor:pointer"><div class="nm" style="font-size:15px;display:flex;justify-content:space-between;gap:8px"><span>${dt.getDate()}/${dt.getMonth() + 1}</span><span style="color:var(--ac)">${a.length} وردية</span></div><div class="sub">${T("orders")} أوردر • ${T("pieces")} قطعة • مبيعات ${N2(T("sum"))} • مرتجع ${N2(T("rtn"))}</div><div class="pr">الصافي ${N2(T("net"))} ج</div>${o ? '<div class="sub">فيه وردية مفتوحة</div>' : ""}</div>`;
    }).join("");
  }
  function dayShifts2(i) {
    const a = DG[i];
    if (!a) return;
    const dt = new Date(a[0].open);
    pg.sheet(`<div class="nm" style="font-size:17px">يوم ${dt.getDate()}/${dt.getMonth() + 1} • ${a.length} وردية</div>${a.map((d, k) => `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:15px;color:var(--ac)">${ordW2(k)}</div><div class="nm" style="font-size:15px;margin-top:2px">${dRange2(d)}</div>${dayBody2(d)}</div>`).join("")}`, pg.daysSheet);
  }
  return { openDay: openDay2, autoClose: autoClose2, noDay: noDay2, daySum: daySum2, dayBar: dayBar2, dayStart: dayStart2, dayEnd: dayEnd2, dRange: dRange2, dayBody: dayBody2, dayLog: dayLog2, dayShifts: dayShifts2, repText: repText2, repLabel: repLabel2, copyTxt: copyTxt2, ordW: ordW2 };
}

// src/screens/expenses.ts
function createExpenses(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const ECATS2 = ["مواصلات", "نظافة", "تغليف", "أخرى"];
  function expList3() {
    const [from, to] = pg.rng(), inR = (ts) => ts >= from && ts < to, t = pg.norm(pg.sq2());
    const l = pg.expenses().filter((e) => inR(e.ts) && (!t || pg.norm([e.title, e.cat, e.note, e.amount].join(" ")).includes(t)));
    pg.$("#slist").innerHTML = '<div style="display:flex;justify-content:flex-end;margin:0 0 10px"><button class="btn" id="ae" style="font-size:13px;padding:7px 14px">+ إضافة مصروف</button></div>' + (l.length ? l.map((e) => `<div class="sale" data-ex="${pg.esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${pg.esc(e.title || e.cat || "مصروف")}${e.cat && e.title ? ` <span class="mut" style="font-weight:400;font-size:12px">• ${pg.esc(e.cat)}</span>` : ""}</div><div class="sub">${pg.dy(e.ts)}${e.note ? " • " + pg.esc(e.note) : ""}</div></div><b class="xp">−${N2(e.amount)} ج</b></div>`).join("") : `<div class="empty">${t ? "مفيش نتائج" : "مفيش مصاريف في الفترة دي"}</div>`);
    pg.$("#ae").onclick = () => expSheet2();
    document.querySelectorAll("[data-ex]").forEach((r) => r.onclick = () => expSheet2(pg.expenses().find((e) => e.id === r.dataset.ex)));
  }
  function expSheet2(e) {
    const isE = !!e;
    let cat = isE ? e.cat || "" : "";
    pg.sheet(`<div class="nm" style="font-size:17px">${isE ? "تعديل مصروف" : "مصروف جديد"}</div>
  <label>المبلغ (ج)</label><input id="xa" type="number" inputmode="decimal" placeholder="0" value="${isE ? pg.esc(e.amount) : ""}">
  <label>النوع</label><div class="chips" style="flex-wrap:wrap;padding-top:0">${ECATS2.map((c) => `<button type="button" class="chip xc ${c === cat ? "on" : ""}" data-c="${pg.esc(c)}">${pg.esc(c)}</button>`).join("")}</div>
  <label>بيان</label><input id="xt" value="${isE ? pg.esc(e.title || "") : ""}">
  <label>التاريخ والوقت</label><input id="xd" type="datetime-local" value="${pg.toLocal(isE ? e.ts : Date.now())}">
  <button class="btn" id="xs" style="margin-top:14px;width:100%">${isE ? "حفظ التعديل" : "حفظ المصروف"}</button>
  ${isE ? '<button class="btn r" id="xdl" style="margin-top:8px;width:100%">حذف المصروف</button>' : ""}`);
    document.querySelectorAll(".xc").forEach((b) => b.onclick = () => {
      cat = cat === b.dataset.c ? "" : b.dataset.c;
      document.querySelectorAll(".xc").forEach((x) => x.classList.toggle("on", x.dataset.c === cat));
    });
    pg.$("#xs").onclick = async () => {
      const a = +pg.$("#xa").value;
      if (!(a > 0)) return pg.toast("اكتب المبلغ");
      const tv = pg.$("#xd").value ? new Date(pg.$("#xd").value).getTime() : NaN, ts = isFinite(tv) ? tv : Date.now();
      pg.$("#xs").disabled = true;
      try {
        await pg.db().collection("expenses").doc(isE ? e.id : pg.uid("x")).set({ amount: a, cat, title: pg.$("#xt").value.trim(), note: isE ? e.note || "" : "", ts });
        pg.toast(isE ? "اتعدل المصروف" : "اتسجل المصروف");
        pg.close();
      } catch (x) {
        pg.toast("فشل، جرب تاني");
        pg.$("#xs").disabled = false;
      }
    };
    if (isE) pg.$("#xdl").onclick = () => pg.ask("تحذف المصروف ده؟", "أيوه، احذف", () => pg.delDoc("expenses", e.id));
    if (!isE) pg.$("#xa").focus();
  }
  return { expList: expList3, expSheet: expSheet2, ECATS: ECATS2 };
}

// src/screens/sale-detail.ts
function createSaleDetail(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  function okey2(s) {
    if (s.oid) return s.oid;
    const e = new Date(s.ts);
    e.setHours(0, 0, 0, 0);
    return [s.itemId, s.color, s.size, s.list, s.price, e.getTime()].join("|");
  }
  function buildNums2() {
    const m = /* @__PURE__ */ new Map(), cnt = {}, m2 = /* @__PURE__ */ new Map(), [f, t] = pg.rng();
    let c = 0;
    [...pg.sales()].sort((a, b) => a.ts - b.ts).forEach((s) => {
      const k = okey2(s);
      if (m.has(k) || m2.has(k)) return;
      const dk = dayKey(s.ts);
      cnt[dk] = (cnt[dk] || 0) + 1;
      m2.set(k, cnt[dk]);
      if (s.ts >= f && s.ts <= t) m.set(k, ++c);
    });
    m2.forEach((v, k) => {
      if (!m.has(k)) m.set(k, v);
    });
    return m;
  }
  function saleDetail2(key) {
    const mem = pg.sales().filter((x) => okey2(x) === key).sort((a, b) => a.ts - b.ts);
    if (!mem.length) return;
    const lines = /* @__PURE__ */ new Map();
    mem.forEach((x) => {
      const k = [x.name, x.color, x.size, x.ret ? 1 : 0].join("|");
      let o = lines.get(k);
      if (!o) {
        o = { ...x, n: 0, tp: 0, tl: 0, tr: 0 };
        lines.set(k, o);
      }
      o.n++;
      o.tp += x.price;
      o.tl += x.list;
      o.tr += +x.refund || 0;
    });
    const sum = mem.reduce((a, x) => a + x.price, 0), orig = mem.reduce((a, x) => a + x.list, 0), rt = mem.filter((x) => x.ret), rv = rt.reduce((a, x) => a + (+x.refund || 0), 0);
    pg.sheet(`<div class="nm" style="font-size:17px">تفاصيل الأوردر ${pg.NUMS().get(key) || buildNums2().get(key) || ""}</div><div class="sub">${pg.dy(mem[0].ts)}</div>
  <div style="margin-top:6px">${[["طريقة الدفع", pg.payLbl(mem)], mem[0].cname && ["اسم العميل", mem[0].cname], mem[0].cphone && ["رقم العميل", mem[0].cphone]].filter(Boolean).map((r) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:14px"><span class="mut">${r[0]}</span><b>${pg.esc(r[1])}</b></div>`).join("")}</div>
  ${[...lines.values()].map((x) => {
      const kv = (a, b) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${pg.esc(b)}</b></div>`;
      return `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${pg.esc(x.name)}</div>
    ${kv("العدد", x.n + " " + (x.n === 1 ? "قطعة" : x.n <= 10 ? "قطع" : "قطعة"))}${pg.szRows(x.st, x.size).map((r) => kv(r[0], r[1])).join("")}${x.color ? kv("اللون", x.color) : ""}${x.code ? kv("الكود", x.code) : ""}${lines.size > 1 ? kv("السعر", x.n > 1 ? N2(x.tp / x.n) + " ج × " + x.n + " = " + N2(x.tp) + " ج" : N2(x.tp) + " ج") + (x.tl > x.tp ? kv("الخصم", N2(x.tl - x.tp) + " ج") : "") : ""}
    ${x.ret ? `<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N2(x.tr)} ج • ${pg.dy(x.ret)}</div>` : ""}</div>`;
    }).join("")}
  <div class="sum" style="margin-top:12px;grid-template-columns:1fr"><div class="sc" style="padding:4px 14px"><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0"><span class="mut">عدد القطع</span><b style="font-size:20px">${mem.length}</b></div><div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-top:1px solid var(--bd)"><span style="font-weight:700">إجمالي الدفع</span><b style="font-size:24px;color:var(--ac)">${N2(sum)} ج</b></div>${orig - sum > 0 ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:0 0 9px"><span class="mut" style="font-size:12px">الخصم</span><span class="dis" style="font-size:12px">${N2(orig - sum)} ج</span></div>` : ""}</div></div>${rt.length ? `<div class="sum"><div class="sc">المرتجع (${rt.length} قطعة)<b style="color:var(--red)">${N2(rv)} ج</b></div><div class="sc big" style="grid-column:auto">الصافي<b>${N2(sum - rv)} ج</b></div></div>` : ""}${rt.length ? '<button class="btn g" id="rdb" style="width:100%;margin-top:12px">تفاصيل المرتجع</button>' : ""}`);
    if (pg.$("#rdb")) pg.$("#rdb").onclick = () => retDetail3(key, true);
  }
  function retDetail3(key, fromOrder) {
    const mem = pg.sales().filter((x) => okey2(x) === key && x.ret).sort((a, b) => a.ret - b.ret);
    if (!mem.length) return;
    const lines = /* @__PURE__ */ new Map();
    mem.forEach((x) => {
      const k = [x.name, x.color, x.size].join("|");
      let o = lines.get(k);
      if (!o) {
        o = { ...x, n: 0, tr: 0 };
        lines.set(k, o);
      }
      o.n++;
      o.tr += +x.refund || 0;
    });
    const tot2 = mem.length, rv = mem.reduce((a, x) => a + (+x.refund || 0), 0), kv = (a, b) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:14px"><span class="mut">${a}</span><b>${pg.esc(b)}</b></div>`;
    pg.sheet(`<div class="nm" style="font-size:17px">مرتجع أوردر ${pg.NUMS().get(key) || buildNums2().get(key) || ""}</div>
  ${[...lines.values()].map((x) => `<div style="padding:12px 0;border-bottom:1px solid var(--bd)"><div class="nm" style="font-size:17px;margin-bottom:4px">${pg.esc(x.name)}</div>${kv("العدد", x.n + " " + (x.n === 1 ? "قطعة" : x.n <= 10 ? "قطع" : "قطعة"))}${pg.szRows(x.st, x.size).map((r) => kv(r[0], r[1])).join("")}${x.color ? kv("اللون", x.color) : ""}${x.code ? kv("الكود", x.code) : ""}${tot2 > 1 ? kv("سعر القطعة", x.n > 1 ? N2(x.tr / x.n) + " ج × " + x.n + " = " + N2(x.tr) + " ج" : N2(x.tr) + " ج") : ""}<div style="color:var(--red);font-size:13px;font-weight:700;margin-top:4px">مرتجع −${N2(x.tr)} ج • ${pg.dy(x.ret)}</div></div>`).join("")}
  ${tot2 > 1 ? `<div class="sum" style="margin-top:12px"><div class="sc big" style="grid-column:auto">إجمالي المرتجع (${tot2} ${tot2 <= 10 ? "قطع" : "قطعة"})<b style="color:var(--red)">${N2(rv)} ج</b></div></div>` : ""}`, fromOrder ? () => saleDetail2(key) : close);
  }
  return { saleDetail: saleDetail2, retDetail: retDetail3, okey: okey2, buildNums: buildNums2 };
}

// src/screens/period.ts
function createPeriod(pg) {
  function rng2() {
    const d = /* @__PURE__ */ new Date();
    d.setHours(0, 0, 0, 0);
    if (pg.range() === "all") return [0, Infinity];
    if (pg.range() === "month") {
      d.setDate(1);
      if (pg.wday() >= 0) {
        const W = pg.monthWeeks(), w = W[pg.wday()] || W[W.length - 1], a = new Date(d.getFullYear(), d.getMonth(), w[0]), e = new Date(d.getFullYear(), d.getMonth(), w[1] + 1);
        return [a.getTime(), pg.wday() < W.length - 1 ? e.getTime() : Infinity];
      }
      return [d.getTime(), Infinity];
    }
    if (pg.range() === "year") {
      const y = d.getFullYear();
      if (pg.wday() >= 0) {
        const cm = pg.wday() === (/* @__PURE__ */ new Date()).getMonth();
        if (pg.ywk() >= 0) {
          const W = pg.monthWeeks(y, pg.wday()), k = Math.min(pg.ywk(), W.length - 1), w = W[k];
          return [new Date(y, pg.wday(), w[0]).getTime(), k === W.length - 1 && cm ? Infinity : new Date(y, pg.wday(), w[1] + 1).getTime()];
        }
        const a = new Date(y, pg.wday(), 1), e = new Date(y, pg.wday() + 1, 1);
        return [a.getTime(), cm ? Infinity : e.getTime()];
      }
      return [new Date(y, 0, 1).getTime(), Infinity];
    }
    if (pg.range() === "week") {
      d.setDate(d.getDate() - (d.getDay() + 1) % 7);
      if (pg.wday() >= 0) {
        d.setDate(d.getDate() + pg.wday());
        const e = new Date(d);
        e.setDate(e.getDate() + 1);
        return [d.getTime(), e.getTime()];
      }
      return [d.getTime(), Infinity];
    }
    const cd = pg.openDay();
    return [cd ? cd.open : d.getTime(), Infinity];
  }
  function ywRow2() {
    const W = pg.monthWeeks((/* @__PURE__ */ new Date()).getFullYear(), pg.wday());
    return `<div class="chips" id="ywk" style="padding-top:0"><button class="chip ${pg.ywk() < 0 ? "on" : ""}" data-yw="-1">الشهر كله</button>${W.map((w, i) => `<button class="chip ${pg.ywk() === i ? "on" : ""}" data-yw="${i}">${i < 4 ? "أسبوع " + (i + 1) + " • " + w[0] + "-" + w[1] : Array.from({ length: w[1] - w[0] + 1 }, (_, k) => w[0] + k).join(" . ")}</button>`).join("")}</div>`;
  }
  function dayChips2() {
    if (pg.range() === "year") {
      const MN = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"], cm = (/* @__PURE__ */ new Date()).getMonth();
      return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday() < 0 ? "on" : ""}" data-wd="-1">السنة كلها</button>${MN.slice(0, cm + 1).map((n, i) => `<button class="chip ${pg.wday() === i ? "on" : ""}" data-wd="${i}">${n}</button>`).join("")}</div>${pg.wday() >= 0 ? ywRow2() : ""}`;
    }
    if (pg.range() === "month") {
      const W = pg.monthWeeks();
      return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday() < 0 ? "on" : ""}" data-wd="-1">الشهر كله</button>${W.map((w, i) => `<button class="chip ${pg.wday() === i ? "on" : ""}" data-wd="${i}">${i < 4 ? "أسبوع " + (i + 1) + " • " + w[0] + "-" + w[1] : Array.from({ length: w[1] - w[0] + 1 }, (_, k) => w[0] + k).join(" . ")}</button>`).join("")}</div>`;
    }
    const d = /* @__PURE__ */ new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (d.getDay() + 1) % 7);
    const nm = ["السبت", "الأحد", "الإثنين", "التلات", "الأربع", "الخميس", "الجمعة"];
    return `<div class="chips" id="dayc" style="padding-top:0"><button class="chip ${pg.wday() < 0 ? "on" : ""}" data-wd="-1">الأسبوع كله</button>${nm.map((n, i) => {
      const x = new Date(d);
      x.setDate(x.getDate() + i);
      return `<button class="chip ${pg.wday() === i ? "on" : ""}" data-wd="${i}">${n} ${x.getDate()}/${x.getMonth() + 1}</button>`;
    }).join("")}</div>`;
  }
  return { rng: rng2, ywRow: ywRow2, dayChips: dayChips2 };
}

// src/screens/sales.ts
function createSales(pg) {
  const st = pg.state;
  const $3 = pg.$;
  function renderSales2() {
    const d0 = /* @__PURE__ */ new Date();
    d0.setHours(0, 0, 0, 0);
    const [from, to] = pg.rng(), inR = (ts) => ts >= from && ts < to;
    const l = pg.sales().filter((s) => inR(s.ts) || s.ret && inR(s.ret)), S = l.filter((s) => inR(s.ts)), K = S.filter((s) => !s.ret), RT = pg.sales().filter((s) => s.ret && inR(s.ret));
    const sum = S.reduce((a, s) => a + s.price, 0), rtn = pg.sales().filter((s) => s.ret && inR(s.ret)).reduce((a, s) => a + (+s.refund || 0), 0), disc = K.reduce((a, s) => a + s.list - s.price, 0);
    if (pg.ROLE() === "staff" && st.sview !== "o") st.sview = "o";
    const PF = pg.profitOf(S);
    if (st.sview === "n" && (st.stab === "s" || st.stab === "r" || st.stab === "d")) st.stab = "e";
    if (st.sview === "o" && (st.stab === "e" || st.stab === "d")) st.stab = "s";
    const SV = st.sview, STB = { s: `<button class="chip ${st.stab === "s" ? "on" : ""}" data-st="s">المبيعات (${new Set(K.map(pg.okey)).size})</button>`, r: `<button class="chip ${st.stab === "r" ? "on" : ""}" data-st="r">المرتجعات (${new Set(RT.map(pg.okey)).size})</button>`, e: `<button class="chip ${st.stab === "e" ? "on" : ""}" data-st="e">المصاريف (${pg.expenses().filter((e) => inR(e.ts)).length})</button>`, d: `<button class="chip ${st.stab === "d" ? "on" : ""}" data-st="d">سجل الأيام (${pg.days().filter((d) => d.close).length})</button>` };
    const R = [["today", "النهارده"], ["week", "الأسبوع ده"], ["month", "الشهر ده"], ["year", "السنة دي"], ["all", "الكل"]];
    const sc0 = pg.$("#dayc") ? pg.$("#dayc").scrollLeft : null;
    pg.$("#view").innerHTML = `<div class="chips" style="padding-top:0">${R.map((r) => `<button class="chip ${st.range === r[0] ? "on" : ""}" data-r="${r[0]}">${r[1]}</button>`).join("")}</div>
  <div id="wk" data-wr="${st.range}">${st.range === "week" || st.range === "month" || st.range === "year" ? pg.dayChips() : ""}</div><div style="display:flex;gap:8px;margin:0 0 10px">${[["n", "الحسابات"], ["o", "الأوردات (" + new Set(K.map(pg.okey)).size + ")"], ["p", "الربح"]].filter((v) => pg.ROLE() !== "staff" || v[0] === "o").map((v) => `<button class="chip ${SV === v[0] ? "on" : ""}" data-sv="${v[0]}" style="flex:1 1 0;justify-content:center;text-align:center;font-size:16px;padding:11px 8px">${v[1]}</button>`).join("")}</div>
  ${SV === "p" ? profTab2(S, inR, PF) + '<div id="slist">' + (pg.PROFIT_ON() ? "" : '<div class="empty">الربح لسه متفعلش</div>') + "</div>" : SV === "n" ? `<div class="sum">
  <div class="sc hero"><span class="lb">إجمالي المبيعات</span><b id="v1">${N2(sum)} ج</b><span class="note">خصم <span id="v5">${N2(disc)}</span> ج</span></div>
  <div class="sc"><span class="lb">الصافي بعد المصاريف</span><b id="v7" class="lg">${N2(sum - rtn - pg.exSum(inR))} ج</b></div>
  <div class="sc"><span class="lb">إجمالي المرتجعات</span><b id="v2" class="neg">${N2(rtn)} ج</b></div>
  <div class="sc"><span class="lb">عدد القطع</span><b id="v4">${K.length}</b></div>
  <div class="sc"><span class="lb">المصاريف</span><b id="v6" class="exp">${N2(pg.exSum(inR))} ج</b></div>
  <div class="sc wide"><span class="lb">الفلوس بعد المرتجعات</span><b id="v3">${N2(sum - rtn)} ج</b><div class="cw"><div class="r"><span>كاش</span><b id="v8">${N2(pg.payTot(S, RT).cash)} ج</b></div><div class="r"><span>محافظ</span><b id="v9">${N2(pg.payTot(S, RT).wallet)} ج</b></div></div></div>
</div>
  <div style="display:flex;gap:8px;justify-content:flex-end;margin:0 0 8px">${pg.ROLE() === "admin" ? '<button class="btn g" id="rpx" style="font-size:13px;padding:7px 14px">📊 التقارير</button>' : ""}<button class="btn g" id="rpc" style="font-size:13px;padding:7px 14px">نسخ التقرير</button></div><div id="rpt"></div>
  <div class="chips st">${["e"].map((k) => STB[k]).join("")}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${st.editSales ? "تم" : "تعديل المبيعات"}</button></div>` : `<input id="sq2" placeholder="ابحث بالاسم أو الكود أو السعر…" value="${pg.esc(st.sq2)}">
  <div class="chips" style="padding:6px 0">${[["all", "كل الدفع"], ["cash", "كاش"], ["wallet", "محفظة"], ["split", "مقسّم"]].map(([k, l2]) => `<button class="chip ${st.payF === k ? "on" : ""}" data-pf="${k}">${l2}</button>`).join("")}</div>
  <div class="chips st">${["s", "r"].map((k) => STB[k]).join("")}</div>
  <div style="display:flex;justify-content:flex-end;margin:2px 0 8px"><button class="btn g" id="es" style="font-size:13px;padding:7px 14px">${st.editSales ? "تم" : "تعديل المبيعات"}</button></div>`}
  <div id="slist"></div>
  <div style="height:70px"></div>`;
    document.querySelectorAll("[data-r]").forEach((b) => b.onclick = () => {
      st.range = b.dataset.r;
      st.wday = -1;
      st.ywk = -1;
      upd2();
    });
    document.querySelectorAll("[data-st]").forEach((b) => b.onclick = () => {
      const pv = pg.viewState();
      st.stab = b.dataset.st;
      upd2();
      const nv = pg.viewState();
      if (nv.st.stab !== pv.st.stab || nv.tab !== pv.tab || nv.st.sview !== pv.st.sview) pg.viewPush(pv);
    });
    bindWk2();
    if (pg.$("#sq2")) pg.$("#sq2").oninput = (e) => {
      st.sq2 = e.target.value;
      salesList2();
    };
    document.querySelectorAll("[data-pf]").forEach((b) => b.onclick = () => {
      st.payF = b.dataset.pf;
      upd2();
    });
    if (pg.$("#rpc")) pg.$("#rpc").onclick = () => {
      const [f, t] = pg.rng();
      pg.copyTxt(pg.repText(f, t, pg.repLabel(f, t)), pg.$("#rpt"));
    };
    if (pg.$("#rpx")) pg.$("#rpx").onclick = pg.openReports;
    document.querySelectorAll("[data-sv]").forEach((b) => b.onclick = () => {
      if (st.sview === b.dataset.sv) return;
      const pv = pg.viewState();
      st.sview = b.dataset.sv;
      st.editSales = false;
      renderSales2();
      const nv = pg.viewState();
      if (nv.st.sview !== pv.st.sview || nv.st.stab !== pv.st.stab) pg.viewPush(pv);
    });
    if (pg.$("#de")) pg.$("#de").onclick = pg.dayEnd;
    if (pg.$("#ds")) pg.$("#ds").onclick = pg.dayStart;
    {
      const dc = pg.$("#dayc");
      if (dc) {
        if (sc0 != null) dc.scrollLeft = sc0;
        else {
          const a = dc.querySelector(".on");
          if (a) dc.scrollLeft += a.getBoundingClientRect().left + a.offsetWidth / 2 - (dc.getBoundingClientRect().left + dc.clientWidth / 2);
        }
      }
    }
    if (st.stab === "e" && pg.$("#es")) pg.$("#es").style.display = "none";
    if (pg.$("#es")) pg.$("#es").onclick = () => {
      st.editSales = !st.editSales;
      renderSales2();
    };
    if (SV === "p") {
      if (pg.PROFIT_ON()) fixList2();
    } else salesList2();
    pg.animAll();
  }
  const FIXC = ["إيجار", "كهرباء ومياه", "مرتبات", "إنترنت وتليفون"];
  function profTab2(S, inR, PF) {
    const ex = pg.expenses().filter((e) => inR(e.ts)), tot2 = ex.reduce((a, e) => a + (+e.amount || 0), 0), fx = ex.filter((e) => FIXC.includes(e.cat)).reduce((a, e) => a + (+e.amount || 0), 0);
    return `<div class="sum"><div class="sc ne big"><span class="tt">الربح الإجمالي (بيع − شراء)</span><b id="v10">${pg.PROFIT_ON() ? N2(PF.p) + " ج" : "—"}</b><div class="cw"><div class="r"><span>النسبة</span><b id="v11">${pg.PROFIT_ON() && PF.b > 0 ? Math.round(PF.p / PF.b * 100) + "%" : "—"}</b></div></div></div><div class="sc">مصاريف عادية<b id="v13">${pg.PROFIT_ON() ? N2(tot2 - fx) + " ج" : "—"}</b></div><div class="sc">مصاريف ثابتة<b id="v14">${pg.PROFIT_ON() ? N2(fx) + " ج" : "—"}</b></div><div class="sc vi big">صافي الربح بعد كل التكاليف<b id="v12">${pg.PROFIT_ON() ? N2(PF.p - tot2) + " ج" : "—"}</b></div></div><div id="pnote" class="dis" style="margin:-2px 2px 8px;font-size:12px">${pg.PROFIT_ON() && PF.m ? PF.m + " قطعة من غير سعر شراء مش داخلة في الربح" : ""}</div>`;
  }
  function fixList2() {
    const [from, to] = pg.rng(), inR = (ts) => ts >= from && ts < to, l = pg.expenses().filter((e) => inR(e.ts) && FIXC.includes(e.cat));
    pg.$("#slist").innerHTML = '<div class="sub" style="margin:0 2px 8px">الإيجار والمرتبات والفواتير بتتسجل مرة في الشهر، اختار نوعها من القايمة وبتتخصم من الربح.</div><button class="btn" id="ae" style="width:100%;margin-bottom:10px">+ إضافة مصروف ثابت</button>' + (l.length ? l.map((e) => `<div class="sale" data-ex="${pg.esc(e.id)}" style="cursor:pointer"><div class="grow"><div class="nm">${pg.esc(e.title || e.cat)}${e.title ? ` <span class="mut" style="font-weight:400;font-size:12px">• ${pg.esc(e.cat)}</span>` : ""}</div><div class="sub">${dy2(e.ts)}${e.note ? " • " + pg.esc(e.note) : ""}</div></div><b class="xp">−${N2(e.amount)} ج</b></div>`).join("") : '<div class="empty">مفيش مصاريف ثابتة في الفترة دي</div>');
    pg.$("#ae").onclick = () => pg.expSheet();
    document.querySelectorAll("[data-ex]").forEach((r) => r.onclick = () => pg.expSheet(pg.expenses().find((e) => e.id === r.dataset.ex)));
  }
  function bindWk2() {
    document.querySelectorAll("[data-wd]").forEach((b) => b.onclick = () => {
      if (st.range === "year" && st.wday !== +b.dataset.wd) st.ywk = -1;
      st.wday = +b.dataset.wd;
      upd2();
    });
    document.querySelectorAll("[data-yw]").forEach((b) => b.onclick = () => {
      st.ywk = +b.dataset.yw;
      upd2();
    });
  }
  function upd2() {
    if (st.sview === "p" || !pg.$("#slist")) {
      renderSales2();
      return;
    }
    const hasN = !!pg.$("#v1");
    const [from, to] = pg.rng(), inR = (ts) => ts >= from && ts < to;
    const S = pg.sales().filter((s) => inR(s.ts)), K = S.filter((s) => !s.ret), RT = pg.sales().filter((s) => s.ret && inR(s.ret));
    const sum = S.reduce((a, s) => a + s.price, 0), rtn = RT.reduce((a, s) => a + (+s.refund || 0), 0), disc = K.reduce((a, s) => a + s.list - s.price, 0);
    document.querySelectorAll("[data-r]").forEach((b) => b.classList.toggle("on", st.range === b.dataset.r));
    document.querySelectorAll("[data-st]").forEach((b) => b.classList.toggle("on", st.stab === b.dataset.st));
    const wk = pg.$("#wk");
    if (wk) {
      if (st.range === "week" || st.range === "month" || st.range === "year") {
        if (!pg.$("#dayc") || wk.dataset.wr !== st.range || st.range === "year") {
          wk.innerHTML = pg.dayChips();
          wk.dataset.wr = st.range;
          bindWk2();
          const dc = pg.$("#dayc"), a = dc && dc.querySelector(".on");
          if (a) dc.scrollLeft += a.getBoundingClientRect().left + a.offsetWidth / 2 - (dc.getBoundingClientRect().left + dc.clientWidth / 2);
        } else document.querySelectorAll("[data-wd]").forEach((b) => b.classList.toggle("on", +b.dataset.wd === st.wday));
      } else if (pg.$("#dayc")) wk.innerHTML = "";
    }
    if (hasN) {
      pg.$("#v1").textContent = N2(sum) + " ج";
      pg.$("#v2").textContent = N2(rtn) + " ج";
      pg.$("#v3").textContent = N2(sum - rtn) + " ج";
      pg.$("#v4").textContent = K.length;
      pg.$("#v5").textContent = N2(disc);
      {
        const pt = pg.payTot(S, RT);
        pg.$("#v8").textContent = N2(pt.cash);
        pg.$("#v9").textContent = N2(pt.wallet);
      }
    }
    {
      const ex = pg.exSum(inR);
      if (hasN) {
        pg.$("#v6").textContent = N2(ex);
        pg.$("#v7").textContent = N2(sum - rtn - ex) + " ج";
      }
      const be = document.querySelector('[data-st="e"]');
      if (be) be.textContent = "المصاريف (" + pg.expenses().filter((e) => inR(e.ts)).length + ")";
      const es = pg.$("#es");
      if (es) es.style.display = st.stab === "e" ? "none" : "";
    }
    pg.animAll();
    const bs = document.querySelector('[data-st="s"]'), br = document.querySelector('[data-st="r"]');
    {
      const sv = document.querySelector('[data-sv="o"]');
      if (sv) sv.textContent = "الأوردات (" + new Set(K.map(pg.okey)).size + ")";
    }
    if (bs) bs.textContent = "المبيعات (" + new Set(K.map(pg.okey)).size + ")";
    if (br) br.textContent = "المرتجعات (" + new Set(RT.map(pg.okey)).size + ")";
    salesList2();
    const sl = pg.$("#slist");
    sl.classList.remove("sw");
    void sl.offsetWidth;
    sl.classList.add("sw");
  }
  function dy2(t) {
    const d = new Date(t);
    return ["الأحد", "الإثنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"][d.getDay()] + " " + d.getDate() + "/" + (d.getMonth() + 1) + " • " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  let GRP = [];
  function orderRow2(g, i) {
    const u = g.units, n = u.length, names = /* @__PURE__ */ new Map();
    u.forEach((x) => names.set(x.name, (names.get(x.name) || 0) + 1));
    const title = [...names].map(([k, v]) => "<span>" + pg.esc(k) + "</span>" + (names.size > 1 ? '<span style="font-weight:400;color:var(--tx);text-align:right">(' + v + ")</span>" : "")).join("");
    const isR = st.stab === "r", sum = u.reduce((a, x) => a + x.price, 0), orig = u.reduce((a, x) => a + x.list, 0), ref = u.reduce((a, x) => a + (+x.refund || 0), 0), hasRet = !isR && g.all.some((x) => x.ret);
    const tm = (t) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const codes = [...new Set(u.map((x) => x.code).filter(Boolean))];
    const code = codes.map((c) => '<div class="mut" style="unicode-bidi:isolate;font-size:13px;line-height:1.35">كود ' + pg.esc(c) + "</div>").join("");
    const wal = u[0].pay === "wallet" ? '<span class="mut" style="font-size:12px">محفظة</span>' : u[0].pay === "split" ? '<span class="mut" style="font-size:12px">مقسّم</span>' : "";
    const price = isR ? `<div style="display:flex;justify-content:space-between;align-items:baseline;width:124px;flex:0 0 124px;white-space:nowrap"><span style="color:var(--red);font-weight:700;font-size:15px">−${N2(ref)} ج</span>${wal}</div>` : `<div style="display:flex;flex-direction:column;align-items:flex-start;text-align:right;width:124px;flex:0 0 124px;line-height:1.25;white-space:nowrap">${orig > sum ? `<span class="mut" style="font-size:11px">${N2(orig)} ج</span><span class="dis" style="font-size:11px">خصم ${N2(orig - sum)}</span>` : ""}<div style="display:flex;justify-content:space-between;align-items:baseline;width:100%"><span class="pr" style="font-size:16px">${N2(sum)} ج</span>${wal}</div></div>`;
    return `<div class="sale" data-gi="${i}" style="cursor:pointer${st.editSales ? ";flex-wrap:wrap;row-gap:8px" : ""}"><div class="grow" style="min-width:0"><div class="nm" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="display:flex;gap:16px;min-width:0"><span style="font-weight:900;font-size:21px;line-height:1.15;color:var(--mut);min-width:26px;text-align:center">${st.NUMS.get(g.key) || ""}</span><div style="min-width:0;display:grid;grid-template-columns:auto auto;column-gap:8px;justify-content:start">${title}</div></div><b class="pr" style="${st.editSales ? "flex:0 0 auto;" : "width:124px;flex:0 0 124px;"}text-align:right;white-space:nowrap">${n} قطعة</b></div>
  <div class="sub" style="margin-top:8px;font-size:15px">${tm(g.all[0].ts)}${isR ? " • اترجعت " + tm(Math.max(...u.map((x) => x.ret))) : ""}${hasRet ? ' • <span style="color:var(--red)">' + (g.all.some((x) => x.exch) ? "فيه استبدال" : "فيه قطع اترجعت") + "</span>" : ""}</div>${st.range === "all" || st.range === "month" || st.range === "year" || st.range === "week" && st.wday < 0 ? `<div class="sub" style="font-size:14px;margin-top:2px">${new Date(g.all[0].ts).getDate()}/${new Date(g.all[0].ts).getMonth() + 1}</div>` : ""}
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:6px;min-height:62px"><div>${code}</div>${price}</div></div>
  ${st.editSales ? isR ? `<div style="align-self:flex-start;flex:none"><button class="btn g" data-er="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">تعديل مرتجع</button></div>` : `<div style="align-self:flex-start;flex:none;display:flex;flex-direction:column;gap:6px"><button class="btn g" data-rt="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">مرتجع</button><button class="btn g" data-xc="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px">استبدال</button></div><div style="flex:0 0 100%;border-top:1px dashed var(--bd)"></div><div style="flex:0 0 100%;display:flex;justify-content:flex-end"><button class="btn r" data-u="${i}" style="padding:4px 12px;font-size:12px;border-radius:8px;white-space:nowrap">إلغاء الأوردر</button></div>` : ""}</div>`;
  }
  function salesList2() {
    st.NUMS = pg.buildNums();
    if (st.stab === "e") {
      expList();
      return;
    }
    if (st.stab === "d") {
      pg.$("#slist").innerHTML = pg.dayLog() + (st.editSales && pg.days().some((d) => d.close) ? '<button class="btn r" id="clrd" style="margin-top:14px;width:100%">مسح سجل الأيام</button>' : "");
      document.querySelectorAll("[data-dg]").forEach((r) => r.onclick = () => pg.dayShifts(+r.dataset.dg));
      if (pg.$("#clrd")) pg.$("#clrd").onclick = () => pg.ask("تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)", "أيوه، امسح", async () => {
        await Promise.all(pg.days().filter((d) => d.close).map((d) => pg.db().collection("days").doc(d.id).delete()));
        st.editSales = false;
        pg.toast("اتمسح سجل الأيام");
      });
      return;
    }
    const [from, to] = pg.rng(), inR = (ts) => ts >= from && ts < to;
    const t = pg.norm(st.sq2), m = (s) => pg.norm([s.name, s.color, s.code, s.size, s.price, s.list, s.cname, s.cphone].join(" ")).includes(t);
    const payOk = (s) => st.payF === "all" || (st.payF === "wallet" ? s.pay === "wallet" : st.payF === "split" ? s.pay === "split" : s.pay !== "wallet" && s.pay !== "split");
    const l = (st.stab === "r" ? pg.sales().filter((s) => s.ret && inR(s.ret)) : pg.sales().filter((s) => inR(s.ts) && !s.ret)).filter(payOk);
    const g = /* @__PURE__ */ new Map(), allBy = /* @__PURE__ */ new Map();
    pg.sales().forEach((s) => {
      const k = pg.okey(s);
      if (!allBy.has(k)) allBy.set(k, []);
      allBy.get(k).push(s);
    });
    l.forEach((s) => {
      const k = pg.okey(s);
      if (!g.has(k)) g.set(k, { key: k, units: [], all: (allBy.get(k) || []).sort((a, b) => a.ts - b.ts) });
      g.get(k).units.push(s);
    });
    GRP = [...g.values()].filter((o) => {
      if (!t) return true;
      const sm = o.units.reduce((a, x) => a + x.price, 0);
      return o.units.some(m) || String(Math.round(sm * 100) / 100) === t || String(Math.round(sm)) === t;
    }).sort((a, b) => b.all[0].ts - a.all[0].ts);
    pg.$("#slist").innerHTML = GRP.length ? GRP.map((o, i) => orderRow2(o, i)).join("") : `<div class="empty">${t ? "مفيش نتائج" : st.stab === "r" ? "مفيش مرتجعات في الفترة دي" : "مفيش مبيعات في الفترة دي"}</div>`;
    if (st.editSales && pg.sales().length) {
      pg.$("#slist").insertAdjacentHTML("beforeend", '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn r" id="clrs" style="padding:5px 12px;font-size:12px;border-radius:8px">مسح كل المبيعات والمرتجعات</button></div>');
      pg.$("#clrs").onclick = () => pg.ask("تمسح كل المبيعات والمرتجعات (" + new Set(pg.sales().map(pg.okey)).size + " أوردر)؟ المخزن مش هيتغير، ومش هينفع ترجعها.", "أيوه، امسح الكل", async () => {
        await Promise.all(pg.sales().map((s) => pg.db().collection("sales").doc(s.id).delete()));
        st.editSales = false;
        pg.toast("اتمسحت كل المبيعات");
      });
    }
    document.querySelectorAll("[data-u]").forEach((b) => b.onclick = () => pg.cancelOrder(GRP[+b.dataset.u].key));
    document.querySelectorAll("[data-rt]").forEach((b) => b.onclick = () => pg.retOrder(GRP[+b.dataset.rt].key));
    document.querySelectorAll("[data-xc]").forEach((b) => b.onclick = () => pg.exOrder(GRP[+b.dataset.xc].key));
    document.querySelectorAll("[data-er]").forEach((b) => b.onclick = () => pg.retEdit(GRP[+b.dataset.er].key));
    document.querySelectorAll("[data-gi]").forEach((r) => r.onclick = (e) => {
      if (e.target.closest("button")) return;
      (st.stab === "r" ? retDetail : pg.saleDetail)(GRP[+r.dataset.gi].key);
    });
  }
  return { renderSales: renderSales2, upd: upd2, bindWk: bindWk2, salesList: salesList2, orderRow: orderRow2, profTab: profTab2, fixList: fixList2, dy: dy2 };
}

// src/data/sync.ts
function createSync(pg) {
  const st = pg.state;
  const $3 = pg.$;
  const LF2 = pg.LF;
  function start() {
    (async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      await Promise.race([pg.LF().init(), sleep(4e3)]);
      const getReal = async () => {
        try {
          return await window.__getFs();
        } catch (e) {
          return null;
        }
      };
      (async () => {
        let r = null;
        while (!r) {
          r = await getReal();
          if (!r) await sleep(8e3);
        }
        const ok = await window.__roleGate();
        if (ok) pg.LF().attach(r);
      })();
      if (!pg.LF().hasCache()) setTimeout(() => {
        if (!st.ready && !document.getElementById("diag")) pg.$("#view").innerHTML = '<div class="empty">مش قادر أوصل لقاعدة البيانات. اتأكد من النت ومن قواعد Firestore.</div>';
      }, 12e3);
      st.db = pg.LF().db;
      const er = () => {
      };
      st.db.collection("items").onSnapshot((s) => {
        st.items = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        st.ready = true;
        pg.rnc("items");
      }, er);
      st.db.collection("sales").onSnapshot((s) => {
        st.sales = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.ts - a.ts);
        st.salesLoaded = true;
        pg.rnc("sales");
        pg.autoClose();
      }, er);
      st.db.collection("stock").onSnapshot((s) => {
        st.stk = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.ts - a.ts);
        pg.rnc("stock");
      }, er);
      st.db.collection("days").onSnapshot((s) => {
        st.days = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.open - a.open);
        pg.rnc("days");
        pg.autoClose();
      }, er);
      st.db.collection("expenses").onSnapshot((s) => {
        st.expenses = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.ts - a.ts);
        pg.rnc("expenses");
      }, er);
      st.db.collection("cfg").onSnapshot((s) => {
        const d = s.docs.find((x) => x.id === "lists"), v = d ? d.data() : {};
        st.cfg = { locs: v.locs || [], grps: v.grps || [], hg: v.hg || [], hl: v.hl || [], gn: v.gn || {}, sz: v.sz || [] };
        {
          const th = s.docs.find((x) => x.id === "theme"), tm = th && th.data().m;
          if (tm && tm !== pg.THM()) {
            st.thmMem = tm;
            try {
              localStorage.setItem("jard-theme", tm);
            } catch (e) {
            }
            pg.applyTheme();
          }
        }
        {
          const bk = s.docs.find((x) => x.id === "backup");
          st.lastBk = bk ? +bk.data().ts || 0 : 0;
        }
        pg.rnc("cfg");
      }, er);
      setInterval(pg.autoClose, 3e4);
    })();
  }
  return { start };
}

// src/data/firebase.ts
function createFirebase(pg) {
  function start() {
    (function() {
      const show2 = (m) => {
        try {
          let e = document.getElementById("errbar");
          if (!e) {
            e = document.createElement("div");
            e.id = "errbar";
            e.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:999;background:#ff6b7d;color:#07070c;font:13px/1.4 system-ui;padding:8px 12px;direction:rtl;text-align:center";
            e.onclick = () => e.remove();
            document.body.appendChild(e);
          }
          e.textContent = "خطأ: " + m + " (دوس هنا للإخفاء)";
        } catch (_) {
        }
      };
      const NF = ["🔴 مشكلة في القاعدة", "قاعدة Firestore مش متعملة. افتح Firebase ← Build ← Firestore Database ← Create database."];
      const M = {
        "sdk": ["🔴 مشكلة في الشبكة أو الاستضافة", "الصفحة فتحت (يعني الاستضافة شغالة) لكن مش قادر أحمّل Firebase. النت ضعيف أو Firebase محجوب على الشبكة دي — جرّب شبكة تانية."],
        "permission-denied": ["🔴 مشكلة في القاعدة (Firestore Rules)", "القواعد رافضة. اتأكد إن القواعد منشورة في Firebase ← Firestore Database ← Rules، وإنك سجلت دخول بكلمة السر."],
        "not-found": NF,
        "failed-precondition": NF,
        "unavailable": ["🟠 مش قادر أوصل لسيرفر Firebase", "النت ضعيف أو Firebase محجوب على الشبكة دي. هحاول تاني لوحدي."],
        "unauthenticated": ["🔴 مشكلة في إعدادات Firebase", "الـ apiKey أو إعدادات firebaseConfig غلط."],
        "resource-exhausted": ["🟠 حد Firebase المجاني خلص", "الحصة اليومية خلصت وهترجع بكرة."]
      };
      let cur = null;
      window.__diag = (code) => {
        try {
          cur = code;
          const m = M[code] || ["🔴 مشكلة غير معروفة", "الكود: " + code];
          let e = document.getElementById("diag");
          if (!e) {
            e = document.createElement("div");
            e.id = "diag";
            e.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:998;color:#07070c;font:13px/1.5 system-ui;padding:10px 12px;border-radius:12px;direction:rtl;text-align:right;box-shadow:0 4px 20px #0008";
            document.body.appendChild(e);
          }
          e.style.background = m[0].indexOf("🟠") === 0 ? "#f4b740" : "#ff6b7d";
          e.innerHTML = "<b></b><div></div>";
          e.firstChild.textContent = m[0];
          e.lastChild.textContent = m[1];
          let rd = false;
          try {
            rd = pg.ready();
          } catch (_) {
          }
          if (!rd) {
            const v = document.getElementById("view");
            if (v) {
              v.innerHTML = '<div class="empty"></div>';
              v.firstChild.textContent = m[0] + " — " + m[1];
            }
          }
        } catch (_) {
        }
      };
      window.__diagOk = (code) => {
        try {
          if (code && cur !== code) return;
          cur = null;
          const e = document.getElementById("diag");
          if (e) e.remove();
        } catch (_) {
        }
      };
      window.addEventListener("error", (ev) => show2(ev.message || "غير معروف"));
      window.addEventListener("unhandledrejection", (ev) => show2(ev.reason && (ev.reason.message || ev.reason.code) || "غير معروف"));
    })();
    const firebaseConfig = {
      apiKey: "AIzaSyC6NThOIKYL_xUFI27Wxc108BMVXDvcDyA",
      authDomain: "store-8d97b.firebaseapp.com",
      projectId: "store-8d97b",
      storageBucket: "store-8d97b.firebasestorage.app",
      messagingSenderId: "371984829100",
      appId: "1:371984829100:web:caef6a4afc615cff0cad09"
    };
    const COLLECTION_PREFIX = "";
    const FB_URLS = ["https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js", "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js"];
    window.ROLE = "none";
    window.UID = "";
    window.__myUid = "";
    window.USEREMAIL = "";
    (function() {
      const st = document.createElement("style");
      st.textContent = "body.staff #tbk,body.staff #trl,body.staff #tdl,body.staff #dl,body.staff #dl2,body.staff #sd,body.staff #m2,body.staff #m3,body.staff #sdelsel,body.staff #clrs,body.staff #clrd,body.staff #xdl,body.staff #tusr,body.staff #trule,body.staff #trep{display:none!important}";
      document.head.appendChild(st);
    })();
    window.setRole = (r) => {
      window.ROLE = r === "admin" ? "admin" : r === "staff" ? "staff" : r === "pending" ? "pending" : "none";
      document.body.classList.toggle("staff", ROLE !== "admin");
      try {
        if (typeof render === "function") render();
      } catch (e) {
      }
      try {
        if (document.getElementById("drw") && typeof toolsSheet === "function") toolsSheet();
      } catch (e) {
      }
    };
    (function() {
      const loadScript = (u) => new Promise((ok, no) => {
        const e = document.createElement("script");
        e.src = u;
        e.async = true;
        e.onload = ok;
        e.onerror = () => no(new Error("load"));
        document.head.appendChild(e);
      });
      let tryP = null, sdkP = null;
      const loadSdk = () => {
        if (!sdkP) sdkP = Promise.race([(async () => {
          if (!window.firebase) await loadScript(FB_URLS[0]);
          if (!firebase.firestore) await loadScript(FB_URLS[1]);
          if (!firebase.auth) await loadScript(FB_URLS[2]);
          if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
          return true;
        })(), new Promise((r) => setTimeout(() => r(null), 15e3))]).catch((e) => {
          console.error("Firebase load failed", e);
          return null;
        }).then((r) => {
          if (!r) {
            sdkP = null;
            window.__diag("sdk");
          } else window.__diagOk("sdk");
          return r;
        });
        return sdkP;
      };
      const AMSG = {
        "auth/wrong-password": "كلمة السر غلط",
        "auth/invalid-credential": "كلمة السر غلط (أو الحساب مش متعمل في Firebase ← Authentication)",
        "auth/invalid-login-credentials": "كلمة السر غلط (أو الحساب مش متعمل في Firebase ← Authentication)",
        "auth/user-not-found": "الحساب مش متعمل. ضيفه في Firebase ← Authentication ← Users",
        "auth/operation-not-allowed": "تسجيل الدخول بالإيميل مش مفعّل. فعّله في Firebase ← Authentication ← Sign-in method",
        "auth/too-many-requests": "محاولات كتير. استنى شوية وجرّب تاني",
        "auth/network-request-failed": "مفيش اتصال بالنت",
        "auth/invalid-api-key": "إعدادات Firebase غلط (apiKey)"
      };
      const signIn = async () => {
        const auth = firebase.auth();
        try {
          await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        } catch (e) {
        }
        const u = await new Promise((res) => {
          const un = auth.onAuthStateChanged((x) => {
            un();
            res(x);
          });
        });
        if (u) {
          window.UID = u.uid;
          window.__myUid = u.uid;
          window.USEREMAIL = u.email || "";
          return;
        }
        await new Promise((done) => {
          const ov = document.createElement("div");
          ov.id = "lock";
          ov.style.cssText = "position:fixed;inset:0;z-index:1000;background:#07070c;color:#efeef8;display:flex;align-items:center;justify-content:center;padding:24px;direction:rtl;font-family:inherit";
          const f = document.createElement("form");
          f.autocomplete = "off";
          f.style.cssText = "width:100%;max-width:340px;display:flex;flex-direction:column;gap:14px;text-align:center";
          const t1 = document.createElement("div");
          t1.style.cssText = "font-size:26px;font-weight:800";
          t1.textContent = "إدارة المتجر";
          const t2 = document.createElement("div");
          t2.style.cssText = "color:#8f8ea8;font-size:13px;line-height:1.6";
          t2.textContent = "سجّل دخول بحسابك. الصلاحية (مسؤول / موظف) بتتحدد من قاعدة البيانات.";
          const em = document.createElement("input");
          em.type = "email";
          em.id = "lkem";
          em.autocomplete = "off";
          em.name = "jard-u";
          em.placeholder = "الإيميل";
          em.value = "";
          em.style.cssText = "font-size:16px;padding:14px;border-radius:14px;border:1px solid #252437;background:#12121c;color:#efeef8;text-align:center;outline:none;direction:ltr";
          const pw = document.createElement("input");
          pw.type = "password";
          pw.id = "lkpw";
          pw.autocomplete = "new-password";
          pw.name = "jard-p";
          pw.placeholder = "كلمة السر";
          pw.value = "";
          pw.style.cssText = "font-size:18px;padding:14px;border-radius:14px;border:1px solid #252437;background:#12121c;color:#efeef8;text-align:center;outline:none";
          const bt = document.createElement("button");
          bt.type = "submit";
          bt.id = "lkbt";
          bt.textContent = "دخول";
          bt.style.cssText = "font-size:17px;font-weight:700;padding:14px;border-radius:14px;border:0;background:#6c63ff;color:#fff";
          const ms = document.createElement("div");
          ms.id = "lkms";
          ms.style.cssText = "min-height:20px;color:#ff6b7d;font-size:14px";
          f.appendChild(t1);
          f.appendChild(t2);
          f.appendChild(em);
          f.appendChild(pw);
          f.appendChild(bt);
          f.appendChild(ms);
          ov.appendChild(f);
          document.body.appendChild(ov);
          try {
            em.value = "";
            pw.value = "";
          } catch (_) {
          }
          setTimeout(() => {
            try {
              em.focus();
            } catch (_) {
            }
          }, 50);
          setTimeout(() => {
            try {
              em.value = "";
              pw.value = "";
            } catch (_) {
            }
          }, 250);
          f.onsubmit = async (ev) => {
            ev.preventDefault();
            const mail = em.value.trim();
            if (!mail) {
              ms.textContent = "اكتب الإيميل";
              return;
            }
            if (!pw.value) {
              ms.textContent = "اكتب كلمة السر";
              return;
            }
            bt.disabled = true;
            bt.textContent = "...";
            ms.textContent = "";
            try {
              const r = await auth.signInWithEmailAndPassword(mail, pw.value);
              window.UID = r && r.user && r.user.uid || "";
              window.__myUid = window.UID;
              window.USEREMAIL = r && r.user && r.user.email || mail;
              ov.remove();
              done();
            } catch (e) {
              ms.textContent = AMSG[e && e.code] || "خطأ: " + (e && (e.code || e.message) || "؟");
              bt.disabled = false;
              bt.textContent = "دخول";
              pw.select();
            }
          };
        });
      };
      window.__logout = () => {
        try {
          localStorage.removeItem("jard_role");
          localStorage.removeItem("jard-email");
        } catch (e) {
        }
        try {
          localStorage.setItem("jard-out", "1");
        } catch (e) {
        }
        const go = () => {
          try {
            location.replace(location.pathname + location.search);
          } catch (e) {
            location.reload();
          }
        };
        try {
          firebase.auth().signOut().then(() => {
            try {
              localStorage.removeItem("jard-out");
            } catch (e) {
            }
            go();
          }).catch(go);
        } catch (e) {
          go();
        }
      };
      const OWNER_UID = "6yqtWHAjZkP7pppc0bhflEpB4Tz1";
      window.__roleGate = async () => {
        let fs;
        try {
          fs = firebase.firestore();
        } catch (e) {
          return false;
        }
        const u = firebase.auth().currentUser;
        if (!u) return false;
        window.__myUid = u.uid;
        window.UID = u.uid;
        window.USEREMAIL = u.email || "";
        const isOwner = u.uid === OWNER_UID;
        let role = "", missing = false;
        try {
          const snap = await fs.collection("users").doc(u.uid).get();
          if (snap && snap.exists) {
            const d = snap.data() || {};
            role = String(d.role || "");
          } else missing = true;
        } catch (e) {
          role = "";
        }
        if (role === "admin" || role === "staff") {
          setRole(role);
          return true;
        }
        if (missing) {
          try {
            await fs.collection("users").doc(u.uid).set({ role: "pending", email: u.email || "", ts: Date.now() });
            missing = false;
            role = "pending";
          } catch (e) {
          }
        }
        setRole(role || "none");
        showGate(role, missing, isOwner);
        return false;
      };
      function showGate(role, missing, isOwner) {
        const RL = (r) => r === "admin" ? "مسؤول" : r === "staff" ? "موظف" : r === "pending" ? "بانتظار التفعيل" : "مش محددة";
        try {
          const o = document.getElementById("gate");
          if (o) o.remove();
        } catch (e) {
        }
        const ov = document.createElement("div");
        ov.id = "gate";
        ov.style.cssText = "position:fixed;inset:0;z-index:1001;background:#07070c;color:#efeef8;display:flex;align-items:flex-start;justify-content:center;padding:24px 18px;direction:rtl;font-family:inherit;overflow:auto";
        const wrap = document.createElement("div");
        wrap.style.cssText = "width:100%;max-width:360px;display:flex;flex-direction:column;gap:12px;text-align:center";
        const h = document.createElement("div");
        h.style.cssText = "font-size:21px;font-weight:800";
        h.textContent = "الصلاحية لسه مش متفعّلة";
        const p = document.createElement("div");
        p.style.cssText = "color:#8f8ea8;font-size:13px;line-height:1.8";
        p.textContent = isOwner ? missing ? "دخلت بحساب صاحب المحل (" + (window.USEREMAIL || "") + ") — لسه مفيش مستند صلاحية للحساب ده في القاعدة." : "دخلت بحساب صاحب المحل (" + (window.USEREMAIL || "") + ") — الصلاحية المتسجلة " + RL(role) + "." : missing ? "دخلت بحساب " + (window.USEREMAIL || "") + " — اتسجل حسابك، بس لسه محتاج تفعيل من صاحب المحل." : "دخلت بحساب " + (window.USEREMAIL || "") + " — الحساب ده متسجل بصلاحية " + RL(role) + "، والتفعيل بيتم من صاحب المحل من شاشة المستخدمين والصلاحيات.";
        const box = document.createElement("div");
        box.style.cssText = "background:#12121c;border:1px solid #252437;border-radius:12px;padding:10px;text-align:start";
        const lb = document.createElement("div");
        lb.style.cssText = "color:#8f8ea8;font-size:12px";
        lb.textContent = "معرّفك (uid)";
        const id = document.createElement("div");
        id.style.cssText = "direction:ltr;text-align:left;unicode-bidi:isolate;font-size:12px;font-weight:700;word-break:break-all;margin-top:4px";
        id.textContent = window.__myUid || "";
        const cp = document.createElement("button");
        cp.textContent = "نسخ المعرّف";
        cp.style.cssText = "margin-top:8px;width:100%;border:1px solid #252437;background:#1b1840;color:#b7aeff;border-radius:9px;padding:9px;font:inherit;font-weight:700";
        cp.onclick = () => {
          try {
            navigator.clipboard.writeText(window.__myUid || "");
            cp.textContent = "اتنسخ ✓";
          } catch (e) {
          }
        };
        box.appendChild(lb);
        box.appendChild(id);
        box.appendChild(cp);
        const steps = document.createElement("div");
        steps.style.cssText = "color:#8f8ea8;font-size:12.5px;line-height:1.9;text-align:start;background:#12121c;border:1px solid #252437;border-radius:12px;padding:10px";
        steps.textContent = "١) افتح Firebase ← Firestore Database ← Data ٢) مجموعة users ← Add document ٣) حط الـ uid فوق في خانة Document ID ٤) ضيف حقل role وقيمته admin ٥) ارجع هنا واضغط تحقق. وبعد كده انشر قواعد Firestore من جوه التطبيق (أدوات ← قواعد Firestore).";
        const bt = document.createElement("button");
        bt.textContent = "تحقق تاني";
        bt.style.cssText = "border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:14px;font:inherit;font-weight:700;font-size:16px";
        bt.onclick = async () => {
          bt.disabled = true;
          bt.textContent = "…";
          const ok = await window.__roleGate();
          if (ok) location.reload();
          else {
            bt.disabled = false;
            bt.textContent = "لسه مش متفعّلة — جرب تاني";
          }
        };
        const lo = document.createElement("button");
        lo.textContent = "تسجيل خروج";
        lo.style.cssText = "border:1px solid #252437;background:none;color:#8f8ea8;border-radius:12px;padding:12px;font:inherit";
        lo.onclick = () => window.__logout && window.__logout();
        wrap.appendChild(h);
        wrap.appendChild(p);
        if (isOwner) {
          const bs = document.createElement("button");
          bs.textContent = "أنا المسؤول — فعّل حسابي";
          bs.style.cssText = "border:0;background:#6c63ff;color:#fff;border-radius:12px;padding:15px;font:inherit;font-weight:800;font-size:16px";
          const note = document.createElement("div");
          note.style.cssText = "color:#cbb46a;font-size:12px;line-height:1.8;background:#1a1710;border:1px solid #3a3218;border-radius:10px;padding:9px;text-align:start";
          note.textContent = "الزرار ده لصاحب المحل بس. القواعد المنشورة بتسمح للتطبيق يسجّل مستند بدور pending، مش يرفع الدور لـ admin من المتصفح.";
          const err = document.createElement("div");
          err.style.cssText = "color:#ff9d9d;font-size:12px;line-height:1.7";
          bs.onclick = async () => {
            bs.disabled = true;
            const t0 = bs.textContent;
            bs.textContent = "بيتفعّل…";
            err.textContent = "";
            const fsx = firebase.firestore();
            try {
              await fsx.collection("users").doc(window.__myUid).set({ role: "admin", email: window.USEREMAIL || "", ts: Date.now() });
              bs.textContent = "اتفعّل ✓";
              location.reload();
              return;
            } catch (e1) {
              try {
                await fsx.collection("users").doc(window.__myUid).set({ role: "pending", email: window.USEREMAIL || "", ts: Date.now() });
                err.textContent = "اتسجل حسابك بدور pending. القواعد المنشورة مش بتسمح للتطبيق يخليك مسؤول لوحده — غيّر role لـ admin مرة واحدة من الكونسول بالخطوات اللي تحت، وبعدها مش هتحتاجها تاني.";
              } catch (e2) {
                err.textContent = "مقدرتش أسجّل الحساب (" + (e2 && (e2.code || e2.message) || "مرفوض") + "). اتأكد من الاتصال، أو استخدم الـ uid والخطوات اللي تحت.";
              }
              bs.disabled = false;
              bs.textContent = t0;
            }
          };
          wrap.appendChild(bs);
          wrap.appendChild(note);
          wrap.appendChild(err);
        } else {
          const n2 = document.createElement("div");
          n2.style.cssText = "color:#cbb46a;font-size:12.5px;line-height:1.9;background:#1a1710;border:1px solid #3a3218;border-radius:10px;padding:10px;text-align:start";
          n2.textContent = "مفيش زرار تفعيل هنا عن قصد: حساب الموظف بيتفعّل من حساب صاحب المحل، من شاشة المستخدمين والصلاحيات. لو انت صاحب المحل، اعمل تسجيل خروج وادخل بحسابك.";
          wrap.appendChild(n2);
        }
        if (isOwner) {
          wrap.appendChild(box);
          wrap.appendChild(steps);
        }
        wrap.appendChild(bt);
        wrap.appendChild(lo);
        ov.appendChild(wrap);
        document.body.appendChild(ov);
      }
      window.__getFs = () => {
        if (window.__fs) return Promise.resolve(window.__fs);
        if (!tryP) tryP = (async () => {
          if (!await loadSdk()) {
            tryP = null;
            return null;
          }
          await signIn();
          const fs = firebase.firestore();
          try {
            fs.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true });
          } catch (e) {
          }
          window.__rawFs = () => fs;
          window.__fs = { collection: (c) => fs.collection(COLLECTION_PREFIX + c) };
          return window.__fs;
        })().catch((e) => {
          console.error(e);
          tryP = null;
          return null;
        });
        return tryP;
      };
      window.claude = { use: async (n) => n === "downloads" ? { save: async ({ filename, data }) => {
        const b = new Blob([data], { type: "application/json" }), u = URL.createObjectURL(b), a = document.createElement("a");
        a.href = u;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4e3);
      } } : null };
    })();
  }
  return { start };
}

// src/data/icons.ts
var IC = {
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  rcpt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/>',
  auto: '<circle cx="12" cy="12" r="9"/><path style="fill:currentColor" d="M12 3v18a9 9 0 0 0 0-18Z"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  /* the four the long-press ring on a piece card uses */
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h2.2l2.6 12.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  bar: '<path d="M3 5v14M7 5v14M11 5v9M15 5v14M19 5v9"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2 2 0 0 0-2 2v7.5A2.5 2.5 0 0 0 6.5 15"/>'
};
var ic2 = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
var ICONS = { IC, ic: ic2 };

// src/data/theme.ts
function createTheme(pg) {
  const st = pg.state;
  const MM = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  const THM2 = () => {
    if (st.thmMem) return st.thmMem;
    try {
      return localStorage.getItem("jard-theme") || "dark";
    } catch (e) {
      return "dark";
    }
  };
  function applyTheme2() {
    const m = THM2();
    document.documentElement.dataset.jt = m === "auto" ? MM && !MM.matches ? "light" : "dark" : m;
    try {
      const c = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      const t = document.querySelector("meta[name=theme-color]");
      if (t && c) t.setAttribute("content", c);
    } catch (e) {
    }
  }
  function setTheme2(t) {
    st.thmMem = t;
    try {
      localStorage.setItem("jard-theme", t);
    } catch (e) {
    }
    applyTheme2();
    try {
      if (pg.db() && pg.ROLE() === "admin") pg.db().collection("cfg").doc("theme").set({ m: t });
    } catch (e) {
    }
  }
  function start() {
    applyTheme2();
    if (MM && MM.addEventListener) MM.addEventListener("change", applyTheme2);
  }
  return { THM: THM2, applyTheme: applyTheme2, setTheme: setTheme2, start };
}

// src/data/toast.ts
function createToast(pg) {
  const $3 = pg.$;
  function toast2(m, undo) {
    const t = pg.$("#toast");
    t.textContent = m;
    t.classList.remove("in");
    void t.offsetWidth;
    t.style.display = "flex";
    t.classList.add("in");
    pg.hap(undo ? [14, 40, 14] : 12);
    if (undo) {
      const b = document.createElement("button");
      b.textContent = "تراجع";
      b.className = "tund";
      b.onclick = async () => {
        b.disabled = true;
        clearTimeout(toast2.h);
        try {
          await undo();
          t.textContent = "اتراجع عن الحذف";
          pg.hap(18);
        } catch (e) {
          t.textContent = "التراجع فشل";
        }
        toast2.h = setTimeout(() => t.style.display = "none", 1800);
      };
      t.appendChild(b);
    }
    clearTimeout(toast2.h);
    toast2.h = setTimeout(() => t.style.display = "none", undo ? 2500 : 2600);
  }
  async function delDoc2(c, id) {
    if (pg.ROLE() === "staff" && (c === "items" || c === "expenses" || c === "stock")) return toast2("مش مسموح للموظف");
    const arr = { items: pg.items(), stock: pg.stk(), expenses: pg.expenses() }[c], o = arr.find((x) => x.id === id);
    if (!o) return;
    const { id: _, ...data } = o;
    await pg.db().collection(c).doc(id).delete();
    toast2("اتحذفت", () => pg.db().collection(c).doc(id).set(data));
  }
  return { toast: toast2, delDoc: delDoc2 };
}

// src/data/state.ts
function createState() {
  return {
    db: null,
    items: [],
    stk: [],
    sales: [],
    days: [],
    expenses: [],
    salesLoaded: false,
    tab: "inv",
    q: "",
    cat: "",
    gF: "",
    lF: "",
    lOpen: false,
    cfg: { locs: [], grps: [], hg: [], hl: [], gn: {}, sz: [] },
    range: "today",
    ready: false,
    editSales: false,
    sq2: "",
    stab: "s",
    wday: -1,
    sview: "n",
    lowF: false,
    lastBk: null,
    payF: "all",
    thmMem: null,
    tabAnim: false,
    stkDraft: null,
    stkQ: Promise.resolve()
  };
}
var STATE_KEYS = [
  "db",
  "items",
  "stk",
  "sales",
  "days",
  "expenses",
  "salesLoaded",
  "tab",
  "q",
  "cat",
  "gF",
  "lF",
  "lOpen",
  "cfg",
  "range",
  "ready",
  "editSales",
  "sq2",
  "stab",
  "wday",
  "sview",
  "lowF",
  "lastBk",
  "payF",
  "thmMem",
  "tabAnim",
  "stkDraft",
  "stkQ"
];

// src/screens/count-up.ts
function createCountUp() {
  const lastV = {}, RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animAll2() {
    document.querySelectorAll(".sum b[id^=v]").forEach((el) => {
      const txt = el.textContent, m = txt.match(/-?[\d,]+(\.\d+)?/);
      if (!m) return;
      const to = parseFloat(m[0].replace(/,/g, "")), pre = txt.slice(0, m.index), suf = txt.slice(m.index + m[0].length), from = lastV[el.id] ?? 0;
      lastV[el.id] = to;
      cancelAnimationFrame(el._r);
      if (RM || from === to || document.hidden) return;
      const whole = Number.isInteger(to) && Number.isInteger(from), t0 = performance.now(), dur = 650;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        let v = from + (to - from) * e;
        v = p >= 1 ? to : whole ? Math.round(v) : Math.round(v * 100) / 100;
        el.textContent = pre + N2(v) + suf;
        if (p < 1) el._r = requestAnimationFrame(step);
      };
      el.textContent = pre + N2(from) + suf;
      el._r = requestAnimationFrame(step);
    });
  }
  return { animAll: animAll2 };
}

// src/screens/tabs.ts
function createTabs(pg) {
  const st = pg.state;
  const $3 = pg.$;
  function goTab2(t) {
    if (t === st.tab) {
      pg.render();
      return;
    }
    const pv = pg.viewState();
    st.tabAnim = true;
    st.tab = t;
    st.editSales = false;
    pg.render();
    if (pg.viewState().tab !== pv.tab) pg.viewPush(pv);
  }
  function movePill2() {
    const b = document.querySelector(".tabs button.on"), p = $3("#pill");
    if (!b || !p) return;
    if (!movePill2.init) {
      p.style.transition = "none";
      p.style.left = b.offsetLeft + "px";
      p.style.width = b.offsetWidth + "px";
      void p.offsetWidth;
      p.style.transition = "";
      movePill2.init = 1;
    } else {
      p.style.left = b.offsetLeft + "px";
      p.style.width = b.offsetWidth + "px";
    }
  }
  function start() {
    document.addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest(".btn,.chip,.card,.tabs button")) pg.hap(6);
    }, { passive: true });
    {
      const inField = (e) => e.target && e.target.closest && e.target.closest("input,textarea,select");
      ["contextmenu", "selectstart", "dragstart"].forEach((t) => document.addEventListener(t, (e) => {
        if (!inField(e)) e.preventDefault();
      }));
    }
    $3("#t1").onclick = () => goTab2("inv");
    $3("#t2").onclick = () => goTab2("sales");
    $3("#t3").onclick = () => goTab2("stk");
    $3("#tools").onclick = () => pg.toolsSheet();
    window.addEventListener("resize", () => {
      const p = $3("#pill");
      if (p) {
        p.style.transition = "none";
        movePill2.init = 0;
        movePill2();
        void p.offsetWidth;
        p.style.transition = "";
      }
    });
  }
  return { goTab: goTab2, movePill: movePill2, start };
}

// src/data/lists.ts
function createLists(pg) {
  const LOW2 = 2;
  const LOCS2 = ["أ", "ب", "ت", "ث", "ج"], GRPS2 = [["kg", "أطفال بناتي"], ["kb", "أطفال أولادي"], ["ab", "كبار أولادي"], ["ag", "كبار بناتي"]];
  const allLocs2 = () => [...LOCS2.filter((l) => !(pg.cfg().hl || []).includes(l)), ...pg.cfg().locs || []], allGrps2 = () => [...GRPS2.filter((g) => !(pg.cfg().hg || []).includes(g[0])).map((g) => [g[0], (pg.cfg().gn || {})[g[0]] || g[1]]), ...(pg.cfg().grps || []).map((g) => [g.k, g.n])];
  const grpName2 = (k) => (allGrps2().find((g) => g[0] === k) || ["", ""])[1];
  const addRow2 = () => `<div style="display:flex;gap:8px;margin:6px 0"><input id="eai" placeholder="${pg.getEd().addMode === "l" ? "اسم المكان الجديد" : "اسم القسم الجديد"}" style="flex:1 1 0;min-width:0"><button class="btn g" id="eaa">إضافة</button></div>`;
  const renLRow2 = () => `<div style="display:flex;gap:8px;margin:6px 0"><input id="elri" value="${pg.esc(pg.getEd().renL)}" style="flex:1 1 0;min-width:0"><button class="btn g" id="elrb">حفظ</button></div>`;
  const renRow2 = () => `<div style="display:flex;gap:8px;margin:6px 0"><input id="eri" value="${pg.esc(grpName2(pg.getEd().renK))}" style="flex:1 1 0;min-width:0"><button class="btn g" id="erb">حفظ</button></div>`;
  const szPr2 = (it, x) => pg.spOf(it, x) !== +it.price ? `<div class="sub" style="font-weight:600">${N2(pg.spOf(it, x))} ج</div>` : "";
  return { LOW: LOW2, LOCS: LOCS2, GRPS: GRPS2, allLocs: allLocs2, allGrps: allGrps2, grpName: grpName2, addRow: addRow2, renLRow: renLRow2, renRow: renRow2, szPr: szPr2 };
}

// src/data/dom.ts
var $ = (sel) => document.querySelector(sel);

// src/data/haptics.ts
var hap = (pattern) => {
  try {
    navigator.vibrate && navigator.vibrate(pattern);
  } catch (e) {
  }
};

// src/data/codes.ts
var normCode = (s) => String(s || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\s+/g, " ").trim();
function createToStock(pg) {
  async function toStock2(it) {
    const { id, photo, photos, ...rest } = it;
    await pg.db().collection("stock").doc(pg.uid("k")).set({ photo: pg.photosOf(it)[0] || "", photos: pg.photosOf(it), note: it.name, ts: Date.now(), itemId: id, item: rest });
    await pg.db().collection("items").doc(id).delete();
  }
  return { toStock: toStock2 };
}

// src/data/version.ts
var APP_VER = "3.16";

// src/screens/stock.ts
var stockState = { mode: null, sel: /* @__PURE__ */ new Set() };
var resetStockMode = () => {
  stockState.mode = null;
  stockState.sel.clear();
};
var setStockMode = (m) => {
  stockState.mode = m;
  stockState.sel.clear();
};
var MBAR_GAP = 14;
var BODY_RESERVE = 80;
var mbarReserve = (h) => Math.max(0, Math.ceil(+h || 0) + MBAR_GAP - BODY_RESERVE);
function reserveBar(vw) {
  const g = vw.querySelector("#sgrid");
  if (!g) return;
  const b = vw.querySelector(".mbar");
  if (!b) {
    g.style.paddingBottom = "";
    return;
  }
  const h = b.getBoundingClientRect().height || 48;
  g.style.paddingBottom = "calc(" + mbarReserve(h) + "px + env(safe-area-inset-bottom,0px))";
}
function createStockScreen(d) {
  let search = "", filter = "all", shellCache = null;
  function render3() {
    const m = stockState.mode, n = d.stk().length, t = d.norm(search);
    const filtered = () => {
      const qq = d.norm(search);
      return d.stk().filter((x) => {
        if (filter === "det" && !x.item) return false;
        if (filter === "code" && !(x.code && !x.item)) return false;
        if (filter === "noph" && d.photosOf(x).length) return false;
        if (!qq) return true;
        const blob = [x.note, x.code, x.item && x.item.name, x.item && x.item.code, x.item && x.item.color, x.item && x.item.cat, (x.item && x.item.sizes || []).map(d.szT).join(" ")].filter(Boolean).join(" ");
        return d.norm(blob).includes(qq);
      });
    };
    const base = filtered();
    const cardH = (x) => {
      const on = stockState.sel.has(x.id), np = d.photosOf(x).length;
      return `<div class="card" data-s="${x.id}" style="${m === "del" && on ? "outline:3px solid var(--red);outline-offset:-3px;" : ""}">${stkCover(x)}${m === "del" ? `<span style="position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:${on ? "var(--red)" : "rgba(0,0,0,.4)"};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${on ? "✓" : ""}</span>` : ""}${m === "org" && np > 1 ? `<span style="position:absolute;top:8px;inset-inline-start:8px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${np} صور</span>` : ""}${stkBody(x)}</div>`;
    };
    const top = !m ? `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input id="stkq" placeholder="ابحث في المخزون بالكود أو الاسم…" value="${d.esc(search)}" style="flex:1 1 0;min-width:0">${n ? `<button class="btn g" id="sedit" style="padding:7px 12px;font-size:13px;border-radius:18px;white-space:nowrap">تعديل</button>` : ""}</div>
    <div class="chips" style="padding:0 0 8px">${[["all", "الكل (" + n + ")"], ["det", "بتفاصيل"], ["code", "كود بس"], ["noph", "من غير صور"]].map(([k, l]) => `<button class="chip ${filter === k ? "on" : ""}" data-sf="${k}">${l}</button>`).join("")}</div>` : `<div class="sub" style="margin-bottom:10px">${m === "del" ? "اضغط على القطع اللي عايز تحذفها" : "اضغط ضغطة طويلة على مربع واسحبه فوق مربع تاني علشان يتجمعوا. واضغط على أي مربع لفتحه ونقل صوره."}</div>`;
    const bar = m === "del" ? `<div class="mbar"><span class="grow" style="font-size:14px">${stockState.sel.size} مختار</span><button class="btn g" id="sall" style="padding:7px 12px;font-size:13px">${stockState.sel.size === n ? "إلغاء التحديد" : "تحديد الكل"}</button><button class="btn r" id="sdelsel" style="padding:7px 14px;font-size:13px" ${stockState.sel.size ? "" : "disabled"}>حذف</button><button class="btn" id="sdone" style="padding:7px 14px;font-size:13px">تم</button></div>` : m === "org" ? `<div class="mbar"><span class="grow" style="font-size:14px">وضع الترتيب</span><button class="btn" id="sdone" style="padding:7px 18px;font-size:13px">تم</button></div>` : `<button class="fab" id="addS">+ إضافة${d.draft() && d.draft().items.length ? " (" + d.draft().items.length + ")" : ""}</button>`;
    const gh = base.length ? base.map(cardH).join("") : `<div class="empty" style="grid-column:1/-1">${d.ready() ? n ? "مفيش نتائج" : 'المخزون فاضي. دوس "+ إضافة".' : "جاري التحميل…"}</div>`;
    const bindCard = (c) => {
      const id = c.dataset.s;
      c.onclick = () => {
        if (m === "del") {
          stockState.sel.has(id) ? stockState.sel.delete(id) : stockState.sel.add(id);
          render3();
        } else if (m === "org") boxOpen(id);
        else stkShow2(id);
      };
      if (m === "org") dragTile(c, stkMerge);
    };
    const shell = top + "" + bar, vw = d.$("#view"), g0 = vw.querySelector("#sgrid");
    if (g0 && shellCache === shell) {
      const tmp = document.createElement("div");
      tmp.innerHTML = gh;
      d.morphGrid(g0, tmp, "s", bindCard);
    } else {
      vw.innerHTML = `${top}<div class="grid" id="sgrid">${gh}</div>${bar}`;
      shellCache = shell;
      vw.querySelectorAll("#sgrid>[data-s]").forEach((e) => {
        e._h = e.outerHTML;
        bindCard(e);
      });
    }
    reserveBar(vw);
    const done = () => {
      stockState.mode = null;
      stockState.sel.clear();
      render3();
    };
    if (d.$("#stkq")) {
      d.$("#stkq").oninput = (e) => {
        search = e.target.value;
        const g1 = d.$("#sgrid");
        if (!g1) return;
        const l2 = filtered(), tmp = document.createElement("div");
        tmp.innerHTML = l2.length ? l2.map(cardH).join("") : `<div class="empty" style="grid-column:1/-1">مفيش نتائج</div>`;
        d.morphGrid(g1, tmp, "s", bindCard);
      };
    }
    document.querySelectorAll("[data-sf]").forEach((b) => b.onclick = () => {
      filter = b.dataset.sf;
      shellCache = null;
      render3();
    });
    if (d.$("#sedit")) d.$("#sedit").onclick = stkEditMenu;
    if (d.$("#sdone")) d.$("#sdone").onclick = done;
    if (d.$("#addS")) d.$("#addS").onclick = stkAdd;
    if (d.$("#sall")) d.$("#sall").onclick = () => {
      if (stockState.sel.size === d.stk().length) stockState.sel.clear();
      else d.stk().forEach((x) => stockState.sel.add(x.id));
      render3();
    };
    if (d.$("#sdelsel")) d.$("#sdelsel").onclick = async () => {
      const ids = [...stockState.sel];
      if (!ids.length) return;
      d.$("#sdelsel").disabled = true;
      try {
        await stkDelIds(ids);
        stockState.sel.clear();
        stockState.mode = null;
        render3();
      } catch (e) {
        d.toast("الحذف فشل، جرب تاني");
        render3();
      }
    };
  }
  function dragTile(t, onDrop) {
    let timer = null, sx = 0, sy = 0, act = false, cl = null, over = null, cw = 0, chh = 0;
    const clean = () => {
      clearTimeout(timer);
      if (cl) {
        cl.remove();
        cl = null;
      }
      if (over) {
        over.style.outline = "";
        over = null;
      }
      t.style.opacity = "";
      act = false;
      window.__drag = 0;
    };
    t.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      act = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        act = true;
        window.__drag = 1;
        d.hap(15);
        const r = t.getBoundingClientRect();
        cw = r.width;
        chh = r.height;
        cl = t.cloneNode(true);
        cl.style.cssText = "position:fixed;z-index:60;pointer-events:none;margin:0;width:" + cw + "px;left:" + r.left + "px;top:" + r.top + "px;opacity:.93;transform:scale(1.06);box-shadow:0 14px 32px rgba(0,0,0,.5)";
        document.body.appendChild(cl);
        t.style.opacity = ".3";
      }, 220);
    }, { passive: true });
    t.addEventListener("touchmove", (e) => {
      const p = e.touches[0];
      if (!act) {
        if (Math.hypot(p.clientX - sx, p.clientY - sy) > 9) clearTimeout(timer);
        return;
      }
      if (e.cancelable) e.preventDefault();
      cl.style.left = p.clientX - cw / 2 + "px";
      cl.style.top = p.clientY - chh / 2 + "px";
      if (p.clientY < 150) window.scrollBy(0, -12);
      else if (p.clientY > innerHeight - 90) window.scrollBy(0, 12);
      const el = document.elementFromPoint(p.clientX, p.clientY), tg = el && el.closest ? el.closest("[data-s]") : null, nt = tg && tg !== t ? tg : null;
      if (nt !== over) {
        if (over) over.style.outline = "";
        over = nt;
        if (over) {
          over.style.outline = "3px solid var(--ac)";
          over.style.outlineOffset = "-3px";
          d.hap(6);
        }
      }
    }, { passive: false });
    t.addEventListener("touchend", (e) => {
      if (!act) {
        clean();
        return;
      }
      if (e.cancelable) e.preventDefault();
      const tg = over;
      clean();
      if (tg) onDrop(t.dataset.s, tg.dataset.s);
    }, { passive: false });
    t.addEventListener("touchcancel", clean);
  }
  async function stkMerge(a, b) {
    const s = d.stk().find((x) => x.id === a), t = d.stk().find((x) => x.id === b);
    if (!s || !t || a === b) return;
    if (s.item) return d.toast("القطعة دي ليها تفاصيل، افتحها وانقلها للمعرض الأول");
    if (s.code) return d.toast("القطعة دي ليها كود وعدد، مينفعش تتجمع");
    const old = d.photosOf(t), np = [...old, ...d.photosOf(s)], { id: _, ...sd } = s;
    try {
      await d.db().collection("stock").doc(b).update({ photo: np[0], photos: np });
      await d.db().collection("stock").doc(a).delete();
      d.toast("اتجمّعوا (" + np.length + " صور)", async () => {
        await d.db().collection("stock").doc(a).set(sd);
        await d.db().collection("stock").doc(b).update({ photo: old[0] || "", photos: old });
      });
    } catch (e) {
      d.toast("فشل، جرب تاني");
    }
  }
  async function stkDelIds(ids) {
    if (d.ROLE() === "staff") return d.toast("مش مسموح للموظف");
    const snap = ids.map((id) => d.stk().find((x) => x.id === id)).filter(Boolean).map((x) => {
      const { id, ...d2 } = x;
      return [id, d2];
    });
    await Promise.all(snap.map(([id]) => d.db().collection("stock").doc(id).delete()));
    d.toast("اتحذف " + snap.length + (snap.length === 1 ? " مربع" : " مربعات"), () => Promise.all(snap.map(([id, d2]) => d2.db().collection("stock").doc(id).set(d2))));
  }
  function stkEditMenu() {
    d.sheet(`<div class="nm" style="font-size:18px">تعديل المخزن</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
  <button class="btn g" id="m1" style="padding:14px;font-size:16px;text-align:start">ترتيب الصور وتجميعها<br><small class="mut" style="font-weight:400">اسحب مربع فوق مربع، أو افتح مربع وانقل صوره</small></button>
  <button class="btn g" id="m2" style="padding:14px;font-size:16px;text-align:start">اختيار وحذف<br><small class="mut" style="font-weight:400">حدد القطع اللي عايز تحذفها</small></button>
  <button class="btn r" id="m3" style="padding:14px;font-size:16px;text-align:start">حذف كل المخزن<br><small style="font-weight:400">${d.stk().length} مربع</small></button></div>
  <button class="btn g" id="m0" style="margin-top:12px;width:100%">إغلاق</button>`);
    d.$("#m0").onclick = d.close;
    d.$("#m1").onclick = () => {
      d.close();
      setStockMode("org");
      render3();
    };
    d.$("#m2").onclick = () => {
      d.close();
      setStockMode("del");
      render3();
    };
    d.$("#m3").onclick = () => d.ask("تمسح كل المخزن (" + d.stk().length + " مربع)؟ هيظهر زر تراجع لثواني بعد المسح.", "أيوه، امسح الكل", () => stkDelIds(d.stk().map((x) => x.id)));
  }
  async function boxMove(x, idxs, mode, tg) {
    const ph = d.photosOf(x), picked = idxs.map((i) => ph[i]), rest = ph.filter((_, i) => !idxs.includes(i));
    if (!rest.length && x.item) {
      d.toast("القطعة دي ليها تفاصيل، سيب فيها صورة واحدة على الأقل");
      return false;
    }
    const { id: xid, ...xd } = x, created = [], t = Date.now();
    let tOld = null;
    try {
      if (mode === "new") {
        const k = d.uid("k");
        created.push(k);
        await d.db().collection("stock").doc(k).set({ photo: picked[0], photos: picked, note: "", ts: t });
      } else if (mode === "each") await Promise.all(picked.map((p, j) => {
        const k = d.uid("k");
        created.push(k);
        return d.db().collection("stock").doc(k).set({ photo: p, photos: [p], note: "", ts: t + j });
      }));
      else if (mode === "to") {
        tOld = d.photosOf(tg);
        const np = [...tOld, ...picked];
        await d.db().collection("stock").doc(tg.id).update({ photo: np[0], photos: np });
      }
      if (rest.length) await d.db().collection("stock").doc(xid).update({ photo: rest[0], photos: rest });
      else await d.db().collection("stock").doc(xid).delete();
      d.toast(mode === "del" ? "اتحذفت " + picked.length + (picked.length === 1 ? " صورة" : " صور") : "اتنقلت " + picked.length + (picked.length === 1 ? " صورة" : " صور"), async () => {
        await d.db().collection("stock").doc(xid).set(xd);
        await Promise.all(created.map((k) => d.db().collection("stock").doc(k).delete()));
        if (tOld) await d.db().collection("stock").doc(tg.id).update({ photo: tOld[0] || "", photos: tOld });
      });
      return true;
    } catch (e) {
      d.toast("فشل، جرب تاني");
      return false;
    }
  }
  function boxOpen(id, sel) {
    const x = d.stk().find((i) => i.id === id);
    if (!x) return d.close();
    const ph = d.photosOf(x);
    sel = sel || /* @__PURE__ */ new Set();
    const ns = sel.size;
    d.sheet(`<div class="nm" style="font-size:18px">${d.esc(x.item && x.item.name || x.note || "مربع")} (${ph.length} ${ph.length === 1 ? "صورة" : "صور"})</div><div class="sub" style="margin-top:2px">اضغط على الصور اللي عايزها وبعدين اختار</div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ph.map((u, i) => `<div data-bi="${i}" style="position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;outline:${sel.has(i) ? "3px solid var(--ac)" : "0"};outline-offset:-3px"><img src="${d.esc(u)}" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block;${sel.has(i) ? "opacity:.65" : ""}">${sel.has(i) ? '<span style="position:absolute;top:6px;inset-inline-start:6px;width:24px;height:24px;border-radius:50%;background:var(--ac);color:var(--acx);display:flex;align-items:center;justify-content:center;font-weight:700">✓</span>' : ""}</div>`).join("")}</div>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
  ${ph.length > 1 ? `<button class="btn g" id="bnw" ${ns ? "" : "disabled"}>مربع جديد بالصور المختارة${ns ? " (" + ns + ")" : ""}</button>` : ""}
  ${ns > 1 && ph.length > 1 ? `<button class="btn g" id="beh">كل صورة في مربع لوحدها</button>` : ""}
  <button class="btn g" id="bmv" ${ns ? "" : "disabled"}>نقل لمربع تاني…</button>
  <button class="btn r" id="bdl" ${ns ? "" : "disabled"}>حذف الصور المختارة</button></div>`);
    document.querySelectorAll("[data-bi]").forEach((d2) => d2.onclick = () => {
      const i = +d2.dataset.bi;
      sel.has(i) ? sel.delete(i) : sel.add(i);
      boxOpen(id, sel);
    });
    const run = async (mode, tg) => {
      const ok = await boxMove(x, [...sel].sort((a, b) => a - b), mode, tg);
      if (ok) d.close();
    };
    if (d.$("#bnw")) d.$("#bnw").onclick = () => run("new");
    if (d.$("#beh")) d.$("#beh").onclick = () => run("each");
    d.$("#bdl").onclick = () => run("del");
    d.$("#bmv").onclick = () => boxPick(x, sel);
  }
  function boxPick(x, sel) {
    const others = d.stk().filter((o) => o.id !== x.id);
    d.sheet(`<div class="nm" style="font-size:18px">انقل ${sel.size} ${sel.size === 1 ? "صورة" : "صور"} لأنهي مربع؟</div>
  ${others.length ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${others.map((o) => `<div class="card" data-tg="${o.id}">${d.coverH(d.photosOf(o))}</div>`).join("")}</div>` : '<div class="empty">مفيش مربعات تانية. استخدم "مربع جديد بالصور المختارة".</div>'}`, () => boxOpen(x.id, sel));
    document.querySelectorAll("[data-tg]").forEach((c) => c.onclick = async () => {
      const tg = d.stk().find((o) => o.id === c.dataset.tg);
      if (!tg) return;
      const ok = await boxMove(x, [...sel].sort((a, b) => a - b), "to", tg);
      if (ok) d.close();
    });
  }
  function stkCover(x) {
    const ph = d.photosOf(x);
    if (!ph.length && x.code && !x.item) return `<div class="ph" style="aspect-ratio:3/2;flex-direction:column;line-height:1.15"><b style="font-size:34px;color:var(--ac);font-variant-numeric:tabular-nums">${+x.qty || 1}</b><span>قطعة</span></div>`;
    return d.coverH(ph);
  }
  function stkBody(x) {
    const code = x.code || x.item && x.item.code || "", nm = x.item && x.item.name || x.note || "", co = x.code && !x.item && !d.photosOf(x).length;
    return `<div class="b">${nm || !code ? `<div class="nm">${d.esc(nm || "بدون اسم")}</div>` : ""}${x.item ? `<div class="sub">${N(x.item.price)} ج • ${d.tot(x.item)} قطعة</div>` : x.code && !co && (+x.qty || 1) > 1 ? `<div class="sub">${+x.qty} قطعة</div>` : ""}${code ? `<div style="direction:ltr;text-align:left;unicode-bidi:isolate;font-weight:700;font-size:${co ? 16 : 14}px;margin-top:${nm ? 4 : 0}px">${d.esc(code)}</div>` : ""}</div>`;
  }
  function kcBind() {
    const inp = d.$("#kc"), kq = d.$("#kq"), btn = d.$("#kca"), st = d.$("#kcs");
    if (!inp || !btn || !kq) return;
    let cnt = 0;
    const go = async () => {
      const code = d.normCode(inp.value);
      if (!code) {
        inp.focus();
        return;
      }
      const add = Math.min(1e5, Math.max(1, Math.floor(+d.normCode(kq.value)) || 1));
      inp.value = "";
      kq.value = "";
      inp.focus();
      const k = code.toLowerCase(), ex = d.stk().find((s) => s.code && String(s.code).toLowerCase() === k);
      try {
        let n = add;
        if (ex) {
          n = (+ex.qty || 1) + add;
          await d.db().collection("stock").doc(ex.id).update({ qty: n });
        } else await d.db().collection("stock").doc(d.uid("k")).set({ code, qty: add, photo: "", photos: [], note: "", ts: Date.now() });
        cnt += add;
        d.hap(10);
        st.style.color = ex ? "var(--amb)" : "var(--ac)";
        st.textContent = (ex ? "اتكرر الكود " : "كود جديد ") + (ex ? ex.code : code) + " • العدد " + n + " • اتسجل " + cnt + " قطعة";
      } catch (e) {
        st.style.color = "var(--red)";
        st.textContent = "الحفظ فشل، جرب تاني";
      }
    };
    btn.onclick = go;
    inp.onkeydown = kq.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
    };
  }
  function kcRow(x) {
    return `<div class="row" style="margin-top:6px"><div class="grow"><div class="sub">الكود</div><b style="direction:ltr;unicode-bidi:isolate;display:inline-block">${d.esc(x.code)}</b></div><button class="btn g" id="kdn" style="padding:6px 14px;font-size:18px">−</button><input id="kq" type="number" inputmode="numeric" enterkeyhint="done" min="1" value="${+x.qty || 1}" style="width:76px;flex:0 0 76px;min-width:0;text-align:center;font-size:18px;font-weight:700;padding:6px 4px"><button class="btn g" id="kup" style="padding:6px 14px;font-size:18px">+</button></div>`;
  }
  function kcShowBind(id) {
    const up = d.$("#kup"), dn = d.$("#kdn");
    if (!up || !dn) return;
    const set = async (d2) => {
      const x = d2.stk().find((i) => i.id === id);
      if (!x) return;
      const c = +x.qty || 1, n = Math.max(1, c + d2);
      if (n === c) return;
      d2.hap(8);
      try {
        await d2.db().collection("stock").doc(id).update({ qty: n });
        stkShow2(id);
      } catch (e) {
        d2.toast("فشل، جرب تاني");
      }
    };
    const qi = d.$("#kq");
    if (qi) {
      const go = async () => {
        const x = d.stk().find((i) => i.id === id);
        if (!x) return;
        const c = +x.qty || 1, n = Math.max(1, Math.floor(+qi.value) || c);
        if (n === c) {
          qi.value = c;
          return;
        }
        d.hap(8);
        try {
          await d.db().collection("stock").doc(id).update({ qty: n });
          stkShow2(id);
        } catch (e) {
          d.toast("فشل، جرب تاني");
        }
      };
      qi.onblur = go;
      qi.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          qi.blur();
        }
      };
      qi.onfocus = () => {
        qi.placeholder = qi.value;
        qi.value = "";
      };
    }
    up.onclick = () => set(1);
    dn.onclick = () => set(-1);
  }
  const dSrc = (e) => e.d || e.u;
  function normG(G, n) {
    const seen = /* @__PURE__ */ new Set(), out = [];
    (G || []).forEach((l) => {
      const m = l.filter((i) => i < n && !seen.has(i));
      m.forEach((i) => seen.add(i));
      if (m.length) out.push(m);
    });
    for (let i = 0; i < n; i++) if (!seen.has(i)) out.push([i]);
    return out;
  }
  function dProg() {
    const D = d.draft();
    if (!D) return;
    const n = D.items.length, dn = D.items.filter((e) => e.d || e.err).length;
    document.querySelectorAll(".dprog").forEach((el) => {
      el.textContent = dn < n ? "جاري تجهيز الصور في الخلفية (" + dn + " من " + n + ")…" : "الصور جاهزة ✓";
    });
  }
  function draftAdd(files) {
    if (!d.draft()) d.setDraft({ items: [], G: null, mode: null, cam: false });
    files.forEach((f) => {
      const e = { u: URL.createObjectURL(f), d: null, err: false };
      e.p = d.setDraftQ(d.draftQ().then(() => d.photoNew(f)).then((dd) => {
        e.d = dd;
      }).catch(() => {
        e.err = true;
      }).then(dProg));
      d.draft().items.push(e);
    });
  }
  function draftClear() {
    if (d.draft()) d.draft().items.forEach((e) => {
      try {
        URL.revokeObjectURL(e.u);
      } catch (x) {
      }
    });
    d.setDraft(null);
  }
  async function draftSave(groups) {
    const items2 = d.draft().items;
    await Promise.all(items2.map((e) => e.p));
    const docs = groups.map((l) => l.map((i) => items2[i]).filter((e) => e && e.d)).filter((l) => l.length), total = groups.reduce((a, l) => a + l.length, 0), ok = docs.reduce((a, l) => a + l.length, 0), t = Date.now();
    await Promise.all(docs.map((l, j) => d.db().collection("stock").doc(d.uid("k")).set({ photo: l[0].d, photos: l.map((e) => e.d), note: "", ts: t + j })));
    return { boxes: docs.length, photos: ok, bad: total - ok };
  }
  function draftSingle() {
    d.close();
    d.toast("جاري حفظ الصورة…");
    draftSave([[0]]).then((r) => {
      draftClear();
      d.toast(r.photos ? "اتضافت صورة" : "الصورة فشلت");
    }).catch(() => d.toast("الحفظ فشل، افتح إضافة وكمّل"));
  }
  function stkAdd() {
    const D = d.draft(), n = D ? D.items.length : 0, ls = "position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)", is = "position:absolute;inset:0;opacity:0;width:100%;height:100%";
    d.sheet(`<div class="nm" style="font-size:18px">إضافة للمخزون</div>
  <label>إضافة بالكود</label><div style="display:flex;gap:8px"><input id="kc" placeholder="اكتب الكود واضغط إضافة" autocomplete="off" autocapitalize="off" style="flex:1 1 0;min-width:0;width:auto"><input id="kq" type="text" inputmode="numeric" placeholder="العدد" aria-label="العدد (اختياري)" autocomplete="off" style="flex:0 0 68px;width:68px;min-width:0;text-align:center;padding:6px 4px"><button class="btn g" id="ksc" aria-label="مسح كود" style="padding:10px 12px">📷</button><button class="btn" id="kca" style="padding:10px 22px;white-space:nowrap">إضافة</button></div><div id="kcs" class="sub" style="margin:6px 0 4px;min-height:20px"></div>
  ${n ? `<div style="display:flex;gap:8px;margin-top:12px"><button class="btn grow" id="sres" style="padding:12px">كمّل الصور اللي اخترتها (${n})</button><button class="btn r" id="sdis" style="padding:12px">مسح</button></div><div class="sub dprog" style="margin-top:6px"></div>` : ""}
  <div style="display:flex;gap:8px;margin-top:12px"><label class="btn g grow" style="${ls}">${ic("image")}من المعرض<input id="sf" type="file" accept="image/*" multiple style="${is}"></label><label class="btn g grow" style="${ls}">${ic("cam")}تصوير<input id="sf2" type="file" accept="image/*" capture="environment" style="${is}"></label></div>
  <button class="btn g" id="sn2" style="margin-top:10px;width:100%">+ قطعة بتفاصيلها (اسم، سعر، ألوان، مقاسات)</button><button class="btn g" id="sc" style="margin-top:14px;width:100%">إغلاق</button>`);
    dProg();
    d.$("#sc").onclick = d.close;
    kcBind();
    if (d.$("#ksc")) d.$("#ksc").onclick = () => d.scanSheet((c) => {
      const i = d.$("#kc");
      if (i) i.value = c;
      const b = d.$("#kca");
      if (b) b.click();
    }, "مسح كود الإضافة");
    d.$("#sn2").onclick = () => {
      d.setEd({ id: null, name: "", code: "", cat: "", color: "", price: "", photos: [], sizes: [{ s: "", q: 1 }], stockId: d.uid("k"), stockNew: true });
      drawEd();
    };
    if (d.$("#sres")) d.$("#sres").onclick = () => {
      D.cam && D.items.length ? stkCam() : stkGroup();
    };
    if (d.$("#sdis")) d.$("#sdis").onclick = () => {
      draftClear();
      stkAdd();
    };
    const go = (cam) => (e) => {
      const fs = [...e.target.files];
      e.target.value = "";
      if (!fs.length) return;
      draftAdd(fs);
      const dr = d.draft();
      if (cam) {
        dr.cam = true;
        stkCam();
        return;
      }
      if (dr.items.length === 1) {
        draftSingle();
        return;
      }
      dr.cam = false;
      stkGroup();
    };
    d.$("#sf").onchange = go(false);
    d.$("#sf2").onchange = go(true);
  }
  function stkCam() {
    const D = d.draft();
    if (!D || !D.items.length) return stkAdd();
    const ps = D.items;
    D.cam = true;
    const ls = "position:relative;margin:12px 0 0;text-align:center;font-size:16px;color:var(--tx);padding:14px", is = "position:absolute;inset:0;opacity:0;width:100%;height:100%";
    d.sheet(`<div class="nm" style="font-size:18px">صور متصوّرة (${ps.length})</div><div class="sub dprog" style="margin-top:4px"></div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${ps.map((e, i) => `<div style="position:relative"><img src="${d.esc(dSrc(e))}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px"><b data-cx="${i}" style="position:absolute;top:4px;inset-inline-end:4px;background:var(--red);color:#fff;border-radius:50%;width:24px;height:24px;text-align:center;line-height:24px;font-size:15px">×</b></div>`).join("")}</div>
  <label class="btn g" style="${ls}">${ic("cam")}صورة تانية<input id="cf" type="file" accept="image/*" capture="environment" style="${is}"></label>
  <button class="btn" id="cdn" style="margin-top:10px;width:100%;padding:14px;font-size:16px">${ps.length > 1 ? "تم، كمّل" : "حفظ"}</button>`, () => stkAdd());
    dProg();
    d.$("#cf").onchange = (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      draftAdd([f]);
      stkCam();
    };
    document.querySelectorAll("[data-cx]").forEach((b) => b.onclick = () => {
      const r = ps.splice(+b.dataset.cx, 1)[0];
      try {
        URL.revokeObjectURL(r.u);
      } catch (x) {
      }
      D.G = null;
      ps.length ? stkCam() : (draftClear(), stkAdd());
    });
    d.$("#cdn").onclick = () => {
      if (ps.length > 1) {
        D.cam = false;
        return stkGroup();
      }
      draftSingle();
    };
  }
  function stkGroup() {
    const D = d.draft();
    if (!D || !D.items.length) return stkAdd();
    const ps = D.items;
    let mode = D.mode, G = normG(D.G, ps.length);
    const setMode = (m) => {
      mode = m;
      G = m === "all" ? [ps.map((_, i) => i)] : ps.map((_, i) => [i]);
      draw();
    };
    const tile = (l, k) => {
      const n = l.length, wide = mode === "all" && n > 1, cols = wide ? 3 : n <= 1 ? 1 : n <= 4 ? 2 : 3, shown = l.slice(0, 9);
      const imgs = shown.map((i) => `<img src="${d.esc(dSrc(ps[i]))}" alt="" draggable="false" style="width:100%;${wide ? "aspect-ratio:1;" : "height:100%;"}object-fit:cover;display:block;min-height:0">`).join("");
      return `<div class="gt" data-k="${k}" style="position:relative;${wide ? "grid-column:1/-1;" : "aspect-ratio:1;"}border-radius:12px;overflow:hidden;border:2px solid ${n > 1 ? "var(--ac)" : "var(--bd)"};background:var(--card)">
      <div style="${wide ? "" : "position:absolute;inset:0;"}display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));grid-auto-rows:${wide ? "auto" : "1fr"};gap:2px">${imgs}</div>
      ${n > 1 ? `<span style="position:absolute;bottom:5px;inset-inline-start:5px;background:var(--ac);color:var(--acx);border-radius:10px;padding:1px 8px;font-size:12px;font-weight:700">${n} صور</span>` : ""}
      ${n > 1 && mode === "custom" ? `<button class="btn r" data-sp="${k}" style="position:absolute;top:5px;inset-inline-end:5px;padding:2px 10px;font-size:12px">فك</button>` : ""}</div>`;
    };
    const draw = () => {
      D.mode = mode;
      D.G = G;
      D.cam = false;
      const sc = d.$(".sh") ? d.$(".sh").scrollTop : 0;
      const cs = "padding:13px 12px;font-size:15px;border-radius:14px;width:100%;text-align:start;white-space:normal;line-height:1.4";
      d.sheet(`<div class="nm" style="font-size:18px">${ps.length} صور، تحب تضيفهم إزاي؟</div><div class="sub dprog" style="margin-top:4px"></div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
    <button class="chip ${mode === "sep" ? "on" : ""}" data-m="sep" style="${cs}">كل صورة لوحدها<br><small class="mut">${ps.length} مربعات منفصلة في المخزون</small></button>
    <button class="chip ${mode === "all" ? "on" : ""}" data-m="all" style="${cs}">كلهم في مربع واحد<br><small class="mut">مربع واحد فيه ${ps.length} صور</small></button>
    <button class="chip ${mode === "custom" ? "on" : ""}" data-m="custom" style="${cs}">أنا أختار<br><small class="mut">اسحب صورة وسيبها فوق صورة تانية علشان يتجمعوا</small></button></div>
    ${mode === "custom" ? `<div class="sub" style="margin-top:12px">اضغط على الصورة ثانية واحدة وسيبها تتحرك، واسحبها فوق الصورة اللي عايزها معاها وسيبها. الزر «فك» بيفصل المجموعة.</div>` : ""}
    <div id="gg" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px">${G.map((l, k) => tile(l, k)).join("")}</div>
    <button class="btn" id="gok" style="margin-top:16px;width:100%;padding:14px;font-size:16px" ${mode ? "" : "disabled"}>${mode ? "حفظ (" + G.length + (G.length === 1 ? " مربع" : " مربعات") + ")" : "اختار الأول"}</button>`, () => stkAdd());
      const s2 = d.$(".sh");
      if (s2) s2.scrollTop = sc;
      dProg();
      document.querySelectorAll("[data-m]").forEach((b) => b.onclick = () => setMode(b.dataset.m));
      document.querySelectorAll("[data-sp]").forEach((b) => b.onclick = () => {
        const k = +b.dataset.sp;
        G.splice(k, 1, ...G[k].map((i) => [i]));
        d.hap(10);
        draw();
      });
      if (mode === "custom") document.querySelectorAll(".gt").forEach((t) => {
        let timer = null, sx = 0, sy = 0, act = false, cl = null, over = null, cw = 0, chh = 0;
        const k = +t.dataset.k;
        const clean = () => {
          clearTimeout(timer);
          if (cl) {
            cl.remove();
            cl = null;
          }
          if (over) {
            over.style.outline = "";
            over = null;
          }
          t.style.opacity = "";
          act = false;
        };
        t.addEventListener("touchstart", (e) => {
          if (e.target.closest("[data-sp]")) return;
          e.stopPropagation();
          if (e.touches.length !== 1) return;
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
          act = false;
          clearTimeout(timer);
          timer = setTimeout(() => {
            act = true;
            d.hap(15);
            const r = t.getBoundingClientRect();
            cw = r.width;
            chh = r.height;
            cl = t.cloneNode(true);
            cl.style.cssText = "position:fixed;z-index:60;pointer-events:none;margin:0;width:" + cw + "px;height:" + chh + "px;left:" + r.left + "px;top:" + r.top + "px;opacity:.93;transform:scale(1.08);box-shadow:0 14px 32px rgba(0,0,0,.5)";
            document.body.appendChild(cl);
            t.style.opacity = ".3";
          }, 170);
        }, { passive: true });
        t.addEventListener("touchmove", (e) => {
          const p = e.touches[0];
          if (!act) {
            if (Math.hypot(p.clientX - sx, p.clientY - sy) > 9) clearTimeout(timer);
            return;
          }
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
          cl.style.left = p.clientX - cw / 2 + "px";
          cl.style.top = p.clientY - chh / 2 + "px";
          const sh = d.$(".sh");
          if (sh) {
            const b = sh.getBoundingClientRect();
            if (p.clientY < b.top + 70) sh.scrollTop -= 10;
            else if (p.clientY > b.bottom - 70) sh.scrollTop += 10;
          }
          const el = document.elementFromPoint(p.clientX, p.clientY), tg = el && el.closest ? el.closest(".gt") : null, nt = tg && tg !== t ? tg : null;
          if (nt !== over) {
            if (over) over.style.outline = "";
            over = nt;
            if (over) {
              over.style.outline = "3px solid var(--ac)";
              over.style.outlineOffset = "2px";
              d.hap(6);
            }
          }
        }, { passive: false });
        const end = (e) => {
          if (!act) {
            clean();
            return;
          }
          e.stopPropagation();
          const tg = over;
          clean();
          if (tg) {
            const to = +tg.dataset.k;
            if (to !== k && G[to] && G[k]) {
              G[to] = [...G[to], ...G[k]];
              G.splice(k, 1);
              d.hap([10, 30, 10]);
              draw();
            }
          }
        };
        t.addEventListener("touchend", end);
        t.addEventListener("touchcancel", clean);
      });
      d.$("#gok").onclick = async () => {
        if (!mode) return;
        const b = d.$("#gok");
        b.disabled = true;
        if (D.items.some((e) => !e.d && !e.err)) b.textContent = "مستني تجهيز الصور…";
        try {
          const r = await draftSave(G);
          draftClear();
          d.toast(r.photos ? "اتضافت " + r.photos + " صور في " + r.boxes + (r.boxes === 1 ? " مربع" : " مربعات") + (r.bad ? " (فشلت " + r.bad + ")" : "") : "الصور فشلت");
          d.close();
        } catch (e) {
          d.toast("الحفظ فشل، جرب تاني");
          b.disabled = false;
          draw();
        }
      };
    };
    draw();
  }
  function stkShow2(id) {
    const x = d.stk().find((i) => i.id === id);
    if (!x) return d.close();
    const it = x.item;
    d.sheet(`${gal(x)}
  ${it ? `<div class="row"><div class="grow"><div class="nm" style="font-size:18px">${d.esc(it.name)}</div><div class="sub">${d.esc([it.cat, it.color, it.code && "كود " + it.code].filter(Boolean).join(" • "))}</div></div><div class="pr" style="font-size:18px">${N(it.price)} ج</div></div>
  ${it.loc || it.grp ? `<div class="sub" style="margin:6px 0;font-weight:600">${[it.loc && "القسم " + it.loc, it.grp && d.grpName(it.grp)].filter(Boolean).join(" • ")}</div>` : ""}
  ${(it.sizes || []).map((s) => `<div class="row"><div class="grow">${szH(s)}${d.szPr(it, s)}${s.cq ? `<div class="sub">${s.cq.map((e) => d.esc(e.c) + " " + e.q).join(" • ")}</div>` : ""}</div><span class="q" style="min-width:64px;white-space:nowrap">${s.q} <small style="font-weight:400">قطعة</small></span></div>`).join("")}` : `${x.code ? kcRow(x) : ""}<div class="sub" style="margin:10px 0">${d.esc(x.note || (x.code ? "" : "لسه مفيش تفاصيل للقطعة دي"))}</div>`}
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn grow" id="sm">نقل للمعرض</button><button class="btn g grow" id="se">${it ? "تعديل التفاصيل" : "إضافة التفاصيل"}</button></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn g grow" id="sx">إغلاق</button><button class="btn r" id="sd">حذف</button></div>`);
    d.initGal();
    d.$("#sx").onclick = d.close;
    kcShowBind(id);
    const phs = x.photos && x.photos.length ? x.photos : x.photo ? [x.photo] : [];
    d.$("#se").onclick = () => {
      d.setEd({ ...it ? JSON.parse(JSON.stringify(it)) : { name: x.note || "", code: x.code || "", cat: "", color: "", price: "", sizes: [{ s: "", q: +x.qty || 1 }] }, id: null, photos: [...phs], stockId: id });
      drawEd();
    };
    d.$("#sd").onclick = () => d.ask("تحذف القطعة دي من المخزون؟", "أيوه، احذف", () => d.delDoc("stock", id));
    d.$("#sm").onclick = () => {
      if (it) {
        d.setEd({ ...JSON.parse(JSON.stringify(it)), id: null, restoreId: x.itemId, photos: [...phs], fromStock: id });
      } else d.setEd({ id: null, name: x.note || "", code: x.code || "", cat: "", color: "", price: "", photos: [...phs], sizes: [{ s: "", q: +x.qty || 1 }], fromStock: id });
      drawEd();
    };
  }
  return {
    render: render3,
    page: { stkAdd, stkShow: stkShow2, stkEditMenu, stkDelIds, stkMerge, boxOpen, dragTile, stkCover, stkBody, normG, stkCam, stkGroup, kcBind, kcRow, kcShowBind, draftAdd, draftClear, draftSave, draftSingle, boxMove, boxPick, dProg, dSrc }
  };
}

// src/screens/scanner.ts
function createScanner(d) {
  let CAM = null, CAMRAF = 0;
  function camStop() {
    try {
      if (CAM) CAM.getTracks().forEach((t) => t.stop());
    } catch (e) {
    }
    CAM = null;
    try {
      if (CAMRAF) cancelAnimationFrame(CAMRAF);
    } catch (e) {
    }
    CAMRAF = 0;
    try {
      if (window.StoreScan) StoreScan.stop();
    } catch (e) {
    }
  }
  function scanSheet2(onCode, title) {
    const ss = window.StoreScan;
    const can = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    const finish = (c) => {
      camStop();
      d.close();
      try {
        onCode(d.normCode(c));
      } catch (e) {
        console.error(e);
      }
    };
    d.sheet(`<div class="nm" style="font-size:17px">${d.esc(title || "مسح الباركود")}</div>
  ${can ? `<div style="position:relative;margin-top:10px;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:3/4;max-height:42vh"><video id="scv" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video>
  <div style="position:absolute;inset:18% 10%;border:2px solid rgba(116,102,247,.9);border-radius:12px"></div></div>
  <div class="sub" id="scst" style="text-align:center;margin-top:6px">وجّه الكاميرا على الباركود…</div>` : `<div class="dis" style="margin:10px 0">مش قادر أفتح الكاميرا هنا. اختار صورة من المعرض أو اكتب الكود تحت.</div>`}
  <label class="btn g" style="position:relative;margin:10px 0 0;text-align:center;padding:13px;font-size:14px;display:block">صورة من المعرض<input id="scfile" type="file" accept="image/*" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>
  <div class="sub" id="scgal" style="text-align:center;margin-top:4px;min-height:16px"></div>
  <label style="margin-top:8px">أو اكتب الكود</label><div style="display:flex;gap:8px"><input id="scm" inputmode="numeric" autocomplete="off" autocapitalize="off" placeholder="الكود" style="flex:1 1 0;min-width:0"><button class="btn" id="scgo" style="padding:10px 16px">تأكيد</button></div>`, () => {
      camStop();
      d.close();
    });
    const ov = d.$(".ov");
    if (ov) ov.onclick = (e) => {
      if (e.target.classList.contains("ov")) {
        camStop();
        d.close();
      }
    };
    const go = () => {
      const v = d.$("#scm").value.trim();
      if (!v) return d.$("#scm").focus();
      finish(v);
    };
    d.$("#scgo").onclick = go;
    d.$("#scm").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
    };
    d.$("#scfile").onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const st = d.$("#scgal");
      const setT = (t) => {
        const x = d.$("#scgal");
        if (x) x.textContent = t;
      };
      setT("جاري قراءة الصورة…");
      if (!ss) {
        setT("قراءة الباركود من الصور مش متاحة هنا — اكتب الكود");
        return;
      }
      try {
        const code = await ss.decodeFile(f);
        if (code) {
          finish(code);
          return;
        }
        setT("مفيش باركود واضح في الصورة — جرّب صورة أقرب أو اكتب الكود");
      } catch (err) {
        console.error("[scan]", err);
        setT("مش قادر أقرا الصورة — جرّب صورة تانية أو اكتب الكود");
      }
    };
    if (!can) return setTimeout(() => {
      const i = d.$("#scm");
      if (i) i.focus();
    }, 60);
    (async () => {
      const v = d.$("#scv");
      if (!v) return;
      try {
        CAM = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        v.srcObject = CAM;
        await v.play();
      } catch (e) {
        const s = d.$("#scst");
        if (s) s.textContent = "مش قادر أفتح الكاميرا (" + (e && e.name === "NotAllowedError" ? "الصلاحية مرفوضة" : "مش متاحة هنا") + "). اختار صورة أو اكتب الكود تحت.";
        const i = d.$("#scm");
        if (i) i.focus();
        return;
      }
      if (ss) {
        ss.startVideo(v, (code) => {
          d.hap(30);
          finish(code);
        });
        return;
      }
      let det = null;
      try {
        det = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "code_93", "itf", "codabar", "qr_code"] });
      } catch (e) {
        try {
          det = new BarcodeDetector();
        } catch (x) {
        }
      }
      if (!det) {
        const s = d.$("#scst");
        if (s) s.textContent = "المتصفح مش بيدعم القراءة، اختار صورة أو اكتب الكود تحت";
        return;
      }
      const tick = async () => {
        if (!CAM || !document.getElementById("scv")) return;
        try {
          const r = await det.detect(v);
          if (r && r.length && r[0].rawValue) {
            d.hap(30);
            finish(r[0].rawValue);
            return;
          }
        } catch (e) {
        }
        CAMRAF = requestAnimationFrame(tick);
      };
      tick();
    })();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) camStop();
  });
  return { scanSheet: scanSheet2, camStop };
}

// src/screens/count.ts
function createCountScreen(d) {
  let CNT = {};
  function cntRows() {
    const r = [];
    d.items().forEach((it) => (it.sizes || []).forEach((x, i) => {
      const cs = x.cq && x.cq.length ? x.cq.map((e) => e.c) : [""];
      cs.forEach((c) => r.push({ it, i, c, k: it.id + "|" + i + "|" + c, rec: c ? d.cqGet(x, c) : +x.q || 0 }));
    }));
    return r;
  }
  function countSheet2() {
    CNT = {};
    d.sheet(`<div class="nm" style="font-size:18px">جرد المخزون</div><input id="cq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="margin-top:8px"><div id="cl"></div>
  <div id="cs" class="sub" style="margin-top:12px;font-weight:700"></div><button class="btn" id="cap" style="margin-top:10px;width:100%;padding:14px;font-size:16px">تطبيق الفروق</button>`, () => d.toolsSheet(), 1);
    const sum = () => {
      const R = cntRows().filter((r) => CNT[r.k] != null), dif = R.filter((r) => CNT[r.k] !== r.rec), neg = dif.reduce((a, r) => a + Math.min(0, CNT[r.k] - r.rec), 0), pos = dif.reduce((a, r) => a + Math.max(0, CNT[r.k] - r.rec), 0);
      d.$("#cs").textContent = R.length ? "اتعدّ " + R.length + " خانة • فيها فروق " + dif.length + (dif.length ? " • نقص " + -neg + " • زيادة " + pos : "") : "";
      return dif;
    };
    const rowOf = (k) => [...document.querySelectorAll("#cl .cr")].find((e) => e.dataset.k === k);
    const diffOf = (k) => {
      const row = rowOf(k);
      if (!row) return;
      const el = row.querySelector(".cd"), rec = +row.dataset.r;
      if (CNT[k] == null) {
        el.textContent = "";
        el.style.color = "";
        return;
      }
      const d2 = CNT[k] - rec;
      el.textContent = d2 === 0 ? "مطابق" : (d2 > 0 ? "زيادة " : "نقص ") + Math.abs(d2);
      el.style.color = d2 === 0 ? "var(--mut)" : d2 > 0 ? "var(--amb)" : "var(--red)";
    };
    const valHTML = (k) => CNT[k] == null ? '<span class="mut">—</span>' : '<b style="color:var(--ac)">' + CNT[k] + "</b>";
    const rowsOf = (id) => cntRows().filter((r) => r.it.id === id);
    const card = (it) => {
      const ph = d.photosOf(it)[0], sub = [it.code ? "كود " + it.code : "", it.loc ? "قسم " + it.loc : ""].filter(Boolean).join(" • ");
      return `<div class="ccard" data-it="${it.id}">
      <div class="chd">${ph ? `<img class="cth" src="${d.esc(ph)}" alt="" loading="lazy" decoding="async">` : `<div class="cth cthp">${d.tot(it)}</div>`}
        <div class="grow" style="min-width:0"><div class="nm" style="font-size:14px">${d.esc(it.name)}</div>
        <div class="sub" style="font-size:12px">${d.esc(sub)}</div></div></div>
      <div class="crows">${rowsOf(it.id).map((r) => `<div class="cr" data-k="${d.esc(r.k)}" data-r="${r.rec}">
        <span class="grow" style="min-width:0">${d.esc(r.c ? d.szT(r.it.sizes[r.i]) + " • " + r.c : d.szT(r.it.sizes[r.i]))}</span>
        <span class="crec">مسجل ${r.rec}</span><span class="cval">${valHTML(r.k)}</span><span class="cd" data-k="${d.esc(r.k)}"></span></div>`).join("") || '<div class="sub" style="margin-top:6px">مفيش مقاسات مسجلة</div>'}</div></div>`;
    };
    const openEd = (row) => {
      const k = row.dataset.k, r = +row.dataset.r, h = row.querySelector(".cval");
      if (!h) return;
      const cur = h.querySelector("input");
      if (cur) {
        cur.focus();
        try {
          cur.select();
        } catch (e) {
        }
        return;
      }
      h.innerHTML = `<input class="cin" data-k="${d.esc(k)}" data-r="${r}" type="number" inputmode="numeric" min="0" enterkeyhint="done" value="${CNT[k] == null ? "" : CNT[k]}">`;
      const inp = h.querySelector("input");
      const commit = () => {
        if (inp.value === "") delete CNT[k];
        else CNT[k] = Math.max(0, Math.floor(+inp.value) || 0);
        diffOf(k);
        sum();
      };
      inp.oninput = commit;
      inp.onblur = () => {
        commit();
        setTimeout(() => {
          if (!h.isConnected) return;
          h.innerHTML = valHTML(k);
          diffOf(k);
        }, 0);
      };
      inp.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          inp.blur();
        }
      };
      setTimeout(() => {
        try {
          inp.focus();
          inp.select();
        } catch (e) {
        }
      }, 30);
    };
    const fill = () => {
      const t = d.norm(d.$("#cq").value), l = d.items().filter((i) => !t || d.norm([i.name, i.color, i.code, i.cat].join(" ")).includes(t));
      d.$("#cl").innerHTML = l.map(card).join("") || '<div class="empty">مفيش نتائج</div>';
      document.querySelectorAll("#cl .cr").forEach((row) => {
        row.onclick = () => openEd(row);
      });
      document.querySelectorAll("#cl .cd").forEach((e) => {
        diffOf(e.dataset.k);
      });
    };
    d.$("#cq").oninput = fill;
    fill();
    sum();
    d.$("#cap").onclick = () => {
      const dif = sum();
      if (!dif.length) return d.toast("مفيش فروق");
      d.ask("هتحدّث " + dif.length + " خانة فيها فروق في المخزون؟", "أيوه، طبّق", async () => {
        const by = /* @__PURE__ */ new Map();
        dif.forEach((r) => {
          if (!by.has(r.it.id)) by.set(r.it.id, { it: r.it, sz: r.it.sizes.map(cpS) });
          const x = by.get(r.it.id).sz[r.i], v = CNT[r.k];
          if (r.c) {
            const e = (x.cq || []).find((e2) => e2.c === r.c);
            if (e) e.q = v;
            x.q = x.cq.reduce((a, e2) => a + e2.q, 0);
          } else x.q = v;
        });
        await Promise.all([...by.values()].map((o) => d.db().collection("items").doc(o.it.id).update({ sizes: o.sz })));
        d.toast("اتحدّث المخزون");
      });
    };
  }
  return { countSheet: countSheet2 };
}

// src/screens/sheets.ts
function createSheets(d) {
  let ed = null;
  const $3 = d.$;
  const esc3 = d.esc;
  const N3 = d.N;
  const ic4 = d.ic;
  const hap3 = d.hap;
  const toast2 = d.toast;
  const uid2 = d.uid;
  const norm2 = d.norm;
  const allLocs2 = d.allLocs;
  const allGrps2 = d.allGrps;
  const grpName2 = d.grpName;
  const colorsOf2 = d.colorsOf;
  const cqGet2 = d.cqGet;
  const cqPrGet2 = d.cqPrGet;
  const szH3 = d.szH;
  const szPr2 = d.szPr;
  const szList2 = d.szList;
  const saveSz2 = d.saveSz;
  const openSizes2 = d.openSizes;
  const rowData2 = d.rowData;
  const anch2 = d.anch;
  const ytop2 = d.ytop;
  const lockS2 = d.lockS;
  const navPush2 = d.navPush;
  const navDrop2 = d.navDrop;
  const stepBack2 = d.stepBack;
  const consumeGuard2 = d.consumeGuard;
  const delDoc2 = d.delDoc;
  const toStock2 = d.toStock;
  const sellForm22 = d.sellForm2;
  const ensureCodes2 = d.ensureCodes;
  const bcBlock2 = d.bcBlock;
  const bcBind2 = d.bcBind;
  const gal3 = d.gal;
  const scanSheet2 = d.scanSheet;
  const stkShow2 = d.stkShow;
  const addRow2 = d.addRow;
  const renLRow2 = d.renLRow;
  const renRow2 = d.renRow;
  const CFG = { get v() {
    return d.cfg();
  }, set v(x) {
    d.setCfg(x);
  } };
  let SHEETSEQ = 0;
  function sheet2(h, b, lg) {
    const fresh = !$3("#modal").firstChild;
    lockS2(1);
    const f = b || close3;
    navPush2(b);
    $3("#modal").dataset.seq = String(++SHEETSEQ);
    $3("#modal").innerHTML = `<div class="ov${fresh ? " ovin" : ""}"><div class="sh${lg ? " lg" : ""}${fresh ? " shin" : ""}"><div class="bkbar"><button class="btn g" id="sback">${ic4("arrow")}رجوع</button></div>${h}</div></div>`;
    $3("#sback").onclick = () => {
      if (typeof stepBack2 === "function" && stepBack2()) return;
      try {
        f();
      } catch (e) {
      }
    };
    $3(".ov").onclick = (e) => {
      if (e.target.classList.contains("ov")) close3();
    };
    const sh = $3(".sh"), ov = $3(".ov");
    let y0 = null, dy2 = 0, t0 = 0;
    sh.addEventListener("touchstart", (e) => {
      y0 = null;
      if (sh.scrollTop > 0 || e.touches.length !== 1 || e.target.closest && e.target.closest("input,textarea,select")) return;
      y0 = e.touches[0].clientY;
      dy2 = 0;
      t0 = Date.now();
      sh.style.transition = "none";
    }, { passive: true });
    sh.addEventListener("touchmove", (e) => {
      if (y0 == null) return;
      dy2 = e.touches[0].clientY - y0;
      if (dy2 <= 0 || sh.scrollTop > 0) {
        dy2 = 0;
        sh.style.transform = "";
        return;
      }
      if (e.cancelable) e.preventDefault();
      sh.style.transform = "translateY(" + dy2 + "px)";
      ov.style.background = "rgba(0,0,0," + 0.45 * (1 - Math.min(1, dy2 / 500)) + ")";
    }, { passive: false });
    const end = () => {
      if (y0 == null) return;
      const v = dy2 / Math.max(1, Date.now() - t0);
      y0 = null;
      sh.style.transition = "transform .22s cubic-bezier(.4,0,.2,1)";
      if (dy2 > 110 || dy2 > 40 && v > 0.6) {
        hap3(8);
        sh.style.transform = "translateY(110%)";
        ov.style.transition = "background .22s";
        ov.style.background = "rgba(0,0,0,0)";
        setTimeout(close3, 200);
      } else {
        sh.style.transform = "";
        ov.style.background = "";
      }
    };
    sh.addEventListener("touchend", end);
    sh.addEventListener("touchcancel", end);
  }
  function closeNow2() {
    $3("#modal").innerHTML = "";
    ed = null;
    lockS2(0);
  }
  function close3() {
    closeNow2();
    navDrop2();
    if (typeof consumeGuard2 === "function") consumeGuard2();
  }
  function show2(id) {
    const it = d.items().find((i) => i.id === id);
    if (!it) {
      close3();
      return;
    }
    if (!it.bc && !show2._busy && typeof ensureCodes2 === "function") {
      show2._busy = 1;
      const mine = ++SHEETSEQ;
      Promise.resolve(ensureCodes2(it)).then(() => {
        show2._busy = 0;
        if ($3("#modal") && $3("#modal").firstChild && +$3("#modal").dataset.seq === mine) show2(id);
      }).catch(() => {
        show2._busy = 0;
      });
    }
    sheet2(`${gal3(it)}
  <div class="row"><div class="grow"><div class="nm" style="font-size:18px">${esc3(it.name)}</div><div class="sub">${esc3([it.cat, it.color, it.code && "كود " + it.code].filter(Boolean).join(" • "))}</div></div><div class="pr" style="font-size:18px">${N3(it.price)} ج</div></div>
  ${it.loc || it.grp ? `<div class="sub" style="margin:6px 0;font-weight:600">${[it.loc && "القسم " + it.loc, it.grp && grpName2(it.grp)].filter(Boolean).join(" • ")}</div>` : ""}
  ${(it.sizes || []).map((x, i) => `<div class="row"><div class="grow">${szH3(x)}${szPr2(it, x)}${x.cq ? `<div class="sub">${x.cq.map((e) => esc3(e.c) + " " + e.q).join(" • ")}</div>` : ""}</div><span class="q ${x.q < 1 ? "z" : x.q <= 1 ? "l" : ""}" style="min-width:64px;white-space:nowrap">${x.q} <small style="font-weight:400">قطعة</small></span><button class="btn" data-i="${i}" ${x.q < 1 ? "disabled" : ""}>بيع</button></div>`).join("") || '<div class="empty">مفيش مقاسات</div>'}
  ${bcBlock2(it)}
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn g grow" id="ed" style="font-size:13px;padding:7px 10px">تعديل</button><button class="btn g grow" id="cl" style="font-size:13px;padding:7px 10px">إغلاق</button></div>
  <div style="display:flex;gap:8px;margin-top:8px"><button class="btn g grow" id="tk" style="font-size:13px;padding:7px 10px">إرسال للمخزون</button><button class="btn r" id="dl2" style="font-size:13px;padding:7px 10px">حذف</button></div>`);
    document.querySelectorAll(".sh [data-i]").forEach((b) => b.onclick = () => sellForm22(id, +b.dataset.i));
    initGal2();
    bcBind2(it);
    $3("#ed").onclick = () => edit2(id);
    $3("#cl").onclick = close3;
    $3("#tk").onclick = () => ask2("تبعت القطعة دي للمخزون؟ هتختفي من المعرض ومش هتتباع لحد ما ترجعها.", "أيوه، ابعتها", () => toStock2(it));
    $3("#dl2").onclick = () => ask2("تحذف القطعة نهائيا؟ سجل مبيعاتها هيفضل موجود.", "أيوه، احذف", () => delDoc2("items", id));
  }
  function edit2(id) {
    const it = id ? d.items().find((i) => i.id === id) : null;
    ed = it ? JSON.parse(JSON.stringify(it)) : { id: null, name: "", code: "", cat: "", color: "", price: "", photo: "", sizes: [{ s: "", q: 1 }] };
    drawEd3();
  }
  function sync() {
    if (!ed || !$3("#ec")) return;
    ed.code = $3("#ecd").value;
    ed.cat = $3("#ec").value;
    ed.name = ed.cat;
    ed.cl = $3("#ecl").value;
    ed.price = $3("#epr").value;
    if ($3("#ecs")) ed.cost = $3("#ecs").value;
    ed.sizes = [...document.querySelectorAll(".srow")].map((r) => rowData2(r));
  }
  function fitIn(el) {
    el.style.width = "0px";
    const w = el.scrollWidth + 8 + (el.list ? 34 : 0);
    el.style.width = Math.max(110, w) + "px";
  }
  function drawEd3() {
    const y0 = ytop2("#as");
    if (!ed.cols) ed.cols = colorsOf2(ed);
    if (!ed.photos) ed.photos = ed.photo ? [ed.photo] : [];
    ed.sizes.forEach((x) => {
      if (ed.cols.length && !x.cq) x.cq = ed.cols.map((c, i) => ({ c, q: i ? 0 : +x.q || 0 }));
    });
    const cats = [...new Set(d.items().map((i) => i.cat).filter(Boolean))];
    sheet2(`<div class="nm" style="font-size:18px">${ed.stockId ? ed.stockNew ? "قطعة جديدة في المخزون" : "تعديل تفاصيل المخزون" : ed.id ? "تعديل القطعة" : "قطعة جديدة"}</div>
  <div style="display:flex;gap:8px;overflow-x:auto;margin-top:10px">${ed.photos.map((u, i) => `<div style="position:relative;flex:0 0 84px"><img data-pc="${i}" src="${esc3(u)}" style="width:84px;height:84px;object-fit:cover;border-radius:10px;border:2px solid ${i ? "var(--bd)" : "var(--ac)"}" alt=""><b data-px="${i}" style="position:absolute;top:2px;right:2px;background:var(--red);color:#fff;border-radius:50%;width:22px;height:22px;text-align:center;line-height:22px;font-size:14px">×</b>${i ? "" : '<span class="tag" style="top:auto;bottom:4px;right:4px;left:auto;font-size:11px">الرئيسية</span>'}</div>`).join("")}</div>${ed.photos.length > 1 ? "" : ""}
  <label>الصورة</label><div style="display:flex;gap:8px"><label class="btn g grow" style="position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)">${ic4("image")}من المعرض<input id="ef" type="file" accept="image/*" multiple style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label><label class="btn g grow" style="position:relative;margin:0;text-align:center;font-size:16px;color:var(--tx)">${ic4("cam")}تصوير<input id="ef2" type="file" accept="image/*" capture="environment" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label></div>
  <div style="display:flex;gap:8px"><div style="flex:1 1 0;min-width:0"><label>الاسم</label><input id="ec" value="${esc3(ed.cat || ed.name)}" placeholder="بناطيل، تيشيرتات…"></div><div style="flex:1 1 0;min-width:0"><label>الكود</label><div style="display:flex;gap:6px"><input id="ecd" value="${esc3(ed.code || "")}" style="flex:1 1 0;min-width:0"><button type="button" class="btn g" id="escd" aria-label="مسح كود" style="padding:8px 10px">📷</button></div></div></div>
  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px">الألوان <button type="button" class="chip" id="ecqp" style="font-size:12px">${ed.cqP ? "أسعار لكل لون ✓" : "سعر لكل لون"}</button></label><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">${ed.cols.map((c, i) => `<span class="chip on">${esc3(c)} <b data-rc="${i}" style="padding:0 4px">×</b></span>`).join("")}</div>${ed.cols.length === 1 && /\s/.test(ed.cols[0]) ? `<div class="dis" style="margin-bottom:6px">لو "${esc3(ed.cols[0])}" لونين، امسحها (×) وضيف كل لون لوحده.</div>` : ""}<div style="display:flex;gap:8px"><input id="ecl" value="${esc3(ed.cl || "")}" style="flex:0 0 150px;width:150px;min-width:0"><button class="btn g" id="acl" style="white-space:nowrap">+ لون</button></div>
  <div style="display:flex;gap:8px"><div style="flex:1 1 0;min-width:0"><label>سعر البيع (ج)</label><input id="epr" type="number" inputmode="decimal" value="${esc3(ed.price)}"></div><div style="flex:1 1 0;min-width:0"><label>سعر الشراء (ج)</label><input id="ecs" type="number" inputmode="decimal" value="${esc3(ed.cost == null ? "" : ed.cost)}"></div></div><div id="epf" class="sub" style="margin:6px 0 2px;min-height:18px"></div>
  <div style="display:flex;justify-content:space-between;align-items:center"><label>القسم (مكان القطعة في المحل)</label><span style="display:flex;gap:6px"><button class="chip" data-rl="1">✎</button><button class="chip" data-dl="1" style="color:var(--red)">×</button></span></div><div class="chips" style="flex-wrap:wrap">${allLocs2().map((l) => `<button class="chip ${ed.loc === l ? "on" : ""}" data-el="${l}">${l}</button>`).join("")}<button class="chip" data-add="l">+ مكان</button></div>${ed.addMode === "l" ? addRow2() : ""}${ed.renL ? renLRow2() : ""}<div style="display:flex;justify-content:space-between;align-items:center"><label>التبويب</label><span style="display:flex;gap:6px"><button class="chip" data-rg="1">✎</button><button class="chip" data-dg="1" style="color:var(--red)">×</button></span></div><div class="chips" style="flex-wrap:wrap">${allGrps2().map(([k, n]) => `<button class="chip ${ed.grp === k ? "on" : ""}" data-eg="${k}">${n}</button>`).join("")}<button class="chip" data-add="g">+ قسم</button></div>${ed.addMode === "g" ? addRow2() : ""}${ed.renK ? renRow2() : ""}
  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px">المقاس والعدد والسعر <button type="button" class="chip" id="esz" style="font-size:12px">المقاسات الجاهزة ✎</button></label><style>.srow input::placeholder{font-size:11px;opacity:.7}</style>
  ${ed.sizes.map((x, i) => {
      const bt = x.t === "both", pa = bt ? x.a != null ? x.a : String(x.s).split(" / ")[0] : "", pb = bt ? x.b != null ? x.b : String(x.s).split(" / ")[1] || "" : "";
      return `<div class="srow" style="padding:10px 0;border-bottom:1px solid var(--bd)"><div class="row" style="border:0;padding:0;flex-wrap:nowrap;gap:5px"><select class="st" style="flex:${bt ? "1 1 0;min-width:96px" : "0 0 72px"};padding:11px 2px;font-size:14px"><option value="size" ${x.t !== "age" && !bt ? "selected" : ""}>مقاس</option><option value="age" ${x.t === "age" ? "selected" : ""}>عمر</option><option value="both" ${bt ? "selected" : ""}>مقاس وعمر</option></select>${bt ? "" : `<input class="ss" value="${esc3(x.s)}" placeholder="${x.t === "age" ? "مثلاً: 10 سنين" : "مثلاً: 42 / L"}" style="flex:1 1 0;min-width:0;width:auto;padding:11px 6px">`}${ed.cols.length ? "" : `<input class="sq" type="number" inputmode="numeric" style="flex:0 0 44px;min-width:0;width:auto;text-align:center;padding:11px 2px" value="${x.q}">`}<input class="spr" type="number" inputmode="decimal" placeholder="سعر ${esc3(ed.price)}" value="${x.pr != null && x.pr !== "" ? esc3(x.pr) : ""}" style="flex:0 0 66px;min-width:0;width:auto;text-align:center;padding:11px 2px;font-size:14px;border-color:var(--ac);background:var(--ac2)"><button class="btn r" data-d="${i}" style="padding:10px 9px">×</button></div>${bt ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px"><label style="margin:0;font-size:12px">المقاس<input class="sa" value="${esc3(pa)}" placeholder="مثلاً: L / 42"></label><label style="margin:0;font-size:12px">العمر<input class="sb" value="${esc3(pb)}" placeholder="مثلاً: 10 سنين"></label></div>` : ""}${ed.cols.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${ed.cols.map((c) => `<label style="flex:1 1 28%;margin:0">${esc3(c)}<input class="cqi" data-c="${esc3(c)}" type="number" inputmode="numeric" value="${cqGet2(x, c)}">${ed.cqP ? `<input class="cqp" data-c="${esc3(c)}" type="number" inputmode="decimal" placeholder="سعر" value="${esc3(cqPrGet2(x, c))}" style="margin-top:2px;font-size:12px;padding:4px">` : ""}</label>`).join("")}</div>` : ""}</div>`;
    }).join("")}
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0">${szList2().map((s) => `<button type="button" class="chip" data-szq="${esc3(s)}">+ ${esc3(s)}</button>`).join("")}</div>
  <button class="btn g" id="as" style="margin-top:8px">+ مقاس</button>
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="sv">حفظ</button><button class="btn g" id="cn">إلغاء</button></div>
  ${ed.id ? '<button class="btn r" id="dl" style="margin-top:12px;width:100%">حذف القطعة</button>' : ""}`, () => ed.id ? show2(ed.id) : ed.fromStock ? stkShow2(ed.fromStock) : ed.stockId && !ed.stockNew ? stkShow2(ed.stockId) : close3());
    anch2(y0, "#as");
    if (d.ROLE() === "staff" && ed.id) ["#epr", "#ecs"].forEach((k) => {
      const e = $3(k);
      if (e) e.disabled = true;
    });
    document.querySelectorAll(".fit").forEach((el) => {
      fitIn(el);
      el.addEventListener("input", () => fitIn(el));
    });
    {
      const pf = () => {
        const o = $3("#epf"), pe = $3("#epr"), ce = $3("#ecs");
        if (!o || !pe || !ce) return;
        if (!d.PROFIT_ON()) {
          o.innerHTML = "";
          return;
        }
        const a = +pe.value, c = +ce.value;
        if (pe.value === "" || ce.value === "" || isNaN(a) || isNaN(c)) {
          o.innerHTML = "";
          return;
        }
        const pr = a - c;
        o.innerHTML = 'الربح: <b style="color:' + (pr >= 0 ? "var(--ok)" : "var(--red)") + '">' + N3(pr) + " ج</b> • نسبة الربح: <b>" + (a > 0 ? Math.round(pr / a * 100) + "%" : "—") + "</b> من البيع";
      };
      ["#epr", "#ecs"].forEach((q2) => {
        const e = $3(q2);
        if (e) e.addEventListener("input", pf);
      });
      pf();
    }
    const pick = async (e) => {
      const fs = [...e.target.files];
      if (!fs.length) return;
      sync();
      let ok = 0;
      for (const f of fs) {
        toast2("جاري تجهيز الصورة " + (ok + 1) + " من " + fs.length + "…");
        try {
          ed.photos.push(await photoNew2(f));
          ok++;
        } catch (x) {
          toast2("الصورة فشلت (" + (x && x.message || "") + ")");
        }
      }
      drawEd3();
    };
    $3("#ef").onchange = pick;
    $3("#ef2").onchange = pick;
    $3("#ef").onclick = $3("#ef2").onclick = () => toast2("بيفتح الاختيار…");
    document.querySelectorAll("[data-pc]").forEach((b) => b.onclick = () => {
      sync();
      const i = +b.dataset.pc;
      if (i) {
        const [u] = ed.photos.splice(i, 1);
        ed.photos.unshift(u);
        drawEd3();
      }
    });
    document.querySelectorAll("[data-px]").forEach((b) => b.onclick = () => {
      sync();
      ed.photos.splice(+b.dataset.px, 1);
      drawEd3();
    });
    $3("#as").onclick = () => {
      sync();
      ed.sizes.push({ s: "", q: 1, t: (ed.sizes[ed.sizes.length - 1] || {}).t || "size" });
      drawEd3();
    };
    if ($3("#esz")) $3("#esz").onclick = () => {
      sync();
      openSizes2(drawEd3);
    };
    if ($3("#ecqp")) $3("#ecqp").onclick = () => {
      sync();
      ed.cqP = !ed.cqP;
      drawEd3();
    };
    if ($3("#escd")) $3("#escd").onclick = () => {
      sync();
      scanSheet2((c) => {
        ed.code = c;
        drawEd3();
      }, "مسح كود القطعة");
    };
    document.querySelectorAll("[data-szq]").forEach((b) => b.onclick = () => {
      sync();
      const v = b.dataset.szq;
      if ((ed.sizes || []).some((x) => norm2(x.s) === norm2(v))) return toast2("المقاس موجود");
      ed.sizes.push({ s: v, q: 0, t: "size" });
      drawEd3();
    });
    document.querySelectorAll(".st").forEach((s) => s.onchange = () => {
      sync();
      drawEd3();
    });
    $3("#acl").onclick = () => {
      sync();
      const v = (ed.cl || "").trim();
      if (v) {
        ed.cols.push(v);
        ed.cl = "";
      }
      drawEd3();
    };
    $3("#ecl").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $3("#acl").click();
      }
    };
    document.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => {
      sync();
      ed.renK = null;
      ed.renL = null;
      ed.addMode = ed.addMode === b.dataset.add ? null : b.dataset.add;
      drawEd3();
      const i = $3("#eai");
      if (i) i.focus();
    });
    {
      const eaa = $3("#eaa");
      if (eaa) {
        const go = async () => {
          const n = $3("#eai").value.trim();
          if (!n) return;
          sync();
          const m = ed.addMode, nc = { ...CFG.v, locs: [...CFG.v.locs || []], grps: [...CFG.v.grps || []] };
          if (m === "l") {
            if (!allLocs2().includes(n)) nc.locs.push(n);
            ed.loc = n;
          } else {
            const ex = allGrps2().find((g) => g[1] === n);
            if (ex) ed.grp = ex[0];
            else {
              const k = "c" + Date.now().toString(36);
              nc.grps.push({ k, n });
              ed.grp = k;
            }
          }
          CFG.v = nc;
          ed.addMode = null;
          drawEd3();
          try {
            await d.db().collection("cfg").doc("lists").set(nc);
          } catch (e) {
            toast2("فشل حفظ الإضافة، جرب تاني");
          }
        };
        eaa.onclick = go;
        $3("#eai").onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        };
      }
    }
    document.querySelectorAll("[data-dl]").forEach((b) => b.onclick = async (e) => {
      e.stopPropagation();
      const n = ed.loc;
      if (!n) return toast2("اختار المكان الأول");
      if (d.items().some((i) => i.loc === n) || d.stk().some((x) => x.item && x.item.loc === n)) return toast2("فيه قطع في المكان ده");
      sync();
      if (ed.loc === n) ed.loc = "";
      CFG.v = { ...CFG.v, locs: (CFG.v.locs || []).filter((x) => x !== n), hl: d.LOCS().includes(n) ? [...CFG.v.hl || [], n] : CFG.v.hl || [] };
      drawEd3();
      try {
        await d.db().collection("cfg").doc("lists").set(CFG.v);
      } catch (x) {
        toast2("فشل، جرب تاني");
      }
    });
    document.querySelectorAll("[data-rl]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      sync();
      if (!ed.loc) return toast2("اختار المكان الأول");
      ed.renL = ed.loc;
      ed.renK = null;
      ed.addMode = null;
      drawEd3();
    });
    {
      const eb = $3("#elrb");
      if (eb) {
        const go = async () => {
          const n = $3("#elri").value.trim(), o = ed.renL;
          if (!n) return;
          if (n === o) {
            ed.renL = null;
            return drawEd3();
          }
          if (allLocs2().includes(n)) return toast2("الاسم ده موجود");
          sync();
          CFG.v = { ...CFG.v, locs: d.LOCS().includes(o) ? [...CFG.v.locs || [], n] : (CFG.v.locs || []).map((x) => x === o ? n : x), hl: d.LOCS().includes(o) ? [...CFG.v.hl || [], o] : CFG.v.hl || [] };
          if (ed.loc === o) ed.loc = n;
          ed.renL = null;
          drawEd3();
          try {
            await d.db().collection("cfg").doc("lists").set(CFG.v);
            await Promise.all([...d.items().filter((i) => i.loc === o).map((i) => d.db().collection("items").doc(i.id).update({ loc: n })), ...d.stk().filter((x) => x.item && x.item.loc === o).map((x) => d.db().collection("stock").doc(x.id).update({ item: { ...x.item, loc: n } }))]);
          } catch (x) {
            toast2("فشل، جرب تاني");
          }
        };
        eb.onclick = go;
        $3("#elri").onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        };
      }
    }
    document.querySelectorAll("[data-rg]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      sync();
      if (!ed.grp) return toast2("اختار التبويب الأول");
      ed.renK = ed.grp;
      ed.renL = null;
      ed.addMode = null;
      drawEd3();
    });
    {
      const erb = $3("#erb");
      if (erb) {
        const go = async () => {
          const n = $3("#eri").value.trim(), k = ed.renK;
          if (!n) return;
          if (allGrps2().some((g) => g[1] === n && g[0] !== k)) return toast2("الاسم ده موجود");
          sync();
          CFG.v = d.GRPS().some((g) => g[0] === k) ? { ...CFG.v, gn: { ...CFG.v.gn || {}, [k]: n } } : { ...CFG.v, grps: (CFG.v.grps || []).map((g) => g.k === k ? { ...g, n } : g) };
          ed.renK = null;
          drawEd3();
          try {
            await d.db().collection("cfg").doc("lists").set(CFG.v);
          } catch (x) {
            toast2("فشل، جرب تاني");
          }
        };
        erb.onclick = go;
        $3("#eri").onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        };
      }
    }
    document.querySelectorAll("[data-dg]").forEach((b) => b.onclick = async (e) => {
      e.stopPropagation();
      const k = ed.grp;
      if (!k) return toast2("اختار التبويب الأول");
      if (d.items().some((i) => i.grp === k) || d.stk().some((x) => x.item && x.item.grp === k)) return toast2("فيه قطع في القسم ده");
      sync();
      if (ed.grp === k) ed.grp = "";
      CFG.v = { ...CFG.v, grps: (CFG.v.grps || []).filter((g) => g.k !== k), hg: d.GRPS().some((g) => g[0] === k) ? [...CFG.v.hg || [], k] : CFG.v.hg || [] };
      drawEd3();
      try {
        await d.db().collection("cfg").doc("lists").set(CFG.v);
      } catch (x) {
        toast2("فشل، جرب تاني");
      }
    });
    document.querySelectorAll("[data-el]").forEach((b) => b.onclick = () => {
      sync();
      ed.loc = ed.loc === b.dataset.el ? "" : b.dataset.el;
      drawEd3();
    });
    document.querySelectorAll("[data-eg]").forEach((b) => b.onclick = () => {
      sync();
      ed.grp = ed.grp === b.dataset.eg ? "" : b.dataset.eg;
      drawEd3();
    });
    document.querySelectorAll("[data-rc]").forEach((b) => b.onclick = () => {
      sync();
      ed.cols.splice(+b.dataset.rc, 1);
      drawEd3();
    });
    document.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => {
      sync();
      ed.sizes.splice(+b.dataset.d, 1);
      drawEd3();
    });
    $3("#cn").onclick = () => ed.id ? show2(ed.id) : ed.stockId && !ed.stockNew ? stkShow2(ed.stockId) : close3();
    const svRun = async () => {
      sync();
      {
        const seen = /* @__PURE__ */ new Set();
        for (const x of ed.sizes) {
          const bt = x.t === "both", k = (bt ? "b|" + String(x.a != null ? x.a : String(x.s).split(" / ")[0]).trim() + "|" + String(x.b != null ? x.b : String(x.s).split(" / ")[1] || "").trim() : (x.t === "age" ? "a|" : "s|") + String(x.s).trim()).toLowerCase();
          if (!bt && !String(x.s).trim()) continue;
          if (seen.has(k)) return toast2("المقاس " + (bt ? (x.a != null ? x.a : String(x.s).split(" / ")[0]) + " / " + (x.b != null ? x.b : String(x.s).split(" / ")[1] || "") : x.s) + " متكرر — ادمجه في صف واحد");
          seen.add(k);
        }
      }
      ed.name = ed.cat || "";
      if (!ed.name.trim()) return toast2("اكتب الاسم");
      if (ed.price === "" || +ed.price < 0) return toast2("اكتب السعر");
      if (JSON.stringify(ed.photos || []).length > 2e5) return toast2("الصور كتيرة، شيل بعضها");
      const SC = [...ed.cols || [], ...ed.cl && ed.cl.trim() ? [ed.cl.trim()] : []];
      const sizes = ed.sizes.filter((x) => x.s.trim()).map((x) => saveSz2(x, SC));
      const id = ed.id || ed.restoreId || ed.saveId || (ed.saveId = uid2("i"));
      if (ed.stockId) {
        try {
          const itm = { name: ed.name.trim(), code: (ed.code || "").trim(), cat: ed.cat.trim(), color: SC.join("، "), price: +ed.price, ...cstO(ed), sizes, loc: ed.loc || "", grp: ed.grp || "" }, ph = ed.photos || [], base = { photo: ph[0] || "", photos: ph, note: itm.name, item: itm };
          if (ed.stockNew) await d.db().collection("stock").doc(ed.stockId).set({ ...base, ts: Date.now() });
          else await d.db().collection("stock").doc(ed.stockId).update(base);
          toast2("اتحفظت");
          close3();
        } catch (e) {
          toast2("الحفظ فشل، جرب تاني");
        }
        return;
      }
      try {
        await d.db().collection("items").doc(id).set({ name: ed.name.trim(), code: (ed.code || "").trim(), cat: ed.cat.trim(), color: [...ed.cols || [], ...ed.cl && ed.cl.trim() ? [ed.cl.trim()] : []].join("، "), price: +ed.price, ...cstO(ed), photo: (ed.photos || [])[0] || "", photos: ed.photos || [], sizes, loc: ed.loc || "", grp: ed.grp || "" });
        if (ed.fromStock) await d.db().collection("stock").doc(ed.fromStock).delete();
        toast2("اتحفظت");
        close3();
      } catch (e) {
        toast2("الحفظ فشل، جرب تاني");
      }
    };
    let svBusy = false;
    $3("#sv").onclick = async () => {
      if (svBusy) return;
      svBusy = true;
      try {
        await svRun();
      } finally {
        svBusy = false;
      }
    };
    if ($3("#dl")) $3("#dl").onclick = () => {
      const did = ed.id;
      ask2("تحذف القطعة دي؟ سجل مبيعاتها هيفضل موجود.", "أيوه، احذف", () => delDoc2("items", did));
    };
  }
  function photo(file) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => {
        const m = 640, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = im.width * k;
        c.height = im.height * k;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(async (b) => {
          try {
            if (!navigator.onLine) throw 0;
            const a = await window.claude.use("assets");
            if (a) {
              const r = await a.upload(b);
              return res(r.url);
            }
          } catch (e) {
          }
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.onerror = rej;
          const c2 = document.createElement("canvas");
          const k2 = Math.min(1, 360 / Math.max(c.width, c.height));
          c2.width = c.width * k2;
          c2.height = c.height * k2;
          c2.getContext("2d").drawImage(c, 0, 0, c2.width, c2.height);
          c2.toBlob((b2) => fr.readAsDataURL(b2), "image/jpeg", 0.7);
        }, "image/jpeg", 0.8);
      };
      im.onerror = rej;
      im.src = URL.createObjectURL(file);
    });
  }
  function photoNew2(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onerror = () => rej(new Error("read"));
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => rej(new Error("decode"));
        im.onload = () => {
          const k = Math.min(1, 640 / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          const small = () => {
            const k2 = Math.min(1, 360 / Math.max(c.width, c.height)), c2 = document.createElement("canvas");
            c2.width = Math.round(c.width * k2);
            c2.height = Math.round(c.height * k2);
            c2.getContext("2d").drawImage(c, 0, 0, c2.width, c2.height);
            return c2.toDataURL("image/jpeg", 0.7);
          };
          const to = (ms, v) => new Promise((r, j) => setTimeout(() => v ? j(new Error("t")) : r(null), ms));
          c.toBlob(async (b) => {
            try {
              if (!navigator.onLine) throw 0;
              const a = await Promise.race([window.claude.use("assets"), to(6e3)]);
              if (a && b) {
                const r = await Promise.race([a.upload(b), to(12e3, 1)]);
                if (r && r.url) return res(r.url);
              }
            } catch (e) {
            }
            res(small());
          }, "image/jpeg", 0.8);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function ask2(msg, ok, fn) {
    sheet2(`<div class="nm" style="font-size:17px;line-height:1.6">${esc3(msg)}</div><div style="display:flex;gap:8px;margin-top:16px"><button class="btn r grow" id="yes">${esc3(ok)}</button><button class="btn g grow" id="no">رجوع</button></div>`);
    $3("#no").onclick = close3;
    $3("#yes").onclick = async () => {
      $3("#yes").disabled = true;
      try {
        await fn();
        close3();
      } catch (e) {
        toast2("فشل، جرب تاني");
        $3("#yes").disabled = false;
      }
    };
  }
  function initGal2() {
    const g = $3("#gal");
    if (!g) return;
    const n = g.children.length, dir = getComputedStyle(g).direction === "rtl" ? -1 : 1;
    const cur = () => Math.round(Math.abs(g.scrollLeft) / (g.clientWidth + 8));
    const go = (i) => g.scrollTo({ left: dir * Math.max(0, Math.min(n - 1, i)) * (g.clientWidth + 8), behavior: "smooth" });
    g.onscroll = () => {
      $3("#gcn").textContent = Math.min(n - 1, cur()) + 1 + " / " + n;
    };
    $3("#gnx").onclick = () => go(cur() + 1);
    $3("#gpv").onclick = () => go(cur() - 1);
  }
  return {
    sheet: sheet2,
    closeNow: closeNow2,
    close: close3,
    show: show2,
    edit: edit2,
    sync,
    fitIn,
    drawEd: drawEd3,
    photo,
    photoNew: photoNew2,
    ask: ask2,
    initGal: initGal2,
    getEd: () => ed,
    setEd: (v) => {
      ed = v;
    }
  };
}

// src/screens/sizes.ts
function createSizesSheet(d) {
  const $3 = d.$;
  const esc3 = d.esc;
  const norm2 = d.norm;
  const toast2 = d.toast;
  const sheet2 = d.sheet;
  const close3 = d.close;
  const CFG = { get v() {
    return d.cfg();
  }, set v(x) {
    d.setCfg(x);
  } };
  const SZ_PRESETS = [["مقاسات ملابس", ["S", "M", "L", "XL", "XXL", "3XL"]], ["أرقام", ["38", "40", "42", "44", "46", "48"]], ["أطفال", ["2-3 سنين", "4-5 سنين", "6-7 سنين", "8-9 سنين", "10-11 سنين", "12-13 سنة"]], ["أحذية", ["38", "39", "40", "41", "42", "43", "44", "45"]]];
  const szList2 = () => CFG.v.sz && CFG.v.sz.length ? CFG.v.sz : ["S", "M", "L", "XL", "XXL"];
  async function saveSzList2(list) {
    CFG.v = { ...CFG.v, sz: list };
    try {
      await d.db().collection("cfg").doc("lists").set({ locs: CFG.v.locs || [], grps: CFG.v.grps || [], hg: CFG.v.hg || [], hl: CFG.v.hl || [], gn: CFG.v.gn || {}, sz: list });
    } catch (e) {
      toast2("فشل حفظ المقاسات، جرب تاني");
    }
  }
  function openSizes2(back) {
    const L = szList2();
    sheet2(`<div class="nm" style="font-size:17px">قائمة المقاسات</div><div class="sub">دي المقاسات اللي بتظهر كأزرار جاهزة وقت إضافة قطعة</div>
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:10px 0">${L.map((s, i) => `<span class="chip on">${esc3(s)} <b data-szd="${i}" style="padding:0 4px">×</b></span>`).join("") || '<span class="sub">فاضية</span>'}</div>
  <div style="display:flex;gap:8px"><input id="szi" placeholder="مقاس جديد" style="flex:1 1 0;min-width:0"><button class="btn g" id="sza" style="white-space:nowrap">+ ضيف</button></div>
  <label>قوالب جاهزة</label><div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">${SZ_PRESETS.map((p, i) => `<button class="chip" data-szp="${i}">${p[0]}</button>`).join("")}</div>
  <button class="btn" id="szok" style="width:100%;margin-top:14px;padding:14px">حفظ</button>`, () => back ? back() : close3());
    const save = async (l) => {
      await saveSzList2(l);
      openSizes2(back);
    };
    document.querySelectorAll("[data-szd]").forEach((b) => b.onclick = () => {
      const l = szList2().slice();
      l.splice(+b.dataset.szd, 1);
      save(l);
    });
    document.querySelectorAll("[data-szp]").forEach((b) => b.onclick = () => save(SZ_PRESETS[+b.dataset.szp][1].slice()));
    $3("#sza").onclick = () => {
      const v = $3("#szi").value.trim();
      if (!v) return;
      const l = szList2().slice();
      if (l.some((x) => norm2(x) === norm2(v))) return toast2("المقاس موجود");
      l.push(v);
      save(l);
    };
    $3("#szi").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $3("#sza").click();
      }
    };
    $3("#szok").onclick = () => {
      close3();
      if (back) back();
    };
  }
  return { szList: szList2, saveSzList: saveSzList2, openSizes: openSizes2 };
}

// src/screens/render.ts
function createRender(d) {
  let rAF = 0;
  function rnc2(c) {
    if (d.ready() && d.RELV()[d.tab()] && !d.RELV()[d.tab()].includes(c)) return;
    if (rAF) return;
    rAF = requestAnimationFrame(() => {
      rAF = 0;
      render3();
    });
  }
  function morphGrid2(g, tmp, dk, bind) {
    const nk = [...tmp.children];
    if (!nk.length || !nk[0].dataset || !nk[0].dataset[dk]) {
      g.replaceChildren(...nk);
      return;
    }
    const cur = /* @__PURE__ */ new Map();
    [...g.children].forEach((el) => {
      if (el.dataset && el.dataset[dk]) cur.set(el.dataset[dk], el);
      else el.remove();
    });
    const want = new Set(nk.map((e) => e.dataset[dk]));
    cur.forEach((el, id) => {
      if (!want.has(id)) {
        el.remove();
        cur.delete(id);
      }
    });
    let prev = null;
    nk.forEach((n) => {
      const id = n.dataset[dk], h = n.outerHTML;
      let el = cur.get(id);
      if (!el || el._h !== h) {
        n._h = h;
        bind(n);
        if (el) el.replaceWith(n);
        el = n;
      }
      const nx = prev ? prev.nextSibling : g.firstChild;
      if (el !== nx) g.insertBefore(el, nx);
      prev = el;
    });
  }
  function setH2(el, h, after) {
    const t = document.createElement("div");
    t.innerHTML = h;
    if (t.innerHTML === el.innerHTML) return;
    el.innerHTML = h;
    if (after) after(el);
  }
  function render3() {
    if (window.__drag) return;
    if (d.tab() !== "stk" && (stockState.mode || stockState.sel.size)) resetStockMode();
    d.$("#t1").className = d.tab() === "inv" ? "on" : "";
    d.$("#t2").className = d.tab() === "sales" ? "on" : "";
    d.$("#t3").className = d.tab() === "stk" ? "on" : "";
    d.movePill();
    if (!d.db()) return;
    if (document.activeElement && document.activeElement.id === "sq") {
      d.grid();
      return;
    }
    if (document.activeElement && document.activeElement.id === "sq2") {
      d.salesList();
      return;
    }
    d.tab() === "inv" ? d.renderInv() : d.tab() === "sales" ? d.renderSales() : d.renderStock();
    if (d.tabAnim()) {
      const v = d.$("#view");
      v.classList.remove("fadein");
      void v.offsetWidth;
      v.classList.add("fadein");
      d.setTabAnim(false);
    }
  }
  const ytop2 = (id) => {
    const a = d.$(id);
    return a ? a.getBoundingClientRect().top : null;
  };
  const anch2 = (y0, id) => {
    const sh = d.$(".sh"), a = d.$(id);
    if (y0 == null || !sh || !a) return;
    sh.scrollTop += a.getBoundingClientRect().top - y0;
  };
  const lockS2 = (on) => {
    const v = on ? "hidden" : "";
    document.documentElement.style.overflow = v;
    document.body.style.overflow = v;
  };
  return { rnc: rnc2, morphGrid: morphGrid2, setH: setH2, render: render3, ytop: ytop2, anch: anch2, lockS: lockS2 };
}

// src/screens/filters.ts
function createFilters(pg) {
  const $3 = pg.$;
  const setH2 = pg.setH;
  const sheet2 = pg.sheet;
  const close3 = pg.close;
  let FQ = {};
  let PB = [];
  const FK = {
    __size: "المقاس",
    __color: "اللون",
    __qty: "المتاح",
    __price: "السعر",
    cat: "النوع",
    loc: "القسم",
    grp: "التبويب",
    code: "الكود",
    color: "الألوان",
    cost: "سعر الشراء",
    supplier: "المورد",
    season: "الموسم",
    brand: "الماركة",
    fabric: "القماش",
    note: "ملاحظات"
  };
  const fLabel = (k) => FK[k] || k;
  const QTYV = ["خلص", "ناقص", "متاح"];
  const qtyOf = (it) => pg.tot(it) <= 0 ? "خلص" : pg.tot(it) <= pg.LOW() ? "ناقص" : "متاح";
  function priceBuckets() {
    const ps = pg.items().map((i) => +i.price || 0).filter((p) => p > 0);
    if (!ps.length) return [];
    const mn = Math.min(...ps), mx = Math.max(...ps);
    if (mx <= mn) return [{ lo: mn, hi: mx, label: pg.N(mn) + " ج" }];
    const step = (mx - mn) / 3, out = [];
    for (let k = 0; k < 3; k++) {
      const lo = Math.round(mn + step * k), hi = k < 2 ? Math.round(mn + step * (k + 1)) : mx;
      out.push({ lo, hi, label: pg.N(lo) + "–" + pg.N(hi) + " ج" });
    }
    return out;
  }
  const priceLabel = (p) => {
    const b = PB.find((b2) => p >= b2.lo && p <= b2.hi);
    return b ? b.label : "";
  };
  function itemAttrs(it) {
    const m = {};
    Object.keys(it).forEach((k) => {
      if (k === "id" || k === "name" || k === "photo" || k === "photos" || k === "sizes" || k === "code" || k === "color" || k === "price") return;
      const v = it[k];
      if (v == null || v === "" || typeof v === "object") return;
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") m[k] = [String(v)];
    });
    const sz = /* @__PURE__ */ new Set(), cols = /* @__PURE__ */ new Set();
    (it.sizes || []).forEach((x) => {
      const t = pg.szT(x);
      if (t) sz.add(t);
      (x.cq || []).forEach((e) => {
        if (e.c) cols.add(e.c);
      });
    });
    pg.colorsOf(it).forEach((c) => cols.add(c));
    if (sz.size) m.__size = [...sz];
    if (cols.size) m.__color = [...cols];
    m.__qty = [qtyOf(it)];
    const pl = priceLabel(+it.price || 0);
    if (pl) m.__price = [pl];
    return m;
  }
  function facetDefs2() {
    PB = priceBuckets();
    const cnt = {};
    const add = (k, v) => {
      if (v == null || v === "") return;
      (cnt[k] = cnt[k] || {})[v] = (cnt[k][v] || 0) + 1;
    };
    pg.items().forEach((it) => {
      const a = itemAttrs(it);
      Object.keys(a).forEach((k) => a[k].forEach((v) => add(k, v)));
    });
    const out = [];
    Object.keys(cnt).forEach((k) => {
      const vals = Object.keys(cnt[k]), uniq = vals.length;
      const fixed = ["__qty", "__price", "__size", "__color", "cat", "loc", "grp"].includes(k);
      if (!fixed) {
        if (uniq > 40) return;
        if (pg.items().length > 6 && uniq >= pg.items().length * 0.8) return;
      }
      if (!uniq) return;
      out.push({ k, label: fLabel(k), vals: vals.sort((a, b) => cnt[k][b] - cnt[k][a]).map((v) => ({
        v,
        n: cnt[k][v],
        label: k === "grp" ? pg.grpName(v) : k === "loc" ? "قسم " + v : v
      })) });
    });
    const ord = (k) => {
      const i = ["__qty", "__size", "__color", "__price", "cat", "grp", "loc"].indexOf(k);
      return i < 0 ? 99 : i;
    };
    out.sort((a, b) => ord(a.k) - ord(b.k));
    return out;
  }
  function matchesF2(it) {
    const ks = Object.keys(FQ);
    if (!ks.length) return true;
    const a = itemAttrs(it);
    for (const k of ks) {
      const s = FQ[k];
      if (!s || !s.size) continue;
      const vs = a[k] || [];
      if (!vs.some((v) => s.has(v))) return false;
    }
    return true;
  }
  const fm2 = (i) => matchesF2(i);
  function searchBlob2(it) {
    const a = itemAttrs(it), parts = [it.name || "", it.code || "", it.cat || "", it.color || "", it.loc || "", it.grp ? pg.grpName(it.grp) : ""];
    Object.keys(a).forEach((k) => parts.push(...a[k]));
    return parts.join(" ");
  }
  const FQV2 = (k) => FQ[k] || /* @__PURE__ */ new Set();
  function toggleF2(k, v) {
    const s = new Set(FQV2(k));
    s.has(v) ? s.delete(v) : s.add(v);
    if (s.size) FQ[k] = s;
    else delete FQ[k];
  }
  function clearF2() {
    FQ = {};
    pg.setLowF(false);
  }
  function chipRow2(k, allLabel, short) {
    const def = facetDefs2().find((f) => f.k === k);
    if (!def) return "";
    const sel = FQV2(k);
    const cnt = pg.items().filter(matchesF2).length;
    return `<button class="chip ${!sel.size ? "on" : ""}" data-fk="${k}" data-fv="">${allLabel}</button>` + def.vals.slice(0, short || 60).map((v) => `<button class="chip ${sel.has(v.v) ? "on" : ""}" data-fk="${k}" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join("");
  }
  function fBar2() {
    const ks = Object.keys(FQ).filter((k) => FQ[k] && FQ[k].size);
    if (!ks.length) return "";
    const chips = ks.map((k) => [...FQ[k]].map((v) => `<button class="chip on" data-unf="${k}|${pg.esc(v)}">${pg.esc(k === "grp" ? pg.grpName(v) : k === "loc" ? "قسم " + v : v)} ×</button>`).join("")).join("");
    return `<div class="chips" style="padding:4px 0"><span class="sub" style="align-self:center;font-weight:700">الفلاتر:</span>${chips}<button class="chip" data-clr="1" style="color:var(--red)">مسح الكل</button></div>`;
  }
  const bindC2 = () => {
    document.querySelectorAll("#fbar [data-clr]").forEach((b) => b.onclick = () => {
      clearF2();
      pg.renderInv();
    });
    document.querySelectorAll("#fbar [data-unf]").forEach((b) => b.onclick = () => {
      const [k, v] = b.dataset.unf.split("|");
      toggleF2(k, v);
      pg.renderInv();
    });
    document.querySelectorAll("#fbar [data-fk]").forEach((b) => b.onclick = () => {
      const k = b.dataset.fk;
      if (b.dataset.fv === "") delete FQ[k];
      else toggleF2(k, b.dataset.fv);
      pg.renderInv();
    });
  };
  function fRows2() {
    const g = `<button class="chip ${pg.lowF() ? "on" : ""}" data-low="1" style="color:var(--amb)">الناقص (${pg.items().filter((i) => pg.tot(i) <= pg.LOW() && matchesF2(i)).length})</button><button class="chip" data-openf="1" style="border-style:dashed">＋ فلتر</button><button class="chip ${!FQV2("grp").size ? "on" : ""}" data-fk="grp" data-fv="">الكل</button>` + (facetDefs2().find((f) => f.k === "grp") || { vals: [] }).vals.map((v) => `<button class="chip ${FQV2("grp").has(v.v) ? "on" : ""}" data-fk="grp" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join("");
    const l = facetDefs2().find((f) => f.k === "loc");
    const lrow = pg.lOpen() && l ? `<button class="chip ${!FQV2("loc").size ? "on" : ""}" data-fk="loc" data-fv="">كل الأقسام</button>` + l.vals.map((v) => `<button class="chip ${FQV2("loc").has(v.v) ? "on" : ""}" data-fk="loc" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} (${v.n})</button>`).join("") : "";
    return [g, lrow];
  }
  const bindF2 = () => {
    const bind = (root) => {
      if (!root) return;
      root.querySelectorAll(".chip").forEach((x) => x.onclick = () => {
        if (x.dataset.low) {
          pg.setLowF(!pg.lowF());
          pg.renderInv();
          return;
        }
        if (x.dataset.openf) {
          openFilters2();
          return;
        }
        if (x.dataset.fk != null) {
          const k = x.dataset.fk;
          if (x.dataset.fv === "") delete FQ[k];
          else toggleF2(k, x.dataset.fv);
          pg.renderInv();
        }
      });
    };
    bind(pg.$("#gchips"));
    bind(pg.$("#lchips"));
  };
  function openFilters2() {
    const defs = facetDefs2();
    const body = defs.map((d) => {
      const sel = FQV2(d.k);
      return `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:14px">${pg.esc(d.label)}</b><span class="sub">${sel.size ? sel.size + " مختار" : "—"}</span></div>
    <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0">${d.vals.slice(0, 40).map((v) => `<button class="chip ${sel.has(v.v) ? "on" : ""}" data-fk="${pg.esc(d.k)}" data-fv="${pg.esc(v.v)}">${pg.esc(v.label)} <small>(${v.n})</small></button>`).join("")}</div></div>`;
    }).join("") || '<div class="empty">مفيش خصائص للفلترة لسه</div>';
    pg.sheet(`<div class="nm" style="font-size:18px">الفلاتر</div><div class="sub">كل خاصية في القطعة بتبان هنا لوحدها — ضيف أي حقل جديد للقطعة وهتلاقيه</div>
  <div id="fl">${body}</div>
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn grow" id="fok">تمام</button><button class="btn g" id="fclr">مسح الكل</button></div>`, pg.close, 1);
    document.querySelectorAll("#fl [data-fk]").forEach((b) => b.onclick = () => {
      toggleF2(b.dataset.fk, b.dataset.fv);
      const s = pg.$(".sh") ? pg.$(".sh").scrollTop : 0;
      openFilters2();
      const s2 = pg.$(".sh");
      if (s2) s2.scrollTop = s;
    });
    pg.$("#fok").onclick = () => {
      pg.close();
      pg.renderInv();
    };
    pg.$("#fclr").onclick = () => {
      clearF2();
      const s = pg.$(".sh") ? pg.$(".sh").scrollTop : 0;
      openFilters2();
      const s2 = pg.$(".sh");
      if (s2) s2.scrollTop = s;
    };
  }
  return {
    facetDefs: facetDefs2,
    matchesF: matchesF2,
    fm: fm2,
    searchBlob: searchBlob2,
    chipRow: chipRow2,
    fBar: fBar2,
    fRows: fRows2,
    bindC: bindC2,
    bindF: bindF2,
    openFilters: openFilters2,
    toggleF: toggleF2,
    clearF: clearF2,
    FQV: FQV2,
    dropF: (k) => {
      delete FQ[k];
    },
    /** the whole chosen set at once, for restoring a state (the tests do this) */
    setFQ: (v) => {
      FQ = v;
    }
  };
}

// src/screens/csv.ts
function createCsv(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const toolsSheet3 = pg.toolsSheet;
  let csvR = "all";
  function csvRange() {
    const now = /* @__PURE__ */ new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (csvR === "today") return { from: d0.getTime(), to: Infinity };
    if (csvR === "week") {
      const a = new Date(d0);
      a.setDate(a.getDate() - 6);
      return { from: a.getTime(), to: Infinity };
    }
    if (csvR === "month") return { from: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), to: Infinity };
    return { from: 0, to: Infinity };
  }
  function csvItems2() {
    const rows = [["الاسم", "الكود", "النوع", "القسم", "التبويب", "الألوان", "سعر البيع", "سعر الشراء", "المقاس", "نوع المقاس", "العدد", "لكل لون"]];
    pg.items().forEach((it) => (it.sizes || []).forEach((x) => rows.push([
      it.name,
      it.code || "",
      it.cat || "",
      it.loc || "",
      it.grp ? pg.grpName(it.grp) : "",
      pg.colorsOf(it).join(" / "),
      +it.price || 0,
      it.cost == null ? "" : it.cost,
      pg.szT(x),
      x.t === "age" ? "عمر" : x.t === "both" ? "مقاس وعمر" : "مقاس",
      +x.q || 0,
      (x.cq || []).map((e) => e.c + ":" + e.q).join(" | ")
    ])));
    pg.downloadCSV("jard-items-" + csvDay2(Date.now()) + ".csv", rows);
  }
  function csvSales2() {
    const { from, to } = csvRange(), inR = (t) => t >= from && t < to;
    const rows = [["رقم الأوردر", "التاريخ", "القطعة", "الكود", "المقاس", "اللون", "السعر الأصلي", "سعر البيع", "سعر الشراء", "طريقة الدفع", "العميل", "الهاتف", "مرتجع", "المبلغ المرتجع", "استبدال"]];
    pg.sales().filter((s) => inR(s.ts)).sort((a, b) => a.ts - b.ts).forEach((s) => rows.push([
      pg.NUMS().get(pg.okey(s)) || "",
      csvDate(s.ts),
      s.name || "",
      s.code || "",
      s.size || "",
      s.color || "",
      s.list || 0,
      s.price || 0,
      pg.costOf(s) == null ? "" : pg.costOf(s),
      s.pay === "wallet" ? "محفظة" : s.pay === "split" ? "مقسّم" : "كاش",
      s.cname || "",
      s.cphone || "",
      s.ret ? "نعم" : "",
      s.ret ? s.refund || 0 : "",
      s.exch ? "نعم" : ""
    ]));
    pg.downloadCSV("jard-sales-" + csvDay2(Date.now()) + ".csv", rows);
  }
  function csvExpenses2() {
    const { from, to } = csvRange(), inR = (t) => t >= from && t < to;
    const rows = [["التاريخ", "النوع", "البيان", "ملاحظات", "المبلغ"]];
    pg.expenses().filter((e) => inR(e.ts)).sort((a, b) => a.ts - b.ts).forEach((e) => rows.push([csvDate(e.ts), e.cat || "", e.title || "", e.note || "", +e.amount || 0]));
    pg.downloadCSV("jard-expenses-" + csvDay2(Date.now()) + ".csv", rows);
  }
  function openCsv2() {
    pg.sheet(`<div class="nm" style="font-size:18px">تصدير CSV</div><div class="sub">الملف بينزل على الجهاز ويفتح في Excel أو Google Sheets بالعربي</div>
  <label>الفترة (للمبيعات والمصاريف)</label>
  <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:0">${[["today", "النهارده"], ["week", "آخر 7 أيام"], ["month", "الشهر ده"], ["all", "الكل"]].map(([k, l]) => `<button class="chip ${csvR === k ? "on" : ""}" data-cr="${k}">${l}</button>`).join("")}</div>
  <button class="btn g" id="cvi" style="width:100%;margin-top:12px;padding:16px;font-size:16px">القطع والمقاسات (${pg.items().length})</button>
  <button class="btn g" id="cvs" style="width:100%;margin-top:10px;padding:16px;font-size:16px">المبيعات (${pg.sales().length} قطعة)</button>
  <button class="btn g" id="cvx" style="width:100%;margin-top:10px;padding:16px;font-size:16px">المصاريف (${pg.expenses().length})</button>
  <button class="btn g" id="cvl" style="width:100%;margin-top:10px;padding:16px;font-size:16px">النواقص (${pg.lowRows().length} مقاس)</button>`, pg.toolsSheet);
    document.querySelectorAll("[data-cr]").forEach((b) => b.onclick = () => {
      csvR = b.dataset.cr;
      openCsv2();
    });
    pg.$("#cvi").onclick = csvItems2;
    pg.$("#cvs").onclick = csvSales2;
    pg.$("#cvx").onclick = csvExpenses2;
    pg.$("#cvl").onclick = () => pg.downloadCSV(
      "jard-low-stock-" + csvDay2(Date.now()) + ".csv",
      [["القطعة", "الكود", "القسم", "المقاس", "اللون", "المتاح"]].concat(pg.lowRows().map((r) => [r.it.name, r.it.code || "", r.it.loc || "", pg.szT(r.x), r.c || "", r.q]))
    );
  }
  return { csvItems: csvItems2, csvSales: csvSales2, csvExpenses: csvExpenses2, openCsv: openCsv2 };
}

// src/screens/shortages.ts
function createShortages(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const close3 = pg.close;
  function lowRows2() {
    const out = [];
    pg.items().forEach((it) => (it.sizes || []).forEach((x, i) => {
      const cols = x.cq && x.cq.length ? x.cq.map((e) => e.c) : [""];
      cols.forEach((c) => {
        const q2 = c ? pg.cqGet(x, c) : +x.q || 0;
        if (q2 <= 1) out.push({ it, i, x, c, q: q2, label: pg.szT(x) + (c ? " • " + c : "") });
      });
    }));
    return out.sort((a, b) => a.q - b.q || pg.norm(a.it.name).localeCompare(pg.norm(b.it.name)));
  }
  function lowBanH2() {
    const L = lowRows2(), out = L.filter((r) => r.q <= 0).length, low = L.filter((r) => r.q > 0).length;
    if (!L.length) return "";
    return `<div onclick="openReorder()" style="display:flex;align-items:center;gap:10px;padding:10px 12px;margin:0 0 10px;border:1px solid var(--amb);border-radius:14px;background:var(--card);cursor:pointer">
    <div class="grow" style="min-width:0"><b style="color:var(--amb);font-size:14px">${out ? "خلص " + out + " مقاس" : "فيه " + low + " مقاس ناقص"}</b>
    <div class="sub">${L.length} مقاس ناقص — اضغط للقائمة</div></div>
    <span class="btn g" style="padding:7px 12px;font-size:13px">اعرض</span></div>`;
  }
  function lowBanBind2() {
  }
  function openReorder2() {
    const L = lowRows2();
    const groups = /* @__PURE__ */ new Map();
    L.forEach((r) => {
      if (!groups.has(r.it.id)) groups.set(r.it.id, { it: r.it, rows: [] });
      groups.get(r.it.id).rows.push(r);
    });
    const body = [...groups.values()].map((g) => `<div style="border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)">
    <div style="display:flex;gap:8px;align-items:center">${pg.photosOf(g.it)[0] ? `<img src="${pg.esc(pg.photosOf(g.it)[0])}" style="width:44px;height:44px;border-radius:8px;object-fit:cover" alt="">` : ""}
    <div class="grow" style="min-width:0"><div class="nm" style="font-size:14px">${pg.esc(g.it.name)}</div><div class="sub">${pg.esc([g.it.code && "كود " + g.it.code, g.it.loc && "قسم " + g.it.loc].filter(Boolean).join(" • "))}</div></div>
    <b class="pr" style="font-size:12px;color:var(--amb)">${g.rows.length} مقاس</b></div>
    <div style="margin-top:6px">${g.rows.map((r) => `<div style="display:flex;gap:8px;align-items:center;padding:5px 0;border-top:1px solid var(--bd);font-size:13px">
      <span class="grow" style="min-width:0">${pg.esc(r.label)}</span>
      <span class="${r.q <= 0 ? "q z" : "q l"}" style="min-width:52px">${r.q}</span></div>`).join("")}</div></div>`).join("") || '<div class="empty">مفيش نواقص — كل المقاسات فيها قطعتين أو أكتر</div>';
    const zeros = L.filter((r) => r.q <= 0).length, ones = L.length - zeros;
    pg.sheet(`<div class="nm" style="font-size:18px">النواقص</div>
  <div class="sub">المقاسات اللي خلصت (${zeros}) أو فاضل منها واحد (${ones}) — ${L.length} مقاس في ${groups.size} قطعة</div>
  <div style="display:flex;gap:8px;margin-top:10px">
  <button class="btn g grow" id="rocopy" style="padding:10px 12px;font-size:13px">نسخ القائمة</button>
  <button class="btn g" id="rocsv" style="padding:10px 12px;font-size:13px">CSV</button></div>
  <div id="rolist">${body}</div>`, pg.close, 1);
    pg.$("#rocopy").onclick = () => {
      const txt = "النواقص (" + L.length + "):\n" + [...groups.values()].map((g) => "• " + g.it.name + " — " + g.rows.map((r) => r.label + " (فاضل " + r.q + ")").join(" / ")).join("\n");
      pg.copyTxt(txt);
    };
    pg.$("#rocsv").onclick = () => pg.downloadCSV(
      "jard-low-stock-" + csvDay2(Date.now()) + ".csv",
      [["القطعة", "الكود", "القسم", "المقاس", "اللون", "الفاضل"]].concat(L.map((r) => [r.it.name, r.it.code || "", r.it.loc || "", pg.szT(r.x), r.c || "", r.q]))
    );
  }
  return { lowRows: lowRows2, lowBanH: lowBanH2, lowBanBind: lowBanBind2, openReorder: openReorder2 };
}

// src/screens/users.ts
function createUsers(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const ROLELBL2 = (r) => r === "admin" ? "مسؤول" : r === "staff" ? "موظف" : r === "pending" ? "بانتظار التفعيل" : "بدون صلاحية";
  function openUsers2() {
    const fs = window.__rawFs && window.__rawFs();
    if (!fs) return pg.toast("مفيش اتصال بقاعدة البيانات");
    pg.sheet(`<div class="nm" style="font-size:18px">المستخدمين والصلاحيات</div>
  <div class="sub">الصلاحية بتتقرأ من مستند users/{uid} في القاعدة، مش من الجهاز</div>
  <div class="sub" style="margin-top:8px;padding:9px;border:1px solid var(--bd);border-radius:10px;background:var(--card);line-height:1.9">عشان تضيف موظف: خليه يسجّل دخول بحسابه مرة واحدة من شاشة الدخول، وبعدها اسمه يظهر هنا «بانتظار التفعيل» — اضغط «موظف» وهو يشتغل على طول. مفيش حاجة تتعمل من الكونسول.</div>
  <div style="display:flex;gap:8px;align-items:center;margin-top:10px;padding:10px;border:1px solid var(--bd);border-radius:12px;background:var(--card)">
    <div class="grow" style="min-width:0"><div class="sub" style="font-size:12px">معرّفك (uid)</div>
    <div style="direction:ltr;text-align:start;unicode-bidi:isolate;font-size:12px;font-weight:700;word-break:break-all">${pg.esc(window.__myUid || "")}</div></div>
    <button class="btn g" id="ucopy" style="padding:8px 12px;font-size:13px;white-space:nowrap">نسخ</button></div>
  <div id="ul"><div class="empty">جاري التحميل…</div></div>
  <button class="btn g" id="uref" style="width:100%;margin-top:14px;padding:12px">تحديث</button>`, pg.openAdvanced, 1);
    pg.$("#ucopy").onclick = () => pg.copyTxt(window.__myUid || "");
    const load = () => {
      pg.$("#ul").innerHTML = '<div class="empty">جاري التحميل…</div>';
      fs.collection("users").get().then((s) => {
        const rk = (r) => r === "pending" ? 0 : r === "admin" ? 1 : 2;
        const list = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => rk(a.role) - rk(b.role));
        if (!list.length) {
          pg.$("#ul").innerHTML = '<div class="empty">مفيش مستخدمين</div>';
          return;
        }
        pg.$("#ul").innerHTML = list.map((u) => {
          const me = u.id === window.__myUid;
          const mail = me ? window.USEREMAIL || u.email || "" : u.email || "";
          const bt = (r, l, cls) => `<button class="chip ${u.role === r ? "on" : ""}" data-ur="${pg.esc(u.id)}|${r}" ${me ? 'disabled style="opacity:.4"' : ""}>${l}</button>`;
          return `<div style="border:1px solid var(--bd);border-radius:12px;padding:10px;margin-top:10px;background:var(--card)">
          <div class="nm" style="font-size:14px">${pg.esc(mail || "بدون إيميل")}${me ? ' <span class="mut" style="font-size:12px">(أنت)</span>' : ""}</div>
          <div class="sub" style="direction:ltr;text-align:start;unicode-bidi:isolate;font-size:11px;word-break:break-all">${pg.esc(u.id)}</div>
          <div class="sub" style="margin-top:2px;font-weight:700">${ROLELBL2(u.role)}</div>
          <div class="chips" style="flex-wrap:wrap;overflow:visible;padding:6px 0 0">${u.role === "pending" ? bt("staff", "فعّله موظف") : bt("staff", "موظف")}${bt("admin", "مسؤول")}${bt("pending", "إيقاف")}</div></div>`;
        }).join("");
        document.querySelectorAll("[data-ur]").forEach((b) => b.onclick = async () => {
          const [uid2, r] = b.dataset.ur.split("|");
          if (uid2 === window.__myUid) return pg.toast("مش تقدر تغيّر صلاحيتك بنفسك");
          b.disabled = true;
          try {
            await fs.collection("users").doc(uid2).update({ role: r });
            pg.toast("اتغيّرت لـ " + ROLELBL2(r));
            load();
          } catch (e) {
            pg.toast("فشل: " + (e && e.code || ""));
            b.disabled = false;
          }
        });
      }).catch((e) => {
        const c = String(e && e.code || "").replace("firestore/", "");
        pg.$("#ul").innerHTML = '<div class="empty">' + (c === "permission-denied" ? "القواعد رافضة القراءة. انشر قواعد Firestore الأول." : "مش قادر أقرأ المستخدمين (" + pg.esc(c) + ")") + "</div>";
      });
    };
    pg.$("#uref").onclick = load;
    load();
  }
  return { openUsers: openUsers2, ROLELBL: ROLELBL2 };
}

// src/screens/advanced.ts
function createAdvanced(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const toolsSheet3 = pg.toolsSheet;
  function openAdvanced3() {
    if (pg.ROLE() !== "admin") return;
    pg.sheet(`<div class="nm" style="font-size:18px">إعدادات متقدمة</div>
  <div class="sub">أدوات صاحب المحل. مش محتاجها في الشغل اليومي.</div>
  <button class="btn g" id="advu" style="width:100%;margin-top:14px;padding:15px;font-size:15px;text-align:start">👥 المستخدمين والصلاحيات<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">مين يقدر يفتح التطبيق، ودور كل واحد</div></button>
  <button class="btn g" id="advr" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🔐 قواعد Firestore<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">خطوة مرة واحدة عند التجهيز — عادةً مش هتحتاجها تاني</div></button>
  <button class="btn g" id="advs" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🧪 بيانات تجريبية<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">٨ قطع بصور وأسعار وكميات — للتجربة بس</div></button>
  <button class="btn g" id="advc" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🧹 امسح البيانات التجريبية<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">بيمسح القطع اللي عملها الزرار اللي فوق وبس</div></button>
  <div class="sub" style="margin-top:12px;font-size:12px">الصلاحية بتتقرأ من مستند users/{uid} في القاعدة.</div>`, pg.toolsSheet, 1);
    pg.$("#advu").onclick = pg.openUsers;
    pg.$("#advr").onclick = pg.openRules;
    if (pg.$("#advs")) pg.$("#advs").onclick = () => pg.seedCreate();
    if (pg.$("#advc")) pg.$("#advc").onclick = () => pg.seedClear();
  }
  return { openAdvanced: openAdvanced3 };
}

// src/screens/rules.ts
function createRules(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const RULES_TXT2 = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function myRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    function isAdmin() { return signedIn() && myRole() == 'admin'; }
    function isTeam() { return signedIn() && (myRole() == 'admin' || myRole() == 'staff'); }

    /* ===== البيعة: الشكل + السعر ===== */
    /* الخصم مفتوح للكل. القيد الوحيد على السعر إنه لازم يكون أكبر من صفر. */
    function saleShape(d) {
      return d.itemId is string && d.price is number && d.list is number
        && d.price > 0
        && d.get('pay', 'cash') in ['cash', 'wallet', 'split'];
    }
    /* المحفظة جزء من السعر، ومش موجودة غير في الدفع المقسّم */
    function saleWalletOk(d) {
      return d.get('wal', 0) >= 0
        && d.get('wal', 0) <= d.price
        && (d.get('wal', 0) == 0 || d.get('pay', 'cash') == 'split');
    }
    /* المرتجع مبيزيدش عن اللي اتدفع (هامش قرش واحد للتقريب) */
    function refundOk(d) {
      return !('refund' in d) || (d.refund is number && d.refund >= 0 && d.refund <= d.price + 0.01);
    }
    function retOk(d) {
      return (!('ret' in d) || (d.ret is number && d.ret >= 0))
        && (!('exch' in d) || (d.exch is number && d.exch >= 0));
    }

    match /users/{uid} {
      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());
      allow create: if signedIn() && request.auth.uid == uid
        && request.resource.data.role == 'pending'
        && request.resource.data.keys().hasOnly(['role','email','name','ts']);
      allow update: if isAdmin() && uid != request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['role','email','name','ts'])
        && request.resource.data.role in ['admin','staff','pending'];
      allow delete: if isAdmin() && uid != request.auth.uid;
    }

    match /items/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isAdmin() || (isTeam()
        && request.resource.data.price == resource.data.price
        && request.resource.data.name == resource.data.name
        && request.resource.data.get('cost', null) == resource.data.get('cost', null));
      allow delete: if isAdmin();
    }

    match /stock/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isTeam();
      allow delete: if isAdmin();
    }

    match /sales/{id} {
      allow read: if isTeam();
      /* بيعة جديدة: من غير مرتجع جاهز، وبسعر أكبر من صفر.
         المسؤول مستثنى من شرط المرتجع بس (استرجاع النسخة الاحتياطية وإلغاء أوردر). */
      allow create: if isTeam()
        && saleShape(request.resource.data)
        && saleWalletOk(request.resource.data)
        && refundOk(request.resource.data)
        && (isAdmin() || ((!('ret' in request.resource.data) || request.resource.data.ret == 0)
          && (!('refund' in request.resource.data) || request.resource.data.refund == 0)));
      /* تعديل بيعة: المرتجع والمحفظة بس، وبأرقام مستحيلة ممنوعة */
      allow update: if isAdmin() || (isTeam()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['ret','refund','exch','wal'])
        && refundOk(request.resource.data)
        && retOk(request.resource.data)
        && saleWalletOk(request.resource.data));
      allow delete: if isAdmin();
    }

    match /expenses/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isTeam();
      allow delete: if isAdmin();
    }

    match /days/{id} {
      allow read: if isTeam();
      /* اليوم بيتولد مفتوح بس */
      allow create: if isAdmin() || (isTeam()
        && request.resource.data.keys().hasOnly(['open','openCash','close']));
      /* اليوم المقفول أرقامه اتقفلت: المسؤول بس يقدر يعدّلها */
      allow update: if isAdmin() || (isTeam()
        && (resource.data.get('close', 0) == 0
          || request.resource.data.diff(resource.data).affectedKeys().hasOnly(['closeCash'])));
      allow delete: if isAdmin();
    }

    match /cfg/{id} {
      allow read: if isTeam();
      allow write: if isTeam();
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}`;
  function openRules2() {
    pg.sheet(`<div class="nm" style="font-size:18px">قواعد Firestore</div>
  <div class="sub">انسخ النص ده كله وحطه في Firebase ← Firestore Database ← Rules ← نشر</div>
  <pre id="rtx" style="direction:ltr;text-align:left;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;font-size:11px;line-height:1.5;overflow:auto;max-height:46vh;white-space:pre;-webkit-user-select:text;user-select:text">${esc(RULES_TXT2)}</pre>
  <button class="btn" id="rcy" style="width:100%;margin-top:10px;padding:12px">نسخ القواعد</button>
  <div class="dis" style="margin-top:12px;font-size:12px;line-height:1.7">قبل ما تنشرها: افتح التطبيق وسجّل دخول، هيظهرلك معرّفك (uid) — حطه في users كـ document ID واكتب role = admin، وبعد كده انشر القواعد. لو نشرتها الأول هتتقفل الكتابة لحد ما تعمل الخطوة دي.</div>`, openAdvanced, 1);
    pg.$("#rcy").onclick = () => pg.copyTxt(RULES_TXT2);
  }
  return { openRules: openRules2, RULES_TXT: RULES_TXT2 };
}

// src/screens/order.ts
function createOrder(pg) {
  const $3 = pg.$;
  const sheet2 = pg.sheet;
  const close3 = pg.close;
  const show2 = pg.show;
  let ord = [], ordT = "", ordAuto = true, ordPay = "cash", ordSW = "", ordCust = { n: "", p: "" };
  const itOf = (l) => pg.items().find((x) => x.id === l.id);
  function addLine2(id, i0, c0) {
    const it = pg.items().find((x) => x.id === id);
    if (!it) return;
    const i = i0 != null ? i0 : it.sizes.findIndex((x) => x.q > 0);
    if (i < 0) return pg.toast("القطعة دي خلصت");
    const cols = pg.colorsOf(it), c = c0 != null ? c0 : cols.find((c2) => pg.avail(it, i, c2) > 0) || cols[0] || "";
    const ex = ord.find((l) => l.id === id && l.i === i && l.c === c && l.p === "");
    if (!ex) ord.push({ id, i, c, n: 1, p: "" });
    else if (ex.n < pg.avail(it, i, c)) ex.n++;
    else pg.toast("ده كل المتاح");
  }
  function sellForm22(id, i0) {
    const it = pg.items().find((x) => x.id === id);
    if (!it) return;
    if (!pg.openDay()) {
      pg.autoClose();
      return pg.noDay();
    }
    chooseVar2(id, i0, () => pg.show(id));
  }
  function chooseVar2(id, i0, back, st, noAuto) {
    const it = pg.items().find((x) => x.id === id);
    if (!it) return;
    const sz = it.sizes.map((x, i) => i).filter((i) => it.sizes[i].q > 0), cols = pg.colorsOf(it);
    if (!sz.length) return pg.toast("القطعة دي خلصت");
    st = st || { si: i0 != null && sz.includes(i0) ? i0 : sz.length === 1 ? sz[0] : null, ci: cols.length < 2 ? cols[0] || "" : null };
    if (!noAuto && st.si != null && st.ci != null && sz.length === 1 && cols.length < 2) return addLine2(id, st.si, st.ci), drawOrder2();
    const av = (c) => st.si != null ? pg.avail(it, st.si, c) : sz.reduce((a, i) => a + pg.avail(it, i, c), 0);
    if (st.ci != null && cols.length > 1 && av(st.ci) < 1) st.ci = null;
    const big = "padding:14px 18px;font-size:17px;border-radius:14px";
    pg.sheet(`<div class="nm" style="font-size:18px">${esc2(it.name)}${it.code ? ` <span class="mut" style="font-weight:400">كود ${esc2(it.code)}</span>` : ""}</div><div class="sub">${N2(it.price)} ج</div>
  <label>اختار المقاس أو العمر</label><div class="chips" style="flex-wrap:wrap;gap:8px;overflow:visible">${sz.map((i) => `<button class="chip ${st.si === i ? "on" : ""}" data-cs="${i}" style="${big}">${esc2(pg.szT(it.sizes[i]))} <small>(${it.sizes[i].q})</small>${spOf(it, it.sizes[i]) !== +it.price ? ` <small>• ${N2(spOf(it, it.sizes[i]))} ج</small>` : ""}</button>`).join("")}</div>
  ${cols.length > 1 ? `<label>اختار اللون</label><div class="chips" style="flex-wrap:wrap;gap:8px;overflow:visible">${cols.map((c) => `<button class="chip ${st.ci === c ? "on" : ""}" data-cc="${esc2(c)}" ${av(c) < 1 ? 'disabled style="opacity:.35;' + big + '"' : 'style="' + big + '"'}>${esc2(c)} <small>(${av(c)})</small></button>`).join("")}</div>` : ""}
  <button class="btn" id="cvo" style="margin-top:18px;width:100%;padding:16px;font-size:18px" ${st.si == null || st.ci == null ? "disabled" : ""}>إضافة للأوردر</button>`, back, 1);
    function paintVar() {
      document.querySelectorAll("[data-cs]").forEach((b) => b.classList.toggle("on", +b.dataset.cs === st.si));
      document.querySelectorAll("[data-cc]").forEach((b) => {
        const n = av(b.dataset.cc);
        b.classList.toggle("on", st.ci === b.dataset.cc);
        b.disabled = n < 1;
        b.style.opacity = n < 1 ? ".35" : "";
        const sm = b.querySelector("small");
        if (sm) sm.textContent = "(" + n + ")";
      });
      const o = pg.$("#cvo");
      if (o) o.disabled = st.si == null || st.ci == null;
    }
    document.querySelectorAll("[data-cs]").forEach((b) => b.onclick = () => {
      st.si = +b.dataset.cs;
      if (st.ci != null && cols.length > 1 && av(st.ci) < 1) st.ci = null;
      paintVar();
    });
    document.querySelectorAll("[data-cc]").forEach((b) => b.onclick = () => {
      if (b.disabled) return;
      st.ci = b.dataset.cc;
      paintVar();
    });
    pg.$("#cvo").onclick = () => {
      if (st.si == null || st.ci == null) return;
      addLine2(id, st.si, st.ci);
      drawOrder2();
    };
  }
  function openOrder2() {
    if (!pg.openDay()) {
      pg.autoClose();
      return pg.noDay();
    }
    ord.length ? drawOrder2() : pickItem2();
  }
  function pickItem2() {
    pg.sheet(`<div class="nm" style="font-size:16px">اختار قطعة للأوردر</div><div style="display:flex;gap:8px;margin-top:8px"><input id="pq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="flex:1 1 0;min-width:0"><button class="btn g" id="psc" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div><div id="pl"></div>`, () => ord.length ? drawOrder2() : pg.close(), 1);
    pg.$("#psc").onclick = pg.scanForOrder;
    const fill = () => {
      const t = norm(pg.$("#pq").value), l = pg.items().filter((i) => !t || norm([i.name, i.color, i.code, i.cat].join(" ")).includes(t));
      pg.$("#pl").innerHTML = l.map((i) => `<div class="row" data-pk="${i.id}" style="cursor:pointer;opacity:${tot(i) ? 1 : 0.4}">${pg.photosOf(i)[0] ? `<img src="${esc2(pg.photosOf(i)[0])}" style="width:44px;height:44px;object-fit:cover;border-radius:8px" alt="">` : ""}<div class="grow"><div class="nm" style="font-size:14px">${esc2(i.name)}</div><div class="sub">${esc2([i.color, i.code && "كود " + i.code].filter(Boolean).join(" • "))}</div></div><div class="pr">${N2(i.price)}</div><span class="mut">${tot(i)}</span></div>`).join("") || '<div class="empty">مفيش نتائج</div>';
      document.querySelectorAll("#pl [data-pk]").forEach((r) => r.onclick = () => {
        const it = pg.items().find((x) => x.id === r.dataset.pk);
        if (!it || !tot(it)) return pg.toast("القطعة دي خلصت");
        chooseVar2(it.id, null, pickItem2);
      });
    };
    pg.$("#pq").oninput = fill;
    fill();
  }
  function calc2() {
    const L = ord.map((l) => ({ l, it: itOf(l) })).filter((o) => o.it), isF = (l) => l.p !== "" && +l.p >= 0;
    const fixedSum = L.filter((o) => isF(o.l)).reduce((a, o) => a + +o.l.p * o.l.n, 0), free = L.filter((o) => !isF(o.l));
    const freeOrig = free.reduce((a, o) => a + lpOf(o.it, o.l) * o.l.n, 0), orig = L.reduce((a, o) => a + lpOf(o.it, o.l) * o.l.n, 0);
    const T = !free.length ? fixedSum : ordAuto ? fixedSum + freeOrig : +ordT || 0;
    return { L, isF, fixedSum, free, freeOrig, orig, T, pieces: L.reduce((a, o) => a + o.l.n, 0) };
  }
  function lineHtml2(l, k) {
    const it = itOf(l), cols = pg.colorsOf(it);
    return `<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)">
  <div style="display:flex;align-items:center;gap:6px"><div class="grow nm" style="font-size:14px">${esc2(it.name)}${it.code ? ` <span class="mut" style="font-weight:400">كود ${esc2(it.code)}</span>` : ""}</div><button class="btn g" data-plus="${k}" style="padding:3px 11px;font-size:15px;font-weight:700">+</button><button class="btn r" data-x="${k}" style="padding:3px 9px;font-size:12px">×</button></div>
  <div class="row" style="gap:6px;padding:6px 0;border:0"><select class="sz" data-k="${k}" style="flex:1 1 0;min-width:0;font-size:12px;padding:4px 4px">${it.sizes.map((x, j) => `<option value="${j}" ${j === l.i ? "selected" : ""} ${x.q < 1 ? "disabled" : ""}>${esc2(pg.szT(x))}</option>`).join("")}</select>${cols.length > 1 ? `<select class="cs" data-k="${k}" style="flex:1 1 0;min-width:0;font-size:12px;padding:4px 4px">${cols.map((c) => `<option value="${esc2(c)}" ${c === l.c ? "selected" : ""} ${it.sizes[l.i].cq && pg.avail(it, l.i, c) < 1 ? "disabled" : ""}>${esc2(c)}</option>`).join("")}</select>` : ""}<input class="qn" data-k="${k}" type="number" inputmode="numeric" min="1" value="${l.n}" style="flex:0 0 44px;width:44px;font-size:13px;padding:4px 3px;text-align:center"></div>
  <div class="pr3"><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">سعر القطعة<input class="lp" data-k="${k}" type="number" inputmode="decimal" placeholder="${lpOf(it, l)}" value="${esc2(l.p)}" style="font-size:13px;padding:4px 3px"></label><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">خصم %<input class="ldp" data-k="${k}" type="number" inputmode="decimal" min="0" max="100" placeholder="0" value="${dv(it, l).pct}" style="font-size:13px;padding:4px 3px"></label><label style="min-width:0;margin:0;font-size:12px;white-space:nowrap">خصم (ج)<input class="lda" data-k="${k}" type="number" inputmode="decimal" min="0" placeholder="0" value="${dv(it, l).amt}" style="font-size:13px;padding:4px 3px"></label></div>
  <div style="display:flex;align-items:center;font-size:13px;margin-top:6px"><span class="mut">الأصلي ${N2(lpOf(it, l))} ج</span><span class="grow"></span><span class="lt" data-k="${k}" style="text-align:end"></span></div></div>`;
  }
  function refresh2() {
    const c = calc2(), al = alloc(c), lt = ord.map(() => 0);
    al.forEach((e) => {
      const k = ord.indexOf(e.l);
      if (k >= 0) lt[k] += e.cents;
    });
    document.querySelectorAll(".lt").forEach((s) => {
      const k = +s.dataset.k, l = ord[k], it = itOf(l);
      if (!it) return;
      const t = lt[k] / 100, d2 = lpOf(it, l) * l.n - t;
      s.innerHTML = `<b>${N2(t)} ج</b>${d2 > 4e-3 ? `<div class="dis" style="font-size:11px">خصم ${N2(d2)} ج</div>` : d2 < -4e-3 ? `<div class="dis" style="font-size:11px">زيادة ${N2(-d2)} ج</div>` : ""}`;
    });
    const sp = pg.$("#sp");
    if (ordAuto || !c.free.length) {
      sp.value = c.T;
      ordT = String(c.T);
    }
    sp.disabled = !c.free.length && c.L.length > 0;
    const op = pg.$("#odp");
    if (op) {
      op.disabled = sp.disabled;
      if (document.activeElement !== op) op.value = c.orig > 0 && c.T < c.orig ? r2((c.orig - c.T) / c.orig * 100) : "";
    }
    const bad = c.free.length && c.T - c.fixedSum < 0, d = c.orig - c.T;
    if (ordPay === "split" && pg.$("#spc")) {
      const w = Math.max(0, +ordSW || 0), cs = r2(c.T - w), a = pg.$("#spc"), n = pg.$("#spn");
      if (document.activeElement !== a) a.value = ordSW === "" ? "" : cs;
      if (n) n.innerHTML = w > c.T + 4e-3 ? '<span style="color:var(--red)">مبلغ المحفظة أكبر من إجمالي الأوردر</span>' : "المجموع " + N2(c.T) + " ج • كاش " + N2(cs) + " + محفظة " + N2(w);
    }
    pg.$("#pcn").textContent = "• " + c.pieces + " قطعة";
    pg.$("#df").innerHTML = `<div>الأصلي: <b>${N2(c.orig)} ج</b></div><div>${d >= 0 ? "الخصم" : "زيادة"}: <b class="dis">${N2(Math.abs(d))} ج</b></div>`;
    pg.$("#dw").innerHTML = bad ? '<div style="color:var(--red);margin-top:4px;font-size:13px">السعر الكلي أقل من أسعار القطع المحددة</div>' : "";
  }
  function drawOrder2() {
    const y0 = pg.ytop("#oa"), sp0 = pg.$("#sp");
    if (sp0 && !ordAuto && !sp0.disabled) ordT = sp0.value;
    ord = ord.filter((l) => itOf(l));
    pg.sheet(`<div class="nm" style="font-size:16px">أوردر جديد</div>
  ${ord.map((l, k) => lineHtml2(l, k)).join("") || '<div class="empty" style="padding:20px">لسه مفيش قطع في الأوردر</div>'}
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn g grow" id="oa" style="font-size:13px;padding:8px">+ إضافة قطعة</button>${ord.length ? '<button class="btn r" id="oc" style="font-size:13px;padding:8px">تفريغ</button>' : ""}</div>
  <div style="display:flex;align-items:center;margin-top:12px"><label class="grow" style="margin:0">السعر الكلي للأوردر <b id="pcn" style="color:var(--tx);margin-inline-start:6px"></b></label>${!ordAuto ? '<button class="btn g" id="oau" style="font-size:11px;padding:3px 8px">حسب الأسعار</button>' : ""}</div>
  <div style="display:flex;align-items:flex-end;gap:8px;margin-top:4px"><input id="sp" type="number" inputmode="decimal" style="padding:6px 8px;font-size:15px;width:104px;flex:0 0 104px" value="${esc2(ordT)}"><label style="flex:0 0 64px;margin:0;font-size:12px;white-space:nowrap;display:flex;flex-direction:column;gap:4px">خصم %<input id="odp" type="number" inputmode="decimal" min="0" max="100" placeholder="0" style="padding:6px 4px;font-size:15px;width:100%;box-sizing:border-box;text-align:center;margin:0"></label><div id="df" style="font-size:12px;line-height:1.5;min-width:0;flex:1 1 0"></div></div>
  <div id="dw"></div>
  <label>طريقة الدفع</label><div class="chips" style="gap:8px;overflow:visible"><button class="chip ${ordPay === "cash" ? "on" : ""}" data-pay="cash" style="padding:12px 22px;font-size:16px">كاش</button><button class="chip ${ordPay === "wallet" ? "on" : ""}" data-pay="wallet" style="padding:12px 22px;font-size:16px">محفظة إلكترونية</button><button class="chip ${ordPay === "split" ? "on" : ""}" data-pay="split" style="padding:12px 22px;font-size:16px">مقسّم</button></div>
  ${ordPay === "split" ? `<div style="display:flex;gap:8px;margin-top:8px"><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">كاش (ج)<input id="spc" type="number" inputmode="decimal" min="0" placeholder="0" style="margin-top:4px"></label><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">محفظة (ج)<input id="spw" type="number" inputmode="decimal" min="0" placeholder="0" value="${esc2(ordSW)}" style="margin-top:4px"></label></div><div id="spn" class="sub" style="margin-top:4px;min-height:18px"></div>` : ""}
  <div style="display:flex;gap:8px;margin-top:4px"><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">اسم العميل<input id="cn" value="${esc2(ordCust.n)}" style="margin-top:4px"></label><label style="flex:1 1 0;min-width:0;margin:0;font-size:13px">رقم العميل<input id="cp" type="text" inputmode="numeric" maxlength="11" pattern="[0-9]*" value="${esc2(ordCust.p)}" style="margin-top:4px"></label></div>
  <button class="btn" id="ok" style="margin-top:14px;width:100%">تأكيد البيع</button>`, () => pg.close(), 1);
    pg.anch(y0, "#oa");
    document.querySelectorAll(".sz").forEach((s) => s.onchange = () => {
      const l = ord[+s.dataset.k], it = itOf(l), j = +s.value, cols = pg.colorsOf(it);
      l.i = j;
      const cc = cols.find((c) => pg.avail(it, j, c) > 0);
      if (cols.length && pg.avail(it, j, l.c) < 1 && cc) l.c = cc;
      l.n = Math.min(l.n, pg.avail(it, j, l.c)) || 1;
      drawOrder2();
    });
    document.querySelectorAll(".cs").forEach((s) => s.onchange = () => {
      const l = ord[+s.dataset.k], it = itOf(l);
      l.c = s.value;
      l.n = Math.min(l.n, pg.avail(it, l.i, l.c)) || 1;
      drawOrder2();
    });
    document.querySelectorAll(".qn").forEach((i) => {
      i.oninput = () => {
        const l = ord[+i.dataset.k];
        l.n = Math.max(1, Math.floor(+i.value) || 1);
        refresh2();
      };
      i.onchange = () => {
        const l = ord[+i.dataset.k], mx = pg.avail(itOf(l), l.i, l.c);
        if (l.n > mx) {
          pg.toast("المتاح " + mx + " بس");
          l.n = Math.max(1, mx);
        }
        i.value = l.n;
        refresh2();
      };
    });
    const fillD = (k) => {
      const l = ord[k], it = itOf(l), d = dv(it, l), a = document.querySelector('.ldp[data-k="' + k + '"]'), b = document.querySelector('.lda[data-k="' + k + '"]');
      if (a && document.activeElement !== a) a.value = d.pct;
      if (b && document.activeElement !== b) b.value = d.amt;
    };
    const setP = (k, v) => {
      const l = ord[k], lp = document.querySelector('.lp[data-k="' + k + '"]');
      l.p = v === "" ? "" : String(r2(v));
      if (lp && document.activeElement !== lp) lp.value = l.p;
      fillD(k);
      refresh2();
    };
    document.querySelectorAll(".lp").forEach((i) => i.oninput = () => {
      const k = +i.dataset.k;
      ord[k].p = i.value;
      fillD(k);
      refresh2();
    });
    document.querySelectorAll(".ldp").forEach((i) => i.oninput = () => {
      const k = +i.dataset.k, o = lpOf(itOf(ord[k]), ord[k]);
      if (i.value === "") return setP(k, "");
      const pc = Math.min(100, Math.max(0, +i.value || 0));
      setP(k, o * (1 - pc / 100));
    });
    document.querySelectorAll(".lda").forEach((i) => i.oninput = () => {
      const k = +i.dataset.k, o = lpOf(itOf(ord[k]), ord[k]);
      if (i.value === "") return setP(k, "");
      const am = Math.min(o, Math.max(0, +i.value || 0));
      setP(k, o - am);
    });
    document.querySelectorAll("[data-x]").forEach((b) => b.onclick = () => {
      ord.splice(+b.dataset.x, 1);
      drawOrder2();
    });
    document.querySelectorAll("[data-plus]").forEach((b) => b.onclick = () => {
      const l = ord[+b.dataset.plus];
      if (l) chooseVar2(l.id, null, drawOrder2, void 0, true);
    });
    pg.$("#oa").onclick = pickItem2;
    if (pg.$("#oc")) pg.$("#oc").onclick = () => {
      ord = [];
      ordAuto = true;
      ordT = "";
      drawOrder2();
    };
    if (pg.$("#oau")) pg.$("#oau").onclick = () => {
      ordAuto = true;
      drawOrder2();
    };
    pg.$("#sp").oninput = () => {
      ordAuto = false;
      ordT = pg.$("#sp").value;
      refresh2();
    };
    pg.$("#odp").oninput = () => {
      const v = pg.$("#odp").value;
      if (v === "") {
        ordAuto = true;
        ordT = "";
        return refresh2();
      }
      const pc = Math.min(100, Math.max(0, +v || 0)), T = r2(calc2().orig * (1 - pc / 100));
      ordAuto = false;
      ordT = String(T);
      pg.$("#sp").value = ordT;
      refresh2();
    };
    pg.$("#ok").onclick = confirmOrder2;
    document.querySelectorAll("[data-pay]").forEach((b) => b.onclick = () => {
      const was = ordPay;
      ordPay = b.dataset.pay;
      if (was === "split" || ordPay === "split") drawOrder2();
      else document.querySelectorAll("[data-pay]").forEach((x) => x.classList.toggle("on", x === b));
    });
    if (pg.$("#spw")) {
      pg.$("#spw").oninput = () => {
        ordSW = pg.$("#spw").value;
        refresh2();
      };
      pg.$("#spc").oninput = () => {
        const T = calc2().T, cv = Math.max(0, +pg.$("#spc").value || 0);
        ordSW = pg.$("#spc").value === "" ? "" : String(r2(Math.max(0, T - cv)));
        pg.$("#spw").value = ordSW;
        refresh2();
      };
    }
    pg.$("#cn").oninput = (e) => {
      ordCust.n = e.target.value;
    };
    pg.$("#cp").oninput = (e) => {
      const v = e.target.value.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").slice(0, 11);
      if (v !== e.target.value) e.target.value = v;
      ordCust.p = v;
    };
    refresh2();
  }
  async function confirmOrder2() {
    if (!pg.openDay()) {
      pg.autoClose();
      return pg.toast("اليوم مقفول، افتح يوم جديد");
    }
    if (!ord.length) return pg.toast("ضيف قطعة الأول");
    const c = calc2();
    if (c.free.length && c.T - c.fixedSum < 0) return pg.toast("السعر الكلي أقل من أسعار القطع المحددة");
    if (!(c.T >= 0)) return pg.toast("اكتب السعر");
    const need = /* @__PURE__ */ new Map();
    for (const l of ord) {
      const it = itOf(l);
      if (!it) return pg.toast("قطعة اتحذفت");
      const x = it.sizes[l.i];
      if (!x) return pg.toast("مقاس مش موجود");
      const k1 = l.id + "|" + l.i;
      need.set(k1, (need.get(k1) || 0) + l.n);
      if (x.cq && x.cq.some((e) => e.c === l.c)) {
        const k2 = k1 + "|" + l.c;
        need.set(k2, (need.get(k2) || 0) + l.n);
      }
    }
    for (const l of ord) {
      const it = itOf(l), x = it.sizes[l.i];
      if (need.get(l.id + "|" + l.i) > x.q) return pg.toast("العدد أكبر من المتاح: " + it.name + " " + x.s);
      if (x.cq && x.cq.some((e) => e.c === l.c) && need.get(l.id + "|" + l.i + "|" + l.c) > pg.cqGet(x, l.c)) return pg.toast("العدد أكبر من المتاح من " + l.c + ": " + it.name);
    }
    let W = 0;
    if (ordPay === "split") {
      W = r2(+ordSW || 0);
      if (!(W > 0 && W < c.T)) return pg.toast("اكتب مبلغ المحفظة (أقل من إجمالي الأوردر)");
    }
    pg.$("#ok").disabled = true;
    const al = alloc(c), oid = uid("o"), ts = Date.now(), snap = { ord, ordAuto, ordT, pay: ordPay, w: ordSW, cust: ordCust }, px = { pay: ordPay, ...ordCust.n.trim() ? { cname: ordCust.n.trim() } : {}, ...ordCust.p.trim() ? { cphone: ordCust.p.trim() } : {} }, rs = ord.map((l) => {
      const x = itOf(l).sizes[l.i];
      return { itemId: l.id, size: x.s, st: x.t, color: l.c, d: -l.n };
    });
    const totC = al.reduce((t, e) => t + e.cents, 0);
    let remC = Math.round(W * 100);
    const walA = al.map((e, n) => {
      if (!W) return 0;
      const v = n === al.length - 1 ? remC : Math.min(remC, Math.round(Math.round(W * 100) * e.cents / (totC || 1)));
      remC -= v;
      return v / 100;
    });
    ord = [];
    ordAuto = true;
    ordT = "";
    ordPay = "cash";
    ordSW = "";
    ordCust = { n: "", p: "" };
    pg.close();
    pg.toast("جاري حفظ الأوردر…");
    try {
      const writes = al.map((e, n) => {
        const x = e.it.sizes[e.l.i];
        return pg.db().collection("sales").doc(uid("s")).set({ itemId: e.it.id, name: e.it.name, color: e.l.c || e.it.color || "", code: e.it.code || "", size: x.s, st: x.t || "size", list: lpOf(e.it, e.l), price: e.cents / 100, ...cstO(e.it), oid, ts: ts + n, ...px, ...px.pay === "split" ? { wal: walA[n] } : {} });
      });
      await Promise.all([...writes, pg.restock(rs)]);
      pg.toast("اتباع " + al.length + " قطعة بإجمالي " + N2(c.T) + " ج");
    } catch (e) {
      ord = snap.ord;
      ordAuto = snap.ordAuto;
      ordT = snap.ordT;
      ordPay = snap.pay;
      ordSW = snap.w;
      ordCust = snap.cust;
      pg.toast("الأوردر ماتحفظش، افتحه وجرب تاني");
      pg.render();
    }
  }
  return {
    addLine: addLine2,
    sellForm2: sellForm22,
    chooseVar: chooseVar2,
    openOrder: openOrder2,
    pickItem: pickItem2,
    calc: calc2,
    lineHtml: lineHtml2,
    refresh: refresh2,
    drawOrder: drawOrder2,
    confirmOrder: confirmOrder2,
    getOrd: () => ord,
    setOrd: (v) => {
      ord = v;
    },
    getOrdT: () => ordT,
    setOrdT: (v) => {
      ordT = v;
    },
    getOrdAuto: () => ordAuto,
    setOrdAuto: (v) => {
      ordAuto = v;
    },
    getOrdPay: () => ordPay,
    setOrdPay: (v) => {
      ordPay = v;
    }
  };
}

// src/screens/gallery.ts
function createGallery(pg) {
  const $3 = pg.$;
  const colorsOf2 = pg.colorsOf;
  const searchBlob2 = pg.searchBlob;
  const RING_MS = 420, RING_BR = 30, RING_HYST = 14;
  let ringEl = null, ringActs = [], ringHot = -1, ringCX = 0, ringCY = 0, ringR = 0, ringAngs = [];
  let lpTimer = 0, lpFired = false, lpX = 0, lpY = 0, lpCard = null;
  function ringLayout(x, y, n) {
    const W = innerWidth, H = innerHeight, pad = 6, step = 2;
    let R = Math.min(84, Math.max(56, Math.min(W, H) / 2 - RING_BR - 14));
    for (let t = 0; t < 4; t++) {
      const ok = [];
      for (let d = -180; d < 180; d += step) {
        const a = d * Math.PI / 180, bx = x + Math.cos(a) * R, by = y + Math.sin(a) * R;
        ok.push(bx - RING_BR >= pad && bx + RING_BR <= W - pad && by - RING_BR >= pad && by + RING_BR <= H - pad);
      }
      const N3 = ok.length;
      let bs = -1, bl = 0;
      if (ok.every((v) => v)) {
        bs = 0;
        bl = N3;
      } else for (let i = 0; i < N3; i++) {
        if (!ok[i]) continue;
        let j = 0;
        while (j < N3 && ok[(i + j) % N3]) j++;
        if (j > bl) {
          bl = j;
          bs = i;
        }
      }
      if (bl >= n) {
        const angs2 = [];
        if (bl >= N3 - 1) {
          for (let k = 0; k < n; k++) angs2.push(-90 + k * (360 / n));
        } else {
          const a0 = bs * step - 180, span = (bl - 1) * step, inset = Math.min(10, span / 6);
          const from = a0 + inset, to = a0 + span - inset;
          for (let k = 0; k < n; k++) angs2.push(n === 1 ? from : from + (to - from) * k / (n - 1));
        }
        return { R, angs: angs2 };
      }
      R = Math.max(46, R - 12);
    }
    const angs = [];
    for (let k = 0; k < n; k++) angs.push(-90 + k * (360 / n));
    return { R, angs };
  }
  function ringBtn(k) {
    const a = ringAngs[k] * Math.PI / 180;
    return { x: ringCX + Math.cos(a) * ringR, y: ringCY + Math.sin(a) * ringR };
  }
  function ringPt(x, y) {
    let best = -1, bd = 1e9;
    for (let k = 0; k < ringActs.length; k++) {
      const b = ringBtn(k), d = Math.hypot(x - b.x, y - b.y);
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    if (bd > RING_BR + 24) return -1;
    if (ringHot >= 0 && best !== ringHot) {
      const c = ringBtn(ringHot);
      if (bd > Math.hypot(x - c.x, y - c.y) - RING_HYST) return ringHot;
    }
    return best;
  }
  function ringPaint() {
    if (!ringEl) return;
    ringEl.querySelectorAll(".pieb").forEach((b, k) => b.classList.toggle("hot", k === ringHot));
  }
  function ringBlock(e) {
    if (!ringEl) return;
    if (e.cancelable) e.preventDefault();
  }
  function ringMove(e) {
    if (!ringEl) return;
    ringBlock(e);
    const h = ringPt(e.clientX, e.clientY);
    if (h !== ringHot) {
      ringHot = h;
      ringPaint();
    }
  }
  function ringUp(e) {
    if (!ringEl) return;
    const h = ringPt(e.clientX, e.clientY), a = h >= 0 ? ringActs[h] : null;
    ringClose();
    if (a && a.run) setTimeout(a.run, 0);
  }
  function ringCancel() {
    if (ringEl) ringClose();
  }
  function ringClose() {
    if (!ringEl) return;
    const el = ringEl;
    ringEl = null;
    ringActs = [];
    ringAngs = [];
    ringHot = -1;
    window.removeEventListener("pointermove", ringMove, false);
    window.removeEventListener("pointerup", ringUp, false);
    window.removeEventListener("pointercancel", ringCancel, false);
    document.removeEventListener("touchmove", ringBlock, false);
    el.classList.add("off");
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 90);
    setTimeout(() => {
      lpFired = false;
    }, 200);
  }
  async function copyCode(it) {
    const c = it && it.code || "";
    if (!c) return pg.toast("القطعة دي ملهاش كود");
    let ok = false;
    try {
      await navigator.clipboard.writeText(c);
      ok = true;
    } catch (e) {
    }
    if (!ok) {
      try {
        const t = document.createElement("textarea");
        t.value = c;
        t.style.cssText = "position:fixed;top:-999px;opacity:0";
        document.body.appendChild(t);
        t.select();
        ok = document.execCommand("copy");
        t.remove();
      } catch (e) {
      }
    }
    pg.toast(ok ? "اتنسخ الكود: " + c : "مش قادر أنسخ الكود");
  }
  function ringOpen(x, y, id) {
    ringClose();
    const it = pg.items().find((i) => i.id === id);
    if (!it) return;
    ringActs = [
      { ic: "cart", lb: "بيع", run: () => {
        pg.show(id);
        pg.sellForm2(id);
      } },
      { ic: "pen", lb: "تعديل", run: () => {
        pg.show(id);
        pg.edit(id);
      } },
      { ic: "bar", lb: "باركود", run: () => {
        pg.show(id);
        pg.printLabelItem(it);
      } },
      { ic: "copy", lb: "كود", run: () => copyCode(it) }
    ];
    const W = innerWidth, H = innerHeight;
    ringCX = Math.min(Math.max(x, 34), W - 34);
    ringCY = Math.min(Math.max(y, 34), H - 34);
    const L = ringLayout(ringCX, ringCY, ringActs.length);
    ringR = L.R;
    ringAngs = L.angs;
    const el = document.createElement("div");
    el.id = "pie";
    el.className = "pie";
    el.innerHTML = `<div class="piesc"></div><div class="piering" style="left:${ringCX}px;top:${ringCY}px"><div class="piec">${pg.coverH(pg.photosOf(it))}</div>` + ringActs.map((a, k) => {
      const b = ringBtn(k);
      return `<button class="pieb" data-k="${k}" style="transform:translate(${Math.round(b.x - ringCX)}px,${Math.round(b.y - ringCY)}px)">${pg.ic(a.ic)}<span>${a.lb}</span></button>`;
    }).join("") + `</div>`;
    document.body.appendChild(el);
    ringEl = el;
    ringHot = -1;
    requestAnimationFrame(() => {
      if (ringEl === el) el.classList.add("on");
    });
    window.addEventListener("pointermove", ringMove, { passive: false });
    window.addEventListener("pointerup", ringUp, { passive: true });
    window.addEventListener("pointercancel", ringCancel, { passive: true });
    document.addEventListener("touchmove", ringBlock, { passive: false });
  }
  function lpInstall() {
    document.addEventListener("pointerdown", (e) => {
      if (ringEl) return;
      const c = e.target && e.target.closest ? e.target.closest("#grid .card[data-id]") : null;
      if (!c || e.button != null && e.button !== 0) return;
      lpCard = c;
      lpX = e.clientX;
      lpY = e.clientY;
      clearTimeout(lpTimer);
      lpTimer = setTimeout(() => {
        lpTimer = 0;
        const id = lpCard && lpCard.dataset ? lpCard.dataset.id : null;
        if (!id || !lpCard.isConnected) return;
        lpFired = true;
        ringOpen(lpX, lpY, id);
      }, RING_MS);
    }, { passive: true });
    const stop = () => {
      if (lpTimer) {
        clearTimeout(lpTimer);
        lpTimer = 0;
      }
    };
    document.addEventListener("pointermove", (e) => {
      if (!lpTimer) return;
      if (Math.abs(e.clientX - lpX) + Math.abs(e.clientY - lpY) > 12) stop();
    }, { passive: true });
    document.addEventListener("pointerup", stop, { passive: true });
    document.addEventListener("pointercancel", stop, { passive: true });
    document.addEventListener("contextmenu", (e) => {
      if (e.target && e.target.closest && e.target.closest("#grid .card")) e.preventDefault();
    }, { passive: false });
  }
  lpInstall();
  function invLive2() {
    const cats = (pg.facetDefs().find((f) => f.k === "cat") || { vals: [] }).vals;
    const sel = pg.FQV("cat");
    const ch = `<button class="chip ${!sel.size ? "on" : ""}" data-fk="cat" data-fv="">الكل (${pg.items().filter(pg.matchesF).reduce((a, i) => a + pg.tot(i), 0)})</button>` + cats.map((c) => `<button class="chip ${sel.has(c.v) ? "on" : ""}" data-fk="cat" data-fv="${pg.esc(c.v)}">${pg.esc(c.label)} (${c.n})</button>`).join("");
    pg.setH(pg.$("#chipsw"), ch, (el) => el.querySelectorAll(".chip").forEach((b) => b.onclick = () => {
      const k = b.dataset.fk;
      if (b.dataset.fv === "") pg.dropF(k);
      else pg.toggleF(k, b.dataset.fv);
      renderInv2();
    }));
    pg.setH(pg.$("#fbar"), pg.fBar(), pg.bindC);
    {
      const f = pg.fRows();
      pg.setH(pg.$("#gchips"), f[0], pg.bindF);
      pg.setH(pg.$("#lchips"), f[1], pg.bindF);
    }
    pg.setH(pg.$("#lowban"), pg.lowBanH(), pg.lowBanBind);
    pg.setH(pg.$("#ordb"), `${pg.ic("rcpt")}أوردر${pg.getOrd().length ? " (" + pg.getOrd().reduce((a, l) => a + l.n, 0) + ")" : ""}`);
    grid2();
  }
  function renderInv2() {
    if (pg.$("#grid") && pg.$("#sq") && pg.$("#chipsw") && pg.$("#gchips") && pg.$("#lchips") && pg.$("#fbar") && pg.$("#ordb")) {
      invLive2();
      return;
    }
    pg.$("#view").innerHTML = `<div style="display:flex;gap:8px;align-items:center"><input id="sq" placeholder="ابحث بالاسم أو الكود أو اللون أو المقاس…" value="${pg.esc(pg.q())}" style="flex:1 1 0;min-width:0"><button class="btn g" id="sqs" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div>
  <style>#lchips:empty{display:none}</style>
  <div class="chips" id="chipsw"></div>
  <div class="chips" id="gchips"></div><div class="chips" id="lchips"></div>
  <div id="fbar">${pg.fBar()}</div>
  <div style="display:flex;gap:8px;margin:0 0 10px"><button class="btn" id="add" style="padding:8px 16px;font-size:14px;border-radius:20px">+ قطعة جديدة</button></div>
  <div id="lowban">${pg.lowBanH()}</div>
  <div class="grid" id="grid"></div>
  <button class="fab sm" id="ordb" style="inset-inline-start:auto;inset-inline-end:18px">${pg.ic("rcpt")}أوردر${pg.getOrd().length ? " (" + pg.getOrd().reduce((a, l) => a + l.n, 0) + ")" : ""}</button>`;
    pg.$("#sq").oninput = (e) => {
      pg.setQ(e.target.value);
      grid2();
    };
    pg.$("#sqs").onclick = () => pg.scanSheet((code) => {
      const hit = pg.findByCode(code);
      if (hit) {
        pg.setQ(hit.it.code || hit.it.name);
        const s = pg.$("#sq");
        if (s) s.value = pg.q();
        grid2();
        pg.toast("لقيت: " + hit.it.name + (hit.si >= 0 ? " — " + pg.szT(hit.it.sizes[hit.si]) : ""));
      } else {
        pg.setQ(code);
        const s = pg.$("#sq");
        if (s) s.value = pg.q();
        grid2();
        pg.toast("مفيش قطعة بالكود ده");
      }
    }, "مسح للبحث");
    pg.$("#add").onclick = () => pg.edit(null);
    pg.$("#ordb").onclick = pg.openOrder;
    invLive2();
    pg.bindC();
    pg.bindF();
    pg.lowBanBind();
    grid2();
  }
  function grid2() {
    const g = pg.$("#grid");
    if (!g) return;
    const CHEX = {
      "أبيض": "#f2f2f2",
      "أسود": "#23232b",
      "رمادي": "#9aa0a6",
      "أزرق": "#2f5fa8",
      "أزرق فاتح": "#6fa8dc",
      "أحمر": "#c0392b",
      "بيج": "#d8c9a3",
      "كحلي": "#22314f",
      "موف": "#a4417a",
      "أصفر": "#e8c33a",
      "أخضر": "#2f7d6b",
      "وردي": "#d97ba0",
      "بني": "#8a5a3b",
      "برتقالي": "#e0752e",
      "سماوي": "#57b6d6",
      "زيتي": "#6b7d3a",
      "كريمي": "#efe4cf"
    };
    function dots(cs) {
      if (!cs || !cs.length) return "";
      const show2 = cs.slice(0, 4), more = cs.length - show2.length;
      return show2.map((c) => `<i class="dot" style="background:${CHEX[c] || "#6b6b80"}" title="${pg.esc(c)}"></i>`).join("") + (more > 0 ? `<i class="dot more" title="${pg.esc(cs.slice(4).join("، "))}">+${more}</i>` : "");
    }
    const t = pg.norm(pg.q());
    const l = pg.items().filter((i) => pg.matchesF(i) && (!pg.lowF() || pg.tot(i) <= pg.LOW()) && (!t || pg.norm(searchBlob2(i)).includes(t)));
    if (pg.lowF()) l.sort((a, b) => pg.tot(a) - pg.tot(b));
    const tmp = document.createElement("div");
    tmp.innerHTML = l.length ? l.map((i) => {
      const t2 = pg.tot(i);
      const cs = colorsOf2(i);
      return `<div class="card" data-id="${i.id}" style="display:flex;flex-direction:column">
   ${pg.coverH(pg.photosOf(i))}
   <span class="tag ${t2 === 0 ? "z" : t2 <= 2 ? "l" : ""}">${t2 === 0 ? "خلصت" : t2 + " متاح"}</span>
   <div class="b"><div class="nm">${pg.esc(i.name)}</div>
     <div class="mrow">${i.code ? `<span class="cd-code">${pg.esc(i.code)}</span>` : ""}<span class="pr">${N(i.price)} ج</span><span class="dots">${dots(cs)}</span></div>
     ${i.loc ? `<div class="cd-loc">القسم ${pg.esc(i.loc)}</div>` : ""}</div></div>`;
    }).join("") : `<div class="empty" style="grid-column:1/-1">${pg.ready() ? pg.items().length ? "مفيش نتائج" : 'لسه مفيش قطع. دوس "قطعة جديدة".' : "جاري التحميل…"}</div>`;
    pg.morphGrid(g, tmp, "id", (c) => {
      c.onclick = () => {
        if (lpFired) {
          lpFired = false;
          return;
        }
        pg.show(c.dataset.id);
      };
    });
  }
  return { invLive: invLive2, renderInv: renderInv2, grid: grid2 };
}

// src/screens/returns.ts
function createReturns(pg) {
  const sheet2 = pg.sheet;
  const close3 = pg.close;
  const $3 = pg.$;
  function colSel2(s) {
    const it = pg.items().find((x) => x.id === s.itemId);
    let cols = colorsOf(it);
    const own = colorsOf(s);
    if (own.length === 1 && !cols.includes(own[0])) cols.push(own[0]);
    if (!cols.length) cols = own;
    if (cols.length < 2 && cols[0] === s.color) return "";
    return `<label>لون القطعة اللي اترجعت</label><select id="rc">${cols.includes(s.color) ? "" : '<option value="">اختار اللون</option>'}${cols.map((c) => `<option ${c === s.color ? "selected" : ""}>${esc2(c)}</option>`).join("")}</select>`;
  }
  async function restock2(adjs) {
    const ps = [], by = /* @__PURE__ */ new Map();
    adjs.forEach((a) => {
      if (!by.has(a.itemId)) by.set(a.itemId, []);
      by.get(a.itemId).push(a);
    });
    for (const [iid, list] of by) {
      const it = pg.items().find((x) => x.id === iid);
      if (!it) continue;
      const sz = it.sizes.map(cpS2);
      list.forEach((a) => {
        const j = sz.findIndex((x) => x.s === a.size);
        if (j >= 0) {
          sz[j].q = Math.max(0, sz[j].q + a.d);
          if (sz[j].cq && sz[j].cq.some((e) => e.c === a.color)) cqAdd(sz[j], a.color, a.d);
        } else if (a.d > 0) sz.push({ s: a.size, t: a.st || "size", q: a.d });
      });
      ps.push(pg.db().collection("items").doc(iid).update({ sizes: sz }));
    }
    await Promise.all(ps);
  }
  function retOrder2(key) {
    const units = pg.sales().filter((x) => pg.okey(x) === key && !x.ret).sort((a, b) => a.ts - b.ts);
    if (!units.length) return pg.toast("مفيش قطع للمرتجع");
    const lines = lineGroups(units);
    lines.forEach((o) => {
      o.n = 0;
      o.auto = true;
      o.ref = 0;
    });
    if (lines.length === 1) lines[0].n = 1;
    pg.sheet(`<div class="nm" style="font-size:17px">مرتجع أوردر ${pg.NUMS().get(key) || ""}</div>${lines.map((o, i) => `<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc2(o.units[0].name)}</div><div class="sub">${lineLabel(o.units[0])} • متاح للمرتجع ${o.units.length}</div>
   <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">العدد</span><input class="rn" data-i="${i}" type="number" inputmode="numeric" min="0" value="${o.n}" style="width:60px;padding:6px;text-align:center"><span class="mut">المبلغ</span><input class="rr" data-i="${i}" type="number" inputmode="decimal" readonly tabindex="-1" style="width:100px;padding:6px"></div></div>`).join("")}
  <div id="rtt" style="margin-top:10px;font-weight:700"></div>
  <button class="btn" id="rok" style="margin-top:12px;width:100%">تأكيد المرتجع</button>`);
    const upd2 = () => {
      let T = 0;
      lines.forEach((o, i) => {
        if (o.auto) o.ref = o.units.slice(0, o.n).reduce((a, x) => a + x.price, 0);
        const r = document.querySelector('.rr[data-i="' + i + '"]');
        if (r && document.activeElement !== r) r.value = o.n ? Math.round(o.ref * 100) / 100 : "";
        T += o.n ? +o.ref || 0 : 0;
      });
      $3("#rtt").textContent = "إجمالي المرتجع: " + N(T) + " ج";
    };
    document.querySelectorAll(".rn").forEach((i) => {
      i.oninput = () => {
        const o = lines[+i.dataset.i];
        o.n = Math.max(0, Math.min(o.units.length, Math.floor(+i.value) || 0));
        upd2();
      };
      i.onchange = () => {
        i.value = lines[+i.dataset.i].n;
        upd2();
      };
    });
    document.querySelectorAll(".rr").forEach((i) => i.oninput = () => {
      const o = lines[+i.dataset.i];
      o.auto = false;
      o.ref = +i.value || 0;
      upd2();
    });
    upd2();
    $3("#rok").onclick = async () => {
      const sel = lines.filter((o) => o.n > 0);
      if (!sel.length) return pg.toast("اختار عدد القطع");
      $3("#rok").disabled = true;
      try {
        const ts = Date.now(), ws = [], adj = [];
        let T = 0;
        sel.forEach((o) => {
          const us = o.units.slice(0, o.n), rf = splitC(o.ref, us.length);
          T += o.ref;
          us.forEach((x, k) => ws.push(pg.db().collection("sales").doc(x.id).update({ ret: ts, refund: rf[k] })));
          adj.push({ itemId: o.units[0].itemId, size: o.units[0].size, st: o.units[0].st, color: o.units[0].color, d: o.n });
        });
        await Promise.all(ws);
        await restock2(adj);
        pg.setEditSales(false);
        pg.close();
        pg.toast("اتسجل المرتجع وخُصم " + N(T) + " ج");
      } catch (e) {
        pg.toast("فشل، جرب تاني");
        $3("#rok").disabled = false;
      }
    };
  }
  let EX = null;
  const exPrice = (o, it) => o.np !== "" && +o.np >= 0 ? +o.np : lpOf(it, { i: o.ni });
  const exOk = (o) => o.mode === "same" || o.picked;
  function exDef(o) {
    const it = pg.items().find((x) => x.id === o.nid);
    if (!it) {
      o.ni = -1;
      return;
    }
    if (o.ni < 0 || !it.sizes[o.ni] || it.sizes[o.ni].q < 1) o.ni = it.sizes.findIndex((x) => x.q > 0);
    if (o.ni < 0) {
      o.nc = "";
      return;
    }
    const cols = colorsOf(it);
    if (!cols.length) o.nc = "";
    else if (!(cols.includes(o.nc) && avail(it, o.ni, o.nc) > 0)) o.nc = cols.find((c) => avail(it, o.ni, c) > 0) || cols[0];
  }
  function exOrder2(key) {
    if (!pg.openDay()) {
      pg.autoClose();
      return pg.noDay();
    }
    const units = pg.sales().filter((x) => pg.okey(x) === key && !x.ret).sort((a, b) => a.ts - b.ts);
    if (!units.length) return pg.toast("مفيش قطع للاستبدال");
    const lines = lineGroups(units);
    lines.forEach((o) => {
      o.n = 0;
      o.nid = o.units[0].itemId;
      o.ni = -1;
      o.nc = "";
      o.np = "";
      o.mode = "same";
      o.picked = false;
    });
    if (lines.length === 1 && lines[0].units.length === 1) lines[0].n = 1;
    EX = { key, lines };
    drawEx();
  }
  function exCalc() {
    let back = 0, add = 0;
    EX.lines.forEach((o) => {
      if (!o.n) return;
      back += o.units.slice(0, o.n).reduce((a, x) => a + x.price, 0);
      const it = pg.items().find((x) => x.id === o.nid);
      if (it && o.ni >= 0 && exOk(o)) add += exPrice(o, it) * o.n;
    });
    return { back, add, d: add - back };
  }
  function exSumUi() {
    const c = exCalc(), el = $3("#exs");
    if (!el) return;
    el.innerHTML = `<div class="sum" style="margin-top:12px"><div class="sc ro">مرتجع<b>${N(c.back)} ج</b></div><div class="sc bl">الجديد<b>${N(c.add)} ج</b></div></div><div style="margin-top:10px;font-weight:800;font-size:16px;color:${c.d > 0 ? "var(--amb)" : c.d < 0 ? "var(--ok)" : "var(--tx)"}">${c.d > 0 ? "العميل يدفع " + N(c.d) + " ج" : c.d < 0 ? "ترجّع للعميل " + N(-c.d) + " ج" : "مفيش فرق في السعر"}</div>`;
  }
  function exLine(o, i) {
    const u = o.units[0], it = pg.items().find((x) => x.id === o.nid), cols = it ? colorsOf(it) : [];
    let h = `<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc2(u.name)}</div><div class="sub">${lineLabel(u)} • متاح ${o.units.length} • ${N(u.price)} ج</div>
  <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">العدد</span><input class="xn" data-i="${i}" type="number" inputmode="numeric" min="0" value="${o.n}" style="width:60px;padding:6px;text-align:center"><button class="btn g" data-xall="${i}" style="font-size:12px;padding:5px 10px">الكل</button></div>`;
    if (o.n > 0) {
      h += `<div class="chips" style="gap:8px;overflow:visible;margin-top:8px"><button class="chip ${o.mode === "same" ? "on" : ""}" data-xm="${i}|same">نفس القطعة</button><button class="chip ${o.mode === "other" ? "on" : ""}" data-xm="${i}|other">قطعة تانية من المحل</button></div>`;
      if (o.mode === "other") h += `<button class="btn g" data-xp="${i}" style="width:100%;margin-top:8px;font-size:13px">${o.picked && it ? esc2(it.name) : "اختار قطعة من المحل"}</button>`;
      if (exOk(o) && it) {
        if (o.ni < 0) h += '<div class="sub" style="color:var(--red);margin-top:8px">القطعة دي خلصت</div>';
        else h += `<div class="row" style="gap:6px;padding:8px 0 4px;border:0"><select class="xs" data-i="${i}" style="flex:1 1 0;min-width:0;font-size:13px;padding:6px 4px">${it.sizes.map((x, j) => x.q > 0 ? `<option value="${j}" ${j === o.ni ? "selected" : ""}>${esc2(szT(x))} (${x.q})</option>` : "").join("")}</select>${cols.length > 1 ? `<select class="xc" data-i="${i}" style="flex:1 1 0;min-width:0;font-size:13px;padding:6px 4px">${cols.map((c) => `<option value="${esc2(c)}" ${c === o.nc ? "selected" : ""} ${avail(it, o.ni, c) < 1 ? "disabled" : ""}>${esc2(c)}</option>`).join("")}</select>` : ""}</div>
      <label style="margin:0;font-size:12px">سعر القطعة الجديدة (الأصلي ${N(lpOf(it, { i: o.ni }))} ج)<input class="xpr" data-i="${i}" type="number" inputmode="decimal" placeholder="${lpOf(it, { i: o.ni })}" value="${esc2(o.np)}" style="margin-top:4px"></label>`;
      }
    }
    return h + "</div>";
  }
  function drawEx() {
    const s0 = $3(".sh") ? $3(".sh").scrollTop : 0;
    EX.lines.forEach((o) => {
      if (o.n > 0 && exOk(o)) exDef(o);
    });
    pg.sheet(`<div class="nm" style="font-size:17px">استبدال أوردر ${pg.NUMS().get(EX.key) || ""}</div><div class="sub">اختار القطع اللي هتتبدل، وبعدين القطعة الجديدة لكل واحدة</div>
  ${EX.lines.map((o, i) => exLine(o, i)).join("")}<div id="exs"></div>
  <button class="btn" id="exok" style="margin-top:12px;width:100%">تأكيد الاستبدال</button>`, pg.close, 1);
    const L = (i) => EX.lines[+i];
    document.querySelectorAll(".xn").forEach((e) => {
      e.onchange = () => {
        const o = L(e.dataset.i);
        o.n = Math.max(0, Math.min(o.units.length, Math.floor(+e.value) || 0));
        drawEx();
      };
    });
    document.querySelectorAll("[data-xall]").forEach((b) => b.onclick = () => {
      const o = L(b.dataset.xall);
      o.n = o.units.length;
      drawEx();
    });
    document.querySelectorAll("[data-xm]").forEach((b) => b.onclick = () => {
      const [i, m] = b.dataset.xm.split("|"), o = L(i);
      if (o.mode === m) return;
      o.mode = m;
      o.picked = false;
      o.nid = o.units[0].itemId;
      o.ni = -1;
      o.nc = "";
      o.np = "";
      drawEx();
    });
    document.querySelectorAll("[data-xp]").forEach((b) => b.onclick = () => exPick(+b.dataset.xp));
    document.querySelectorAll(".xs").forEach((e) => e.onchange = () => {
      const o = L(e.dataset.i);
      o.ni = +e.value;
      o.nc = "";
      o.np = "";
      drawEx();
    });
    document.querySelectorAll(".xc").forEach((e) => e.onchange = () => {
      const o = L(e.dataset.i);
      o.nc = e.value;
      drawEx();
    });
    document.querySelectorAll(".xpr").forEach((e) => e.oninput = () => {
      L(e.dataset.i).np = e.value;
      exSumUi();
    });
    $3("#exok").onclick = exConfirm;
    exSumUi();
    const sh = $3(".sh");
    if (sh) sh.scrollTop = s0;
  }
  function exPick(i) {
    const o = EX.lines[i];
    pg.sheet(`<div class="nm" style="font-size:16px">اختار القطعة الجديدة</div><div style="display:flex;gap:8px;margin-top:8px"><input id="pq" placeholder="ابحث بالاسم أو الكود أو اللون…" style="flex:1 1 0;min-width:0"><button class="btn g" id="psc2" aria-label="مسح باركود" style="padding:10px 12px">📷</button></div><div id="pl"></div>`, () => drawEx(), 1);
    $3("#psc2").onclick = () => pg.scanSheet((code) => {
      const it = pg.items().find((x) => pg.normCode(x.code).toLowerCase() === pg.normCode(code).toLowerCase());
      if (!it) return pg.toast("مفيش قطعة بالكود ده");
      if (!tot(it)) return pg.toast("القطعة دي خلصت");
      o.nid = it.id;
      o.ni = -1;
      o.nc = "";
      o.np = "";
      o.picked = true;
      o.mode = "other";
      drawEx();
    }, "مسح قطعة الاستبدال");
    const fill = () => {
      const t = norm($3("#pq").value), l = pg.items().filter((x) => !t || norm([x.name, x.color, x.code, x.cat].join(" ")).includes(t));
      $3("#pl").innerHTML = l.map((x) => `<div class="row" data-pk="${x.id}" style="cursor:pointer;opacity:${tot(x) ? 1 : 0.4}">${photosOf(x)[0] ? `<img src="${esc2(photosOf(x)[0])}" style="width:44px;height:44px;object-fit:cover;border-radius:8px" alt="">` : ""}<div class="grow"><div class="nm" style="font-size:14px">${esc2(x.name)}</div><div class="sub">${esc2([x.color, x.code && "كود " + x.code].filter(Boolean).join(" • "))}</div></div><div class="pr">${N(x.price)}</div><span class="mut">${tot(x)}</span></div>`).join("") || '<div class="empty">مفيش نتائج</div>';
      document.querySelectorAll("#pl [data-pk]").forEach((r) => r.onclick = () => {
        const it = pg.items().find((x) => x.id === r.dataset.pk);
        if (!it || !tot(it)) return pg.toast("القطعة دي خلصت");
        o.nid = it.id;
        o.ni = -1;
        o.nc = "";
        o.np = "";
        o.picked = true;
        o.mode = "other";
        drawEx();
      });
    };
    $3("#pq").oninput = fill;
    fill();
  }
  async function exConfirm() {
    if (!pg.openDay()) {
      pg.autoClose();
      return pg.toast("اليوم مقفول، افتح يوم جديد");
    }
    const sel = EX.lines.filter((o) => o.n > 0);
    if (!sel.length) return pg.toast("اختار القطع اللي هتتبدل");
    const need = /* @__PURE__ */ new Map();
    for (const o of sel) {
      if (!exOk(o)) return pg.toast("اختار القطعة الجديدة");
      const it = pg.items().find((x2) => x2.id === o.nid);
      if (!it || o.ni < 0) return pg.toast("القطعة الجديدة خلصت");
      const x = it.sizes[o.ni], u = o.units[0];
      if (it.id === u.itemId && x.s === u.size && (o.nc || "") === (u.color || "")) return pg.toast("اختار مقاس أو لون مختلف عن القطعة القديمة");
      if (!(exPrice(o, it) >= 0)) return pg.toast("اكتب السعر");
      const k = it.id + "|" + o.ni + "|" + o.nc;
      need.set(k, (need.get(k) || 0) + o.n);
    }
    for (const [k, n] of need) {
      const [id, i, c2] = k.split("|"), it = pg.items().find((x) => x.id === id);
      if (n > avail(it, +i, c2)) return pg.toast("العدد أكبر من المتاح: " + it.name);
    }
    const c = exCalc();
    $3("#exok").disabled = true;
    try {
      const ts = Date.now(), u0 = sel[0].units[0], oid = u0.oid || uid("o"), px = { pay: u0.pay || "cash", ...u0.cname ? { cname: u0.cname } : {}, ...u0.cphone ? { cphone: u0.cphone } : {} }, olds = [], news = [], adj = [];
      let k = 0;
      sel.forEach((o) => {
        const it = pg.items().find((x2) => x2.id === o.nid), x = it.sizes[o.ni], p = exPrice(o, it), u = o.units[0];
        o.units.slice(0, o.n).forEach((y) => olds.push(y));
        adj.push({ itemId: u.itemId, size: u.size, st: u.st, color: u.color, d: o.n }, { itemId: it.id, size: x.s, st: x.t, color: o.nc, d: -o.n });
        for (let j = 0; j < o.n; j++) news.push({ id: uid("s"), data: { itemId: it.id, name: it.name, color: o.nc || it.color || "", code: it.code || "", size: x.s, st: x.t || "size", list: lpOf(it, { i: o.ni }), price: p, ...cstO(it), oid, ts: ts + ++k, exch: 1, ...px } });
      });
      if (px.pay === "split") {
        const sp = olds.reduce((t, y) => t + (+y.price || 0), 0), sw = olds.reduce((t, y) => t + (+y.wal || 0), 0), rt = sp > 0 ? sw / sp : 0;
        news.forEach((n) => {
          n.data.wal = Math.round(n.data.price * rt * 100) / 100;
        });
      }
      await Promise.all([...olds.map((y) => pg.db().collection("sales").doc(y.id).update({ ret: ts, refund: y.price, exch: 1 })), ...news.map((n) => pg.db().collection("sales").doc(n.id).set(n.data))]);
      await restock2(adj);
      pg.setEditSales(false);
      pg.close();
      pg.toast(c.d > 0 ? "اتسجل الاستبدال • العميل يدفع " + N(c.d) + " ج" : c.d < 0 ? "اتسجل الاستبدال • ترجّع للعميل " + N(-c.d) + " ج" : "اتسجل الاستبدال بدون فرق سعر", async () => {
        await restock2(adj.map((a) => ({ ...a, d: -a.d })));
        await Promise.all([...news.map((n) => pg.db().collection("sales").doc(n.id).delete()), ...olds.map((y) => pg.db().collection("sales").doc(y.id).update({ ret: 0, refund: 0, exch: 0 }))]);
      });
    } catch (e) {
      pg.toast("فشل، جرب تاني");
      const b = $3("#exok");
      if (b) b.disabled = false;
    }
  }
  function retEdit2(key) {
    const units = pg.sales().filter((x) => pg.okey(x) === key && x.ret).sort((a, b) => a.ts - b.ts);
    if (!units.length) return pg.close();
    const lines = lineGroups(units);
    pg.sheet(`<div class="nm" style="font-size:17px">تعديل مرتجع أوردر ${pg.NUMS().get(key) || ""}</div>
  ${lines.map((o, i) => `<div style="border:1px solid var(--bd);border-radius:12px;padding:8px;margin-top:8px;background:var(--card)"><div class="nm" style="font-size:14px">${esc2(o.units[0].name)} <span class="pr">×${o.units.length}</span></div><div class="sub">${lineLabel(o.units[0])} • ${pg.dy(o.units[0].ret)}</div>
   <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13px"><span class="mut">المبلغ الكلي</span><input class="rr" data-i="${i}" type="number" inputmode="decimal" readonly tabindex="-1" value="${Math.round(o.units.reduce((a, x) => a + (+x.refund || 0), 0) * 100) / 100}" style="width:100px;padding:6px"><span class="grow"></span><button class="btn r" data-cu="${i}" style="font-size:12px;padding:6px 10px">إلغاء المرتجع</button></div></div>`).join("")}
  <button class="btn" id="rs" style="display:none">حفظ المبالغ</button>`);
    $3("#rs").onclick = async () => {
      try {
        const ws = [];
        lines.forEach((o, i) => {
          const v = document.querySelector('.rr[data-i="' + i + '"]').value;
          if (v === "" || !(+v >= 0)) throw new Error("x");
          const rf = splitC(+v, o.units.length);
          o.units.forEach((x, k) => ws.push(pg.db().collection("sales").doc(x.id).update({ refund: rf[k] })));
        });
        await Promise.all(ws);
        pg.setEditSales(false);
        pg.close();
        pg.toast("اتعدلت المبالغ");
      } catch (e) {
        pg.toast("اكتب المبالغ صح");
      }
    };
    document.querySelectorAll("[data-cu]").forEach((b) => b.onclick = () => {
      const o = lines[+b.dataset.cu];
      pg.ask("تلغي مرتجع الصنف ده؟ القطع هتتخصم من المخزن تاني.", "أيوه، إلغاء المرتجع", async () => {
        await restock2([{ itemId: o.units[0].itemId, size: o.units[0].size, st: o.units[0].st, color: o.units[0].color, d: -o.units.length }]);
        await Promise.all(o.units.map((x) => pg.db().collection("sales").doc(x.id).update({ ret: 0, refund: 0 })));
        pg.setEditSales(false);
        pg.toast("اتلغى المرتجع");
      });
    });
  }
  function cancelOrder2(key) {
    if (pg.ROLE() !== "admin") return pg.toast('إلغاء الأوردر للمسؤول بس — استخدم "مرتجع"');
    const mem = pg.sales().filter((x) => pg.okey(x) === key);
    if (!mem.length) return;
    pg.ask("تلغي الأوردر كله وترجع القطع للمخزن؟ (القطع اللي اترجعت منه هتتمسح من السجل كمان)", "أيوه، إلغاء الأوردر", async () => {
      const snap = mem.map((x) => {
        const { id, ...r } = x;
        return [id, r];
      }), adj = mem.filter((x) => !x.ret).map((x) => ({ itemId: x.itemId, size: x.size, st: x.st, color: x.color, d: 1 }));
      await restock2(adj);
      await Promise.all(snap.map(([id]) => pg.db().collection("sales").doc(id).delete()));
      pg.setEditSales(false);
      pg.toast("اتلغى الأوردر", async () => {
        await restock2(adj.map((a) => ({ ...a, d: -1 })));
        await Promise.all(snap.map(([id, r]) => pg.db().collection("sales").doc(id).set(r)));
      });
    });
  }
  return { retOrder: retOrder2, retEdit: retEdit2, exOrder: exOrder2, cancelOrder: cancelOrder2, restock: restock2, colSel: colSel2 };
}

// <stdin>
var SHEETS = createSheets({
  $: (s) => $2(s),
  esc: (s) => esc2(s),
  N: (n) => N2(n),
  ic: (n) => ic3(n),
  hap: (n) => hap2(n),
  toast: (m, u) => toast(m, u),
  uid: (p) => uid(p),
  norm: (s) => norm(s),
  db: () => db,
  items: () => items,
  stk: () => stk,
  cfg: () => cfg,
  setCfg: (v) => {
    cfg = v;
  },
  ROLE: () => ROLE,
  PROFIT_ON: () => PROFIT_ON,
  LOCS: () => LOCS,
  GRPS: () => GRPS,
  allLocs: () => allLocs(),
  allGrps: () => allGrps(),
  grpName: (k) => grpName(k),
  colorsOf: (it) => colorsOf(it),
  cqGet: (x, c) => cqGet(x, c),
  cqPrGet: (x, c) => cqPrGet(x, c),
  szH: (x) => szH2(x),
  szPr: (it, x) => szPr(it, x),
  szList: () => szList(),
  saveSz: (x, sc) => saveSz(x, sc),
  openSizes: (b) => openSizes(b),
  rowData: (r) => rowData(r),
  anch: (y0, id) => anch(y0, id),
  ytop: (id) => ytop(id),
  lockS: (on) => lockS(on),
  navPush: (b, k) => navPush(b, k),
  navDrop: () => navDrop(),
  stepBack: () => stepBack(),
  consumeGuard: () => consumeGuard(),
  delDoc: (c, id) => delDoc(c, id),
  toStock: (it) => toStock(it),
  sellForm2: (id, i) => sellForm2(id, i),
  ensureCodes: (it) => ensureCodes(it),
  bcBlock: (it) => bcBlock(it),
  bcBind: (it) => bcBind(it),
  gal: (it) => gal2(it),
  scanSheet: (cb, t) => scanSheet(cb, t),
  stkShow: (id) => stkShow(id),
  addRow: () => addRow(),
  renLRow: () => renLRow(),
  renRow: () => renRow()
});
var sheet = SHEETS.sheet;
var close2 = SHEETS.close;
var closeNow = SHEETS.closeNow;
var show = SHEETS.show;
var edit = SHEETS.edit;
var drawEd2 = SHEETS.drawEd;
var photoNew = SHEETS.photoNew;
var ask = SHEETS.ask;
var initGal = SHEETS.initGal;
var getEd = SHEETS.getEd;
var setEd = SHEETS.setEd;
var SIZES = createSizesSheet({
  $: (s) => $2(s),
  esc: (s) => esc2(s),
  norm: (s) => norm(s),
  toast: (m, u) => toast(m, u),
  db: () => db,
  cfg: () => cfg,
  setCfg: (v) => {
    cfg = v;
  },
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2()
});
var szList = SIZES.szList;
var saveSzList = SIZES.saveSzList;
var openSizes = SIZES.openSizes;
var RENDER = createRender({
  $: (s) => $2(s),
  ready: () => ready,
  RELV: () => RELV,
  tab: () => tab,
  db: () => db,
  tabAnim: () => tabAnim,
  setTabAnim: (v) => {
    tabAnim = v;
  },
  movePill: () => movePill(),
  grid: () => grid(),
  salesList: () => salesList(),
  renderInv: () => renderInv(),
  renderSales: () => renderSales(),
  renderStock: () => renderStock()
});
var rnc = RENDER.rnc;
var morphGrid = RENDER.morphGrid;
var setH = RENDER.setH;
var render2 = RENDER.render;
var ytop = RENDER.ytop;
var anch = RENDER.anch;
var lockS = RENDER.lockS;
var FILTERS = createFilters({
  $: (s) => $2(s),
  items: () => items,
  LOW: () => LOW,
  tot: (it) => tot(it),
  szT: (x) => szT(x),
  colorsOf: (it) => colorsOf(it),
  grpName: (k) => grpName(k),
  N: (n) => N2(n),
  esc: (s) => esc2(s),
  setH: (el, h, after) => setH(el, h, after),
  renderInv: () => renderInv(),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  lowF: () => lowF,
  setLowF: (v) => {
    lowF = v;
  },
  lOpen: () => lOpen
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
var CSV = createCsv({
  $: (s) => $2(s),
  items: () => items,
  sales: () => sales,
  expenses: () => expenses,
  NUMS: () => NUMS,
  okey: (s) => okey(s),
  grpName: (k) => grpName(k),
  colorsOf: (it) => colorsOf(it),
  szT: (x) => szT(x),
  costOf: (s) => costOf(s),
  lowRows: () => lowRows(),
  downloadCSV: (n, r) => downloadCSV2(n, r),
  sheet: (h, b, lg) => sheet(h, b, lg),
  toolsSheet: () => toolsSheet2()
});
var csvItems = CSV.csvItems;
var csvSales = CSV.csvSales;
var csvExpenses = CSV.csvExpenses;
var openCsv = CSV.openCsv;
var SHORT = createShortages({
  $: (s) => $2(s),
  items: () => items,
  cqGet: (x, c) => cqGet(x, c),
  szT: (x) => szT(x),
  norm: (s) => norm(s),
  photosOf: (x) => photosOf(x),
  esc: (s) => esc2(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  copyTxt: (t) => copyTxt(t),
  downloadCSV: (n, r) => downloadCSV2(n, r)
});
var lowRows = SHORT.lowRows;
var lowBanH = SHORT.lowBanH;
var lowBanBind = SHORT.lowBanBind;
var openReorder = SHORT.openReorder;
var USERS = createUsers({
  $: (s) => $2(s),
  toast: (m, u) => toast(m, u),
  esc: (s) => esc2(s),
  copyTxt: (t) => copyTxt(t),
  sheet: (h, b, lg) => sheet(h, b, lg),
  openAdvanced: () => openAdvanced2()
});
var openUsers = USERS.openUsers;
var ROLELBL = USERS.ROLELBL;
var ADV = createAdvanced({
  $: (s) => $2(s),
  ROLE: () => ROLE,
  sheet: (h, b, lg) => sheet(h, b, lg),
  toolsSheet: () => toolsSheet2(),
  openUsers: () => openUsers(),
  openRules: () => openRules(),
  seedCreate: () => seedCreate(),
  seedClear: () => seedClear()
});
var openAdvanced2 = ADV.openAdvanced;
var RULES = createRules({ $: (s) => $2(s), sheet: (h, b, lg) => sheet(h, b, lg), copyTxt: (t) => copyTxt(t) });
var openRules = RULES.openRules;
var RULES_TXT = RULES.RULES_TXT;
var ORDER = createOrder({
  $: (s) => $2(s),
  items: () => items,
  db: () => db,
  toast: (m, u) => toast(m, u),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  show: (id) => show(id),
  render: () => render2(),
  ytop: (id) => ytop(id),
  anch: (y0, id) => anch(y0, id),
  colorsOf: (it) => colorsOf(it),
  szT: (x) => szT(x),
  avail: (it, i, c) => avail(it, i, c),
  cqGet: (x, c) => cqGet(x, c),
  restock: (rows) => restock(rows),
  photosOf: (x) => photosOf(x),
  openDay: () => openDay(),
  autoClose: () => autoClose(),
  noDay: () => noDay(),
  scanForOrder: () => scanForOrder()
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
var GALLERY = createGallery({
  $: (s) => $2(s),
  items: () => items,
  ready: () => ready,
  LOW: () => LOW,
  q: () => q,
  setQ: (v) => {
    q = v;
  },
  lowF: () => lowF,
  lOpen: () => lOpen,
  getOrd: () => getOrd(),
  tot: (it) => tot(it),
  norm: (s) => norm(s),
  esc: (s) => esc2(s),
  szT: (x) => szT(x),
  colorsOf: (it) => colorsOf(it),
  coverH: (ph) => coverH(ph),
  photosOf: (x) => photosOf(x),
  ic: (n) => ic3(n),
  toast: (m, u) => toast(m, u),
  setH: (el, h, after) => setH(el, h, after),
  morphGrid: (g, t, k, b) => morphGrid(g, t, k, b),
  facetDefs: () => facetDefs(),
  FQV: (k) => FQV(k),
  matchesF: (it) => matchesF(it),
  searchBlob: (it) => searchBlob(it),
  dropF: (k) => dropF(k),
  toggleF: (k, v) => toggleF(k, v),
  fBar: () => fBar(),
  bindC: () => bindC(),
  fRows: () => fRows(),
  bindF: () => bindF(),
  lowBanH: () => lowBanH(),
  lowBanBind: () => lowBanBind(),
  show: (id) => show(id),
  edit: (id) => edit(id),
  openOrder: () => openOrder(),
  sellForm2: (id, i) => sellForm2(id, i),
  printLabelItem: (it) => printLabelItem(it),
  scanSheet: (cb, t) => scanSheet(cb, t),
  findByCode: (c) => findByCode(c)
});
var invLive = GALLERY.invLive;
var renderInv = GALLERY.renderInv;
var grid = GALLERY.grid;
var RETURNS = createReturns({
  $: (s) => $2(s),
  ROLE: () => ROLE,
  items: () => items,
  db: () => db,
  NUMS: () => NUMS,
  okey: (s) => okey(s),
  dy: (t) => dy(t),
  sales: () => sales,
  normCode: (s) => normCode2(s),
  setEditSales: (v) => {
    editSales = v;
  },
  ask: (m, o, f) => ask(m, o, f),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  toast: (m, u) => toast(m, u),
  scanSheet: (cb, t) => scanSheet(cb, t),
  openDay: () => openDay(),
  autoClose: () => autoClose(),
  noDay: () => noDay()
});
var retOrder = RETURNS.retOrder;
var retEdit = RETURNS.retEdit;
var exOrder = RETURNS.exOrder;
var cancelOrder = RETURNS.cancelOrder;
var restock = RETURNS.restock;
var colSel = RETURNS.colSel;
var TOOLS = createTools({
  $: (s) => $2(s),
  ROLE: () => ROLE,
  APP_VER: () => APP_VER2,
  days: () => days,
  sheet: (h, b, lg) => sheet(h, b, lg),
  esc: (s) => esc2(s),
  ic: (n) => ic3(n),
  dayBar: () => dayBar(),
  THM: () => THM(),
  setTheme: (t) => setTheme(t),
  dayEnd: () => dayEnd(),
  dayStart: () => dayStart(),
  countSheet: () => countSheet(),
  daysSheet: () => daysSheet(),
  openReorder: () => openReorder(),
  openCsv: () => openCsv(),
  openLabels: () => openLabels(),
  openReports: () => openReports(),
  openAdvanced: () => openAdvanced2(),
  doBackup: () => doBackup(),
  doRestore: (f) => doRestore(f)
});
var SETTINGS = createSettings({
  ROLE: () => ROLE,
  APP_VER: () => APP_VER2,
  EMAIL: () => window.USEREMAIL || "",
  THM: () => THM(),
  setTheme: (t) => setTheme(t),
  days: () => days,
  ic: (n) => ic3(n),
  esc: (s) => esc2(s),
  toast: (m) => toast(m),
  doBackup: () => doBackup(),
  doRestore: (f) => doRestore(f),
  openReports: () => openReports(),
  openReorder: () => openReorder(),
  openCsv: () => openCsv(),
  openLabels: () => openLabels(),
  countSheet: () => countSheet(),
  daysSheet: () => daysSheet(),
  openUsers: () => openUsers(),
  logout: () => {
    try {
      window.__logout && window.__logout();
    } catch (e) {
    }
  },
  navPush: (up) => navPush(up)
});
var openSettings = SETTINGS.openSettings;
var toolsSheet2 = () => SETTINGS.openSettings(SETTINGS.current());
var BACKUP = createBackup({
  $: (s) => $2(s),
  items: () => items,
  sales: () => sales,
  stk: () => stk,
  days: () => days,
  expenses: () => expenses,
  ready: () => ready,
  lastBk: () => lastBk,
  setLastBk: (v) => {
    lastBk = v;
  },
  cfg: () => cfg,
  db: () => db,
  sheet: (h, b, lg) => sheet(h, b, lg),
  setH: (el, h, after) => setH(el, h, after),
  toast: (m, u) => toast(m, u),
  ask: (m, o, f) => ask(m, o, f),
  dayLog: () => dayLog(),
  dayShifts: (n) => dayShifts(n),
  dy: (t) => dy(t)
});
var daysSheet = BACKUP.daysSheet;
var doBackup = BACKUP.doBackup;
var doRestore = BACKUP.doRestore;
var fixPhotos = BACKUP.fixPhotos;
var SEED = createSeed({ ROLE: () => ROLE, toast: (m, u) => toast(m, u) });
var seedCreate = SEED.seedCreate;
var seedClear = SEED.seedClear;
var REPORTS = createReports({
  $: (s) => $2(s),
  sales: () => sales,
  expenses: () => expenses,
  days: () => days,
  items: () => items,
  PROFIT_ON: () => PROFIT_ON,
  okey: (s) => okey(s),
  costOf: (s) => costOf(s),
  copyTxt: (t) => copyTxt(t),
  downloadCSV: (n, r) => downloadCSV2(n, r),
  toolsSheet: () => toolsSheet2(),
  sheet: (h, b, lg) => sheet(h, b, lg),
  esc: (s) => esc2(s),
  szS: (t, s) => szS(t, s)
});
var openReports = REPORTS.openReports;
var repCalc = REPORTS.repCalc;
var repBuckets = REPORTS.repBuckets;
var repBar = REPORTS.repBar;
var repRange = REPORTS.repRange;
var BARCODE = createBarcode({
  $: (s) => $2(s),
  db: () => db,
  items: () => items,
  lowRows: () => lowRows(),
  matchesF: (it) => matchesF(it),
  searchBlob: (it) => searchBlob(it),
  norm: (s) => norm(s),
  normCode: (s) => normCode2(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  toolsSheet: () => toolsSheet2(),
  esc: (s) => esc2(s),
  szT: (x) => szT(x)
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
var SHAPE = createShape({
  $: (s) => $2(s),
  sales: () => sales,
  N: (n) => N2(n),
  esc: (s) => esc2(s),
  dy: (t) => dy(t),
  toast: (m, u) => toast(m, u),
  findByCode: (c) => findByCode(c),
  variantCodes: (it) => variantCodes(it),
  photosOf: (x) => photosOf(x),
  addLine: (id, i, c) => addLine(id, i, c),
  drawOrder: () => drawOrder(),
  chooseVar: (id, i0, back, st, noAuto) => chooseVar(id, i0, back, st, noAuto),
  pickItem: () => pickItem(),
  avail: (it, i, c) => avail(it, i, c),
  edit: (id) => edit(id),
  printCSS: () => printCSS(),
  drawBarcode: (cv, t, o) => drawBarcode(cv, t, o),
  setEd: (v) => setEd(v),
  drawEd: () => drawEd2(),
  scanSheet: (cb, t) => scanSheet(cb, t),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2()
});
var scanForOrder = SHAPE.scanForOrder;
var openScanResult = SHAPE.openScanResult;
var newItemWithCode = SHAPE.newItemWithCode;
var printLabelItem = SHAPE.printLabelItem;
var SMATH = createSalesMath({ items: () => items, expenses: () => expenses, days: () => days });
var costOf = SMATH.costOf;
var profitOf = SMATH.profitOf;
var exSum = SMATH.exSum;
var toLocal = SMATH.toLocal;
var monthWeeks = SMATH.monthWeeks;
var eod = SMATH.eod;
var dayKey2 = SMATH.dayKey;
var fd = SMATH.fd;
var szRows = SMATH.szRows;
var lineSum = SMATH.lineSum;
var DAYS = createDays({
  $: (s) => $2(s),
  db: () => db,
  days: () => days,
  sales: () => sales,
  expenses: () => expenses,
  salesLoaded: () => salesLoaded,
  range: () => range,
  PROFIT_ON: () => PROFIT_ON,
  profitOf: (S) => profitOf(S),
  uid: (p) => uid(p),
  close: () => close2(),
  daysSheet: () => daysSheet(),
  eod: (t) => eod(t),
  fd: (t) => fd(t),
  dy: (t) => dy(t),
  okey: (s) => okey(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  toast: (m, u) => toast(m, u),
  ask: (m, o, f) => ask(m, o, f)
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
var APP_VER2 = APP_VER;
var EXPS = createExpenses({
  $: (s) => $2(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  toast: (m, u) => toast(m, u),
  ask: (m, o, f) => ask(m, o, f),
  db: () => db,
  uid: (p) => uid(p),
  delDoc: (c, i) => delDoc(c, i),
  esc: (s) => esc2(s),
  toLocal: (t) => toLocal(t),
  norm: (s) => norm(s),
  dy: (t) => dy(t),
  rng: () => rng(),
  sq2: () => sq2,
  expenses: () => expenses,
  close: () => close2()
});
var expList2 = EXPS.expList;
var expSheet = EXPS.expSheet;
var ECATS = EXPS.ECATS;
var SD = createSaleDetail({
  $: (s) => $2(s),
  sales: () => sales,
  NUMS: () => NUMS,
  sheet: (h, b, lg) => sheet(h, b, lg),
  esc: (s) => esc2(s),
  payLbl: (u) => payLbl(u),
  szRows: (st, sz) => szRows(st, sz),
  dy: (t) => dy(t),
  rng: () => rng()
});
var saleDetail = SD.saleDetail;
var retDetail2 = SD.retDetail;
var okey = SD.okey;
var buildNums = SD.buildNums;
var PERIOD = createPeriod({
  range: () => range,
  wday: () => wday,
  ywk: () => ywk,
  openDay: () => openDay(),
  monthWeeks: (y, wd) => monthWeeks(y, wd)
});
var rng = PERIOD.rng;
var ywRow = PERIOD.ywRow;
var dayChips = PERIOD.dayChips;
var SALES = createSales({
  state: {
    get range() {
      return range;
    },
    set range(v) {
      range = v;
    },
    get wday() {
      return wday;
    },
    set wday(v) {
      wday = v;
    },
    get ywk() {
      return ywk;
    },
    set ywk(v) {
      ywk = v;
    },
    get stab() {
      return stab;
    },
    set stab(v) {
      stab = v;
    },
    get sview() {
      return sview;
    },
    set sview(v) {
      sview = v;
    },
    get payF() {
      return payF;
    },
    set payF(v) {
      payF = v;
    },
    get editSales() {
      return editSales;
    },
    set editSales(v) {
      editSales = v;
    },
    get sq2() {
      return sq2;
    },
    set sq2(v) {
      sq2 = v;
    },
    get NUMS() {
      return NUMS;
    },
    set NUMS(v) {
      NUMS = v;
    }
  },
  $: (s) => $2(s),
  rng: () => rng(),
  profitOf: (S) => profitOf(S),
  payTot: (S, RT) => payTot(S, RT),
  exSum: (inR) => exSum(inR),
  esc: (s) => esc2(s),
  toast: (m, u) => toast(m, u),
  viewState: () => viewState(),
  viewPush: (v) => viewPush(v),
  copyTxt: (t, h) => copyTxt(t, h),
  repText: (f, t, l, v, dr) => repText(f, t, l, v, dr),
  repLabel: (f, t) => repLabel(f, t),
  animAll: () => animAll(),
  expSheet: (e) => expSheet(e),
  dayChips: () => dayChips(),
  okey: (s) => okey(s),
  dayLog: () => dayLog(),
  dayShifts: (i) => dayShifts(i),
  ask: (m, o, f) => ask(m, o, f),
  norm: (s) => norm(s),
  buildNums: () => buildNums(),
  cancelOrder: (k) => cancelOrder(k),
  retOrder: (k) => retOrder(k),
  exOrder: (k) => exOrder(k),
  retEdit: (k) => retEdit(k),
  retDetail: (k) => retDetail2(k),
  saleDetail: (k) => saleDetail(k),
  openReports: () => openReports(),
  dayEnd: () => dayEnd(),
  dayStart: () => dayStart(),
  ROLE: () => ROLE,
  sales: () => sales,
  expenses: () => expenses,
  days: () => days,
  PROFIT_ON: () => PROFIT_ON,
  db: () => db
});
var renderSales = SALES.renderSales;
var upd = SALES.upd;
var bindWk = SALES.bindWk;
var salesList = SALES.salesList;
var orderRow = SALES.orderRow;
var profTab = SALES.profTab;
var fixList = SALES.fixList;
var dy = SALES.dy;
var normCode2 = normCode;
var TOSTOCK = createToStock({ db: () => db, uid: (p) => uid(p), photosOf: (x) => photosOf(x) });
var toStock = TOSTOCK.toStock;
var $2 = $;
var hap2 = hap;
var LISTS = createLists({
  cfg: () => cfg,
  getEd: () => getEd(),
  esc: (s) => esc2(s),
  spOf: (it, x) => spOf(it, x)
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
var TABS = createTabs({
  $: (s) => $2(s),
  hap: (n) => hap2(n),
  render: () => render2(),
  viewState: () => viewState(),
  viewPush: (v) => viewPush(v),
  toolsSheet: () => toolsSheet2(),
  state: {
    get tab() {
      return tab;
    },
    set tab(v) {
      tab = v;
    },
    get tabAnim() {
      return tabAnim;
    },
    set tabAnim(v) {
      tabAnim = v;
    },
    get editSales() {
      return editSales;
    },
    set editSales(v) {
      editSales = v;
    }
  }
});
var goTab = TABS.goTab;
var movePill = TABS.movePill;
var COUNTUP = createCountUp();
var animAll = COUNTUP.animAll;
var STATE = createState();
STATE_KEYS.forEach((k) => Object.defineProperty(window, k, {
  get: () => STATE[k],
  set: (v) => {
    STATE[k] = v;
  },
  configurable: true
}));
var FEEDBACK = createToast({
  $: (s) => $2(s),
  hap: (n) => hap2(n),
  ROLE: () => ROLE,
  db: () => db,
  items: () => items,
  stk: () => stk,
  expenses: () => expenses
});
var toast = FEEDBACK.toast;
var delDoc = FEEDBACK.delDoc;
var THEME = createTheme({
  state: { get thmMem() {
    return thmMem;
  }, set thmMem(v) {
    thmMem = v;
  } },
  db: () => db,
  ROLE: () => ROLE
});
var THM = THEME.THM;
var applyTheme = THEME.applyTheme;
var setTheme = THEME.setTheme;
var IC2 = ICONS.IC;
var ic3 = ICONS.ic;
var FIREBASE = createFirebase({ ready: () => ready });
var SYNC = createSync({
  state: {
    get db() {
      return db;
    },
    set db(v) {
      db = v;
    },
    get items() {
      return items;
    },
    set items(v) {
      items = v;
    },
    get sales() {
      return sales;
    },
    set sales(v) {
      sales = v;
    },
    get salesLoaded() {
      return salesLoaded;
    },
    set salesLoaded(v) {
      salesLoaded = v;
    },
    get stk() {
      return stk;
    },
    set stk(v) {
      stk = v;
    },
    get days() {
      return days;
    },
    set days(v) {
      days = v;
    },
    get expenses() {
      return expenses;
    },
    set expenses(v) {
      expenses = v;
    },
    get cfg() {
      return cfg;
    },
    set cfg(v) {
      cfg = v;
    },
    get ready() {
      return ready;
    },
    set ready(v) {
      ready = v;
    },
    get thmMem() {
      return thmMem;
    },
    set thmMem(v) {
      thmMem = v;
    },
    get lastBk() {
      return lastBk;
    },
    set lastBk(v) {
      lastBk = v;
    }
  },
  $: (s) => $2(s),
  LF: () => LF,
  rnc: (c) => rnc(c),
  autoClose: () => autoClose(),
  THM: () => THM(),
  applyTheme: () => applyTheme()
});
var downloadCSV2 = (name, rows) => downloadCSV(name, rows, (m, u) => toast(m, u));
startLoginWatch();
registerServiceWorker();
var LF = createLocalFirst({ toast: (m, u) => toast(m, u) });
var STOCK = createStockScreen({
  stk: () => stk,
  ready: () => ready,
  draft: () => stkDraft,
  draftQ: () => stkQ,
  setDraft: (v) => {
    stkDraft = v;
  },
  setDraftQ: (v) => {
    stkQ = v;
  },
  photosOf: (x) => photosOf(x),
  szT: (x) => szT(x),
  morphGrid: (g, t, k, b) => morphGrid(g, t, k, b),
  norm: (s) => norm(s),
  esc: (s) => esc2(s),
  $: (s) => $2(s),
  toast: (m, u) => toast(m, u),
  db: () => db,
  uid: (p) => uid(p),
  ask: (m, o, f) => ask(m, o, f),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  coverH: (p) => coverH(p),
  delDoc: (c, i) => delDoc(c, i),
  hap: (n) => hap2(n),
  initGal: () => initGal(),
  normCode: (s) => normCode2(s),
  photoNew: (f) => photoNew(f),
  scanSheet: (cb, t) => scanSheet(cb, t),
  setEd: (v) => setEd(v),
  tot: (it) => tot(it),
  ROLE: () => ROLE,
  grpName: (k) => grpName(k),
  szPr: (it, x) => szPr(it, x)
});
var renderStock = STOCK.render;
var SCANNER = createScanner({
  $: (s) => $2(s),
  esc: (s) => esc2(s),
  normCode: (s) => normCode2(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  close: () => close2(),
  hap: (n) => hap2(n)
});
var scanSheet = SCANNER.scanSheet;
var COUNT = createCountScreen({
  items: () => items,
  db: () => db,
  $: (s) => $2(s),
  sheet: (h, b, lg) => sheet(h, b, lg),
  esc: (s) => esc2(s),
  norm: (s) => norm(s),
  photosOf: (x) => photosOf(x),
  tot: (x) => tot(x),
  szT: (x) => szT(x),
  cqGet: (x, c) => cqGet(x, c),
  cpS: (x) => cpS2(x),
  toast: (m, u) => toast(m, u),
  ask: (m, o, f) => ask(m, o, f),
  toolsSheet: () => toolsSheet2()
});
var countSheet = COUNT.countSheet;
Object.assign(window, {
  sheet,
  close: close2,
  closeNow,
  show,
  edit,
  drawEd: drawEd2,
  photoNew,
  getEd,
  setEd,
  ask,
  initGal,
  szList,
  saveSzList,
  openSizes,
  render: render2,
  ytop,
  anch,
  lockS,
  rnc,
  morphGrid,
  setH,
  facetDefs,
  matchesF,
  fm,
  searchBlob,
  chipRow,
  fBar,
  fRows,
  bindC,
  bindF,
  openFilters,
  toggleF,
  clearF,
  FQV,
  dropF,
  setFQ,
  csvItems,
  csvSales,
  csvExpenses,
  openCsv,
  lowRows,
  lowBanH,
  lowBanBind,
  openReorder,
  openUsers,
  ROLELBL,
  openAdvanced: openAdvanced2,
  openRules,
  RULES_TXT,
  invLive,
  renderInv,
  grid,
  /* the page's search text: outside the bundle (the tests) reaches it by name,
     and esbuild renames the binding when it collides with one in a module */
  getQ: () => q,
  setQ: (v) => {
    q = v;
  },
  /* the pure helpers the parts and the tests read by name */
  esc: esc2,
  N: N2,
  tot,
  uid,
  norm,
  csvEsc,
  csvDate,
  csvDay: csvDay2,
  spOf,
  cstO,
  lpOf,
  cqPrGet,
  r2,
  dv,
  alloc,
  walOf,
  payTot,
  splitC,
  payLbl,
  tlab,
  bothP,
  szS,
  hasAB,
  szT,
  szH: szH2,
  cpS: cpS2,
  cqGet,
  cqAdd,
  avail,
  rowData,
  saveSz,
  coverH,
  photosOf,
  gal: gal2,
  colorsOf,
  lineGroups,
  lineLabel,
  costOf,
  profitOf,
  exSum,
  toLocal,
  monthWeeks,
  eod,
  dayKey: dayKey2,
  fd,
  szRows,
  lineSum,
  openDay,
  autoClose,
  noDay,
  daySum,
  dayBar,
  dayStart,
  dayEnd,
  dRange,
  dayBody,
  dayLog,
  dayShifts,
  repText,
  repLabel,
  copyTxt,
  ordW,
  expList: expList2,
  expSheet,
  ECATS,
  saleDetail,
  retDetail: retDetail2,
  okey,
  buildNums,
  rng,
  ywRow,
  dayChips,
  renderSales,
  upd,
  bindWk,
  salesList,
  orderRow,
  profTab,
  fixList,
  dy,
  SYNC,
  FIREBASE,
  IC: IC2,
  ic: ic3,
  THEME,
  THM,
  applyTheme,
  setTheme,
  toast,
  delDoc,
  STATE,
  animAll,
  normCode: normCode2,
  toStock,
  TABS,
  goTab,
  movePill,
  LISTS,
  LOW,
  LOCS,
  GRPS,
  allLocs,
  allGrps,
  grpName,
  addRow,
  renLRow,
  renRow,
  szPr,
  $: $2,
  hap: hap2,
  downloadCSV: downloadCSV2,
  toolsSheet: toolsSheet2,
  daysSheet,
  doBackup,
  doRestore,
  fixPhotos,
  seedCreate,
  seedClear,
  openReports,
  openLabels,
  bcBlock,
  bcBind,
  ensureCodes,
  findByCode,
  variantCodes,
  printCSS,
  drawBarcode,
  scanForOrder,
  openScanResult,
  newItemWithCode,
  printLabelItem,
  retOrder,
  retEdit,
  exOrder,
  cancelOrder,
  restock,
  colSel,
  ...STOCK.page
});
FIREBASE.start();
THEME.start();
TABS.start();
var RELV = { inv: ["items", "cfg"], stk: ["stock"], sales: ["sales", "days", "expenses"] };
SYNC.start();
var PROFIT_ON = false;
var NAVSTK = [];
var NAVSKIP = 0;
var NAVPOP = false;
var SWIPEBACK = 0;
function navGuard() {
  try {
    if (!(history.state && history.state.jardOv)) history.pushState({ jardOv: 1 }, "");
  } catch (e) {
  }
}
function navPush(b, kind) {
  if (NAVPOP) return;
  const up = typeof b === "function" ? b : null;
  const k = kind || "ov";
  const top = NAVSTK.length ? NAVSTK[NAVSTK.length - 1] : null;
  if (k === "ov" && NAVSTK.length && top && top.kind === "ov" && !top.up && !up) {
    NAVSTK[NAVSTK.length - 1] = { kind: "ov", up: null };
    return;
  }
  NAVSTK.push({ kind: k, up });
  navGuard();
}
function navPopNow() {
  if (!NAVSTK.length) return;
  const lv = NAVSTK.pop();
  NAVPOP = true;
  try {
    lv && lv.up ? lv.up() : closeNow();
  } catch (e) {
    try {
      closeNow();
    } catch (_) {
    }
  }
  NAVPOP = false;
}
function navSync() {
  const m = document.getElementById("modal");
  if (m && m.firstChild) return;
  while (NAVSTK.length && NAVSTK[NAVSTK.length - 1].kind === "ov") NAVSTK.pop();
}
function consumeGuard() {
  if (history.state && history.state.jardOv) {
    NAVSKIP++;
    try {
      history.back();
    } catch (e) {
      NAVSKIP--;
    }
  }
}
function navDrop() {
  navSync();
}
function navResync() {
  const m = document.getElementById("modal");
  const open = !!(m && m.firstChild);
  if (open) {
    if (!NAVSTK.length || NAVSTK[NAVSTK.length - 1].kind !== "ov") navPush(null, "ov");
    return;
  }
  while (NAVSTK.length && NAVSTK[NAVSTK.length - 1].kind === "ov") NAVSTK.pop();
}
function viewState() {
  return { tab, stab, sview };
}
function applyView(v) {
  if (!v) return;
  if (v.tab === tab && v.stab === stab && v.sview === sview) return;
  NAVPOP = true;
  try {
    tab = v.tab;
    stab = v.stab;
    sview = v.sview;
    editSales = false;
    render2();
  } catch (e) {
  }
  NAVPOP = false;
}
function viewPush(prev) {
  if (!prev) return;
  navPush(function() {
    applyView(prev);
  }, "view");
}
window.addEventListener("popstate", function() {
  if (NAVSKIP > 0) {
    NAVSKIP--;
    return;
  }
  if (SWIPEBACK && Date.now() - SWIPEBACK < 900) {
    SWIPEBACK = 0;
    navGuard();
    return;
  }
  if (!NAVSTK.length) {
    navGuard();
    if (typeof rootSwipe === "function") rootSwipe();
    return;
  }
  navPopNow();
  navSync();
  if (NAVSTK.length) navGuard();
});
(function() {
  const KEY = "jard-view";
  let done = false;
  const iv = setInterval(() => {
    if (done) return;
    let r = false;
    try {
      r = !!ready;
    } catch (e) {
    }
    if (!r) return;
    done = true;
    clearInterval(iv);
    let v = null;
    try {
      v = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {
    }
    if (v && ["inv", "stk", "sales"].indexOf(v.tab) >= 0) {
      const sv = ["n", "o", "p"].indexOf(v.sview) >= 0 ? v.sview : "n";
      const st = ["s", "r", "e", "d"].indexOf(v.stab) >= 0 ? v.stab : "s";
      NAVPOP = true;
      try {
        tab = v.tab;
        stab = st;
        sview = ROLE === "staff" && sv !== "o" ? "o" : sv;
        editSales = false;
        render2();
      } catch (e) {
      }
      NAVPOP = false;
    }
    setInterval(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ tab, stab, sview }));
      } catch (e) {
      }
    }, 1200);
  }, 200);
  setTimeout(() => clearInterval(iv), 6e4);
})();
function stepBack() {
  if (document.hidden || window.__leaving && Date.now() - window.__leaving < 800) return false;
  const m = document.getElementById("modal");
  const open = !!(m && m.firstChild);
  let acted = false;
  if (!open) {
    while (NAVSTK.length && NAVSTK[NAVSTK.length - 1].kind === "ov") NAVSTK.pop();
  }
  if (open) {
    const top = NAVSTK.length ? NAVSTK[NAVSTK.length - 1] : null;
    if (top && top.kind === "ov") NAVSTK.pop();
    NAVPOP = true;
    try {
      if (top && top.up) top.up();
      else closeNow();
    } catch (e) {
      try {
        closeNow();
      } catch (_) {
      }
    }
    NAVPOP = false;
    acted = true;
  } else if (NAVSTK.length) {
    navPopNow();
    acted = true;
  }
  if (!acted) return false;
  navResync();
  consumeGuard();
  return true;
}
function miniGesture(o) {
  let st = null;
  function touchBlock(e) {
    if (st && st.lock && e.cancelable) e.preventDefault();
  }
  function down(e) {
    if (st) return;
    if (e.button != null && e.button !== 0) return;
    if (!e.isPrimary) return;
    const probe = { event: e, startX: e.clientX, startY: e.clientY, deltaX: 0, deltaY: 0 };
    if (o.canStart && !o.canStart(probe)) return;
    st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, lock: false };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("touchmove", touchBlock, { passive: false });
  }
  function move(e) {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x0, dy2 = e.clientY - st.y0;
    if (!st.moved) {
      if (Math.hypot(dx, dy2) < (o.threshold || 8)) return;
      st.moved = true;
    }
    const v = {
      event: e,
      startX: st.x0,
      startY: st.y0,
      deltaX: dx,
      deltaY: dy2,
      currentX: e.clientX,
      currentY: e.clientY,
      lock() {
        if (st) st.lock = true;
      }
    };
    if (o.onMove) o.onMove(v);
  }
  function done(e, fire) {
    if (!st) return;
    const s = st;
    st = null;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up, true);
    window.removeEventListener("pointercancel", cancel, true);
    window.removeEventListener("touchmove", touchBlock, { passive: false });
    const v = {
      event: e,
      startX: s.x0,
      startY: s.y0,
      deltaX: e && e.clientX != null ? e.clientX - s.x0 : 0,
      deltaY: e && e.clientY != null ? e.clientY - s.y0 : 0,
      lock() {
      }
    };
    if (fire && o.onEnd) o.onEnd(v);
  }
  function up(e) {
    if (!st || e.pointerId !== st.id) return;
    done(e, true);
  }
  function cancel(e) {
    if (!st || e.pointerId !== st.id) return;
    done(e, true);
  }
  o.el.addEventListener("pointerdown", down, { passive: true });
  return {
    enable() {
      return this;
    },
    destroy() {
      o.el.removeEventListener("pointerdown", down);
      return this;
    }
  };
}
(function() {
  if (document.getElementById("motion")) return;
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const st = document.createElement("style");
  st.id = "motion";
  st.textContent = `
  /* ---- لغة حركة واحدة في كل التطبيق ----
     fade + ارتفاع بسيط (≤ 10px) بمنحنى ease-out ناعم، من غير سلايد جانبي ولا
     scale على الشاشات. نفس الحركة للتابات والرجوع والفتح، عشان الإحساس يبقى واحد. */
  :root{--mo-ease:cubic-bezier(.22,1,.36,1);--mo-in:.3s;--mo-out:.18s}
  #view.fadein>*{animation:none!important}
  /* مفيش أي تغيير في الشفافية على الشاشة: التبديل لحظي، من غير وميض */
  #view.pushin,#view.popin{animation:none!important}

  /* ---- الشيتات: تطلع بهدوء، وتنزل مع الصبع ---- */
  @keyframes shin{from{transform:translate3d(0,32px,0)}to{transform:none}}
  .ov,.ovin,.ov.closing{animation:none!important;transition:none!important}
  .sh{animation:shin .32s var(--mo-ease) both;will-change:transform}
  .sh.drag{animation:none!important;transition:none!important}
  .sh.settle{transition:transform .22s var(--mo-ease)}

  /* ---- لمس: رد فعل خفيف، من غير تكبير/تصغير واضح ---- */
  .row:active,.sale:active{background:rgba(255,255,255,.05)}
  :root[data-jt=light] .row:active,:root[data-jt=light] .sale:active{background:rgba(20,18,50,.05)}
  .btn,.chip,.fab,.card,.tabs button{transition:transform .2s var(--mo-ease),opacity .2s ease,background .2s ease,border-color .2s ease,color .2s ease}
  .btn:active,.chip:active,.fab:active{transform:scale(.975)}
  .card:active{transform:scale(.99)}
  .tabs button:active{transform:none}
  .row,.sale,.card,.chip,.btn,.fab,.sc,.tag,.tabs button{-webkit-tap-highlight-color:transparent}

  /* ---- هيكل عظمي بدل شاشة فاضية ---- */
  @keyframes sk{to{background-position:-200% 0}}
  .skel{background:linear-gradient(90deg,rgba(255,255,255,.045) 25%,rgba(255,255,255,.10) 37%,rgba(255,255,255,.045) 63%);
    background-size:200% 100%;animation:sk 1.1s linear infinite;border-radius:12px}

  @media(prefers-reduced-motion:reduce){
    #view.pushin,#view.popin,.sh,.skel{animation:none!important}
    .sh.settle{transition:none!important}
  }`;
  document.head.appendChild(st);
  try {
    const v = document.getElementById("view");
    if (v && v.querySelector(".empty") && /تحميل/.test(v.textContent) && !RM) {
      v.innerHTML = '<div class="grid">' + Array.from({ length: 6 }, () => '<div class="skel" style="height:190px"></div>').join("") + '</div><div class="skel" style="height:14px;width:60%;margin:14px auto"></div>';
    }
  } catch (e) {
  }
  let live = false;
  const arm = function() {
    live = true;
  };
  ["pointerdown", "touchstart", "keydown"].forEach(function(ev) {
    window.addEventListener(ev, arm, { once: true, capture: true, passive: true });
  });
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      try {
        document.documentElement.classList.add("motion-live");
      } catch (e) {
      }
    });
  });
  const last = /* @__PURE__ */ new WeakMap();
  function num(el) {
    const t = String(el.textContent).replace(/[^0-9.\-]/g, "");
    return t === "" ? null : parseFloat(t);
  }
  function tween(el, from, to) {
    if (el._tw) return;
    const t0 = performance.now(), d = 260;
    el._tw = 1;
    (function step(t) {
      const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(from + (to - from) * e);
      el._tw = 2;
      el.textContent = String(v);
      el._tw = 1;
      if (k < 1) requestAnimationFrame(step);
      else el._tw = 0;
    })(t0);
  }
  function watch(root) {
    if (!root || root.__mw) return;
    root.__mw = 1;
    const els = root.querySelectorAll(".sc b,.lt b,#pcn,.pr");
    els.forEach(function(el) {
      const v = num(el);
      if (v !== null) last.set(el, v);
    });
    const mo = new MutationObserver(function(ms) {
      ms.forEach(function(m) {
        const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (!el || el._tw || !live) return;
        if (!/^(B|SPAN|DIV)$/.test(el.tagName)) return;
        const to = num(el), from = last.get(el);
        if (to === null) return;
        last.set(el, to);
        if (from === null || from === to) return;
        if (el.id === "pcn") {
          el.classList.remove("pop");
          void el.offsetWidth;
          el.classList.add("pop");
        }
        if (!/^[0-9][0-9,.\-]*$/.test(String(el.textContent).trim())) return;
        if (Math.abs(to - from) < 1) return;
        tween(el, from, to);
      });
    });
    els.forEach(function(el) {
      mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
  }
  let wraf = 0;
  new MutationObserver(function() {
    if (wraf) return;
    wraf = requestAnimationFrame(function() {
      wraf = 0;
      try {
        watch(document.getElementById("view"));
        watch(document.querySelector("#modal .sh"));
      } catch (e) {
      }
    });
  }).observe(document.body, { childList: true, subtree: true });
  function mark() {
  }
  window.__motionIn = mark;
  document.addEventListener("click", function(e) {
    const t = e.target && e.target.closest ? e.target.closest(".tabs button") : null;
    if (!t) return;
    setTimeout(mark, 0);
  }, true);
  if (false) {
    const ghostOut = function() {
      const ov = document.querySelector("#modal .ov");
      if (!ov) return;
      const g = ov.cloneNode(true);
      g.style.cssText = "position:fixed;inset:0;z-index:60;pointer-events:none;margin:0;animation:none";
      const gs = g.querySelector(".sh");
      if (gs) {
        gs.classList.add("settle");
        gs.style.transform = "none";
        gs.style.animation = "none";
      }
      document.body.appendChild(g);
      requestAnimationFrame(function() {
        if (gs) {
          gs.style.transform = "translate3d(0,18px,0)";
          gs.style.opacity = "0";
        }
        g.classList.add("closing");
      });
      setTimeout(function() {
        try {
          g.remove();
        } catch (e) {
        }
      }, 260);
    };
    const wrap = function(fn) {
      return function() {
        try {
          ghostOut();
        } catch (e) {
        }
        return fn.apply(this, arguments);
      };
    };
    try {
      if (typeof closeNow === "function") closeNow = wrap(closeNow);
    } catch (e) {
    }
    try {
      if (typeof SHEETS === "object" && SHEETS && typeof SHEETS.close === "function") SHEETS.close = wrap(SHEETS.close);
    } catch (e) {
    }
    try {
      if (typeof SHEETS === "object" && SHEETS && typeof SHEETS.closeNow === "function") SHEETS.closeNow = wrap(SHEETS.closeNow);
    } catch (e) {
    }
  }
  let drag = null;
  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.on) return;
    const dt = Math.max(1, Date.now() - d.t);
    const fast = d.dy / dt > 0.55;
    d.sh.style.animation = "none";
    d.sh.classList.remove("drag");
    const ease = "cubic-bezier(.22,1,.36,1)";
    if (d.dy > 110 || fast && d.dy > 40) {
      const T = 260;
      d.sh.style.transition = "transform " + T + "ms " + ease;
      d.sh.style.transform = "translate3d(0," + (d.sh.offsetHeight + 8) + "px,0)";
      if (d.ov) {
        d.ov.style.transition = "background " + T + "ms linear";
        d.ov.style.background = "rgba(0,0,0,0)";
      }
      setTimeout(function() {
        const bk = document.getElementById("sback");
        if (bk) {
          bk.click();
          return;
        }
        try {
          closeNow();
        } catch (e) {
        }
      }, T);
    } else {
      d.sh.style.transition = "transform .28s " + ease;
      d.sh.style.transform = "";
      if (d.ov) {
        d.ov.style.transition = "background .28s linear";
        d.ov.style.background = "";
      }
      setTimeout(function() {
        d.sh.style.transition = "";
        if (d.ov) d.ov.style.transition = "";
      }, 300);
    }
  }
  miniGesture({
    el: document.body,
    gestureName: "sheetdrag",
    threshold: 8,
    passive: true,
    canStart: function(ev) {
      if (RM) return false;
      const target = ev.event && ev.event.target;
      const sh = target && target.closest ? target.closest(".sh") : null;
      if (!sh) return false;
      if (ev.startX <= 26 || ev.startX >= window.innerWidth - 26) return false;
      if (target.closest("input,select,textarea")) return false;
      if (sh.scrollTop > 0) return false;
      drag = { sh, ov: sh.parentElement, y: ev.startY, x: ev.startX, t: Date.now(), dy: 0, on: false };
      return true;
    },
    onMove: function(ev) {
      if (!drag) return;
      const dy2 = ev.deltaY, dx = Math.abs(ev.deltaX);
      if (!drag.on) {
        if (dy2 < 8 || dy2 < dx) return;
        if (drag.sh.scrollTop > 0) {
          drag = null;
          return;
        }
        drag.on = true;
        drag.sh.classList.add("drag");
        if (drag.ov) {
          drag.ov.style.transition = "none";
          const m = /,\s*([0-9.]+)\)$/.exec(getComputedStyle(drag.ov).backgroundColor || "");
          drag.a = m ? parseFloat(m[1]) : 0.45;
        }
        if (ev.lock) ev.lock();
      }
      drag.dy = Math.max(0, dy2);
      drag.sh.style.transform = "translate3d(0," + drag.dy + "px,0)";
      if (drag.ov) drag.ov.style.background = "rgba(0,0,0," + drag.a * (1 - Math.min(1, drag.dy / Math.max(200, drag.sh.offsetHeight))) + ")";
    },
    onEnd: endDrag
  });
  try {
    if (typeof stepBack === "function") {
      const _step = stepBack;
      let lastStep = 0;
      stepBack = function() {
        const now = Date.now();
        if (now - lastStep < 260) return false;
        lastStep = now;
        return _step.apply(this, arguments);
      };
    }
  } catch (e) {
  }
})();
(function() {
  if (document.getElementById("exitflow")) return;
  const st = document.createElement("style");
  st.id = "exitflow";
  st.textContent = `
  /* الإعدادات شاشة فوق التابات، مش تاب: بتغطي الشاشة كلها.
     وسمها بالشيت الوحيد اللي فيه زرار الخروج (#tlo)، من غير ما نلمس الماركب */
  .sh:has(#tlo){height:100%!important;max-height:100%!important;border-radius:0!important;
    padding-top:calc(16px + env(safe-area-inset-top,0px))!important}
  /* والتابات اللي وراها مابيتحركش فيها حاجة وهي مفتوحة */
  :root.sheet-open .tabs .pill,:root.sheet-open .tabs button{transition:none!important}
  #toast{text-align:center;line-height:1.5}`;
  document.head.appendChild(st);
  function markSheets() {
    const m = document.getElementById("modal");
    const sh = m && m.querySelector(".sh");
    document.documentElement.classList.toggle("sheet-open", !!sh);
    if (!sh) dlgOpen = false;
  }
  try {
    new MutationObserver(markSheets).observe(document.getElementById("modal") || document.body, { childList: true, subtree: true });
    markSheets();
  } catch (e) {
  }
  function tryExit() {
    let closed = false;
    try {
      window.close();
      closed = document.hidden;
    } catch (e) {
    }
    setTimeout(function() {
      if (document.hidden || closed) return;
      try {
        toast("المتصفح مش بيقفل التطبيق لوحده — اقفله من زرار الهوم");
      } catch (e) {
      }
    }, 420);
  }
  let dlgOpen = false;
  function closeDlg() {
    dlgOpen = false;
    try {
      closeNow();
    } catch (e) {
    }
    try {
      if (typeof navDrop === "function") navDrop();
    } catch (e) {
    }
    try {
      if (typeof consumeGuard === "function") consumeGuard();
    } catch (e) {
    }
  }
  function exitDialog() {
    dlgOpen = true;
    sheet(`<div class="nm" style="font-size:18px">هل تريد الخروج حقًا؟</div>
    <div class="sub" style="margin-top:6px">هتقفل التطبيق. البيانات محفوظة على الجهاز.</div>
    <div style="display:flex;gap:8px;margin-top:16px">
      <button class="btn grow" id="exy" style="padding:14px;font-size:15px">نعم</button>
      <button class="btn g grow" id="exn" style="padding:14px;font-size:15px">لا</button>
    </div>`, closeDlg);
    const y = document.getElementById("exy"), n = document.getElementById("exn");
    if (y) y.onclick = function() {
      closeDlg();
      tryExit();
    };
    if (n) n.onclick = function() {
      closeDlg();
    };
  }
  window.exitSwipe = function() {
    if (!dlgOpen) return false;
    closeDlg();
    tryExit();
    return true;
  };
  let armed = 0, pending = 0;
  window.rootSwipe = function() {
    if (document.querySelector("#modal .ov")) return;
    if (pending) {
      clearTimeout(pending);
      pending = 0;
      armed = 0;
      tryExit();
      return;
    }
    if (armed && Date.now() - armed < 300) {
      tryExit();
      return;
    }
    armed = Date.now();
    pending = setTimeout(function() {
      pending = 0;
      armed = 0;
      exitDialog();
    }, 300);
  };
})();
(function() {
  if (document.getElementById("swipeback")) return;
  const st = document.createElement("style");
  st.id = "swipeback";
  st.textContent = `
  #swscrim{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:15}
  body.swiping{will-change:transform}
  body.swiping,body.swiping *{transition:none!important}
  body.settle{transition:transform .24s cubic-bezier(.22,1,.36,1)}
  @media(prefers-reduced-motion:reduce){body.settle{transition:none!important}}`;
  document.head.appendChild(st);
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const IN = 28;
  const START = 14;
  const CAP = window.Capacitor;
  const APK = !!(CAP && typeof CAP.isNativePlatform === "function" && CAP.isNativePlatform());
  const BAND = APK ? 34 : 150;
  let ins = { top: 0, bottom: 0 };
  function readInsets() {
    try {
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
      document.body.appendChild(d);
      const cs = getComputedStyle(d);
      ins = { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
      d.remove();
    } catch (e) {
      ins = { top: 0, bottom: 0 };
    }
  }
  function inFrame(y) {
    if (!APK) return true;
    readInsets();
    return y >= ins.top && y <= window.innerHeight - ins.bottom;
  }
  let t = null;
  function scrim() {
    let s = document.getElementById("swscrim");
    if (!s) {
      s = document.createElement("div");
      s.id = "swscrim";
      document.body.appendChild(s);
    }
    return s;
  }
  function reset(anim) {
    const b = document.body, s = scrim();
    b.classList.remove("swiping");
    if (anim) {
      b.classList.add("settle");
      setTimeout(function() {
        b.classList.remove("settle");
      }, 260);
    }
    b.style.transform = "";
    s.style.opacity = "0";
  }
  function side(x) {
    if (x >= IN && x <= IN + BAND) return "left";
    if (x <= window.innerWidth - IN && x >= window.innerWidth - IN - BAND) return "right";
    return null;
  }
  function finish() {
    if (!t) return;
    const d = t;
    t = null;
    if (d.sheet) {
      if (!d.on) return;
      if (typeof exitSwipe === "function" && exitSwipe()) return;
      SWIPEBACK = Date.now();
      if (typeof stepBack === "function") stepBack();
      return;
    }
    if (!d.on) return;
    if (d.dx > window.innerWidth * 0.22) {
      SWIPEBACK = Date.now();
      if (typeof stepBack === "function" && stepBack()) return;
      if (typeof rootSwipe === "function") rootSwipe();
    }
  }
  miniGesture({
    el: document.body,
    gestureName: "swipeback",
    threshold: 10,
    passive: true,
    canStart: function(ev) {
      if (RM) return false;
      if (!inFrame(ev.startY)) return false;
      const sd = side(ev.startX);
      if (!sd) return false;
      const target = ev.event && ev.event.target;
      if (target && target.closest && target.closest("input,select,textarea,.chips,.gal")) return false;
      t = { sd, dx: 0, on: false, sheet: !!document.getElementById("modal").firstChild };
      return true;
    },
    onMove: function(ev) {
      if (!t) return;
      const dx = ev.deltaX, dy2 = Math.abs(ev.deltaY);
      if (!t.on) {
        if (document.getElementById("pie")) {
          t = null;
          return;
        }
        if (Math.abs(dx) < START || Math.abs(dx) <= dy2) return;
        if (t.sd === "left" && dx < 0) return;
        if (t.sd === "right" && dx > 0) return;
        t.on = true;
        if (ev.lock) ev.lock();
        if (t.sheet) return;
      }
      if (t.sheet) return;
      t.dx = Math.max(0, Math.min(window.innerWidth, Math.abs(dx)));
    },
    onEnd: finish
  });
})();
(function() {
  if (document.getElementById("expand")) return;
  const st = document.createElement("style");
  st.id = "expand";
  st.textContent = "/* no-op: shared sheet motion lives in 32-motion */";
  document.head.appendChild(st);
})();
(function() {
  if (document.getElementById("tabcross")) return;
  const st = document.createElement("style");
  st.id = "tabcross";
  st.textContent = `.tabs .pill{transition:left .32s cubic-bezier(.22,1,.36,1),width .32s cubic-bezier(.22,1,.36,1)!important;will-change:left,width}
  @media(prefers-reduced-motion:reduce){.tabs .pill{transition:none!important}}`;
  document.head.appendChild(st);
  document.addEventListener("click", function(e) {
    const t = e.target && e.target.closest ? e.target.closest(".tabs button") : null;
    if (!t) return;
    const pill = document.getElementById("pill");
    if (pill && t.offsetWidth) {
      pill.style.left = t.offsetLeft + "px";
      pill.style.width = t.offsetWidth + "px";
    }
  }, true);
})();
(function() {
  if (document.getElementById("tabslide")) return;
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const IDX = { t1: 0, t2: 1, t3: 2 };
  const D = 220, EASE = "cubic-bezier(.22,1,.36,1)";
  const st = document.createElement("style");
  st.id = "tabslide";
  st.textContent = `
  /* النسخة اللي بتتحرك: قد الشاشة، وبتمسك الـfixed اللي جواها في مكانه */
  .tsg{position:fixed;inset:0;z-index:4;overflow:hidden;pointer-events:none;
    background:var(--bg);will-change:transform;contain:paint}
  .tsg>main{position:relative;will-change:auto}
  @media(prefers-reduced-motion:reduce){.tsg{display:none}}`;
  document.head.appendChild(st);
  let layers = [], timer = 0;
  function drop() {
    layers.forEach(function(w) {
      try {
        w.remove();
      } catch (e) {
      }
    });
    layers = [];
    const v = document.getElementById("view");
    if (v) v.style.visibility = "";
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
  }
  function ghost(view, top) {
    const w = document.createElement("div");
    w.className = "tsg";
    const c = view.cloneNode(true);
    c.style.position = "relative";
    c.style.top = top + "px";
    c.style.visibility = "visible";
    w.appendChild(c);
    document.body.appendChild(w);
    layers.push(w);
    return w;
  }
  function slide(from, to) {
    const v = document.getElementById("view");
    if (!v) return;
    const r = v.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (layers.length) drop();
    const fwd = to > from;
    let old;
    try {
      old = ghost(v, r.top);
      v.style.visibility = "hidden";
    } catch (e) {
      drop();
      return;
    }
    requestAnimationFrame(function() {
      try {
        const v2 = document.getElementById("view");
        if (!v2) {
          drop();
          return;
        }
        const nw = ghost(v2, v2.getBoundingClientRect().top);
        nw.style.transform = "translate3d(" + (fwd ? "-100%" : "100%") + ",0,0)";
        v2.style.visibility = "";
        void nw.offsetWidth;
        old.style.transition = "transform " + D + "ms " + EASE;
        nw.style.transition = "transform " + D + "ms " + EASE;
        old.style.transform = "translate3d(" + (fwd ? "100%" : "-100%") + ",0,0)";
        nw.style.transform = "translate3d(0,0,0)";
        timer = setTimeout(drop, D + 80);
      } catch (e) {
        drop();
      }
    });
  }
  document.addEventListener("click", function(e) {
    const t = e.target && e.target.closest ? e.target.closest(".tabs button") : null;
    if (!t || !(t.id in IDX)) return;
    const cur = document.querySelector(".tabs button.on");
    const fi = cur ? IDX[cur.id] : void 0, ti = IDX[t.id];
    if (fi === void 0 || ti === void 0 || fi === ti) return;
    if (RM) return;
    slide(fi, ti);
  }, true);
})();
