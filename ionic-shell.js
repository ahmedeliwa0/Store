(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn2, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
    } catch (e3) {
      throw err = [e3], e3;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@ionic/core/components/p-D5PHz5l0.js
  function w(t9, n6, e3) {
    const o5 = "undefined" != typeof HTMLElement ? HTMLElement.prototype : null;
    for (; t9 && t9 !== o5; ) {
      const o6 = Object.getOwnPropertyDescriptor(t9, n6);
      if (o6 && (!e3 || o6.get)) return o6;
      t9 = Object.getPrototypeOf(t9);
    }
  }
  function K(t9) {
    const n6 = { mode: "open" };
    n6.delegatesFocus = !!(16 & t9.i);
    const e3 = this.attachShadow(n6);
    void 0 === j && (j = null), j && (F ? e3.adoptedStyleSheets.push(j) : e3.adoptedStyleSheets = [...e3.adoptedStyleSheets, j]);
  }
  function tt(t9, n6, e3) {
    let o5, s8 = 0, l6 = [];
    for (; s8 < t9.length; s8++) {
      if (o5 = t9[s8], o5["s-sr"] && (!n6 || o5["s-hn"] === n6) && (void 0 === e3 || st(o5) === e3) && (l6.push(o5), void 0 !== e3)) return l6;
      if (l6 = [...l6, ...tt(Ct(o5, "childNodes"), n6, e3)], void 0 !== e3 && l6.length) return l6;
    }
    return l6;
  }
  function lt(t9) {
    if (t9.assignedElements || t9.assignedNodes || !t9["s-sr"]) return;
    const n6 = (n7) => function(t10) {
      const e3 = [], o5 = this["s-sn"];
      (null == t10 ? void 0 : t10.flatten) && console.error("\n          Flattening is not supported for Stencil non-shadow slots.\n          You can use `.childNodes` to nested slot fallback content.\n          If you have a particular use case, please open an issue on the Stencil repo.\n        ");
      const s8 = this["s-cr"].parentElement;
      return (s8.__childNodes ? s8.childNodes : X(s8.childNodes)).forEach(((t11) => {
        o5 === st(t11) && e3.push(t11);
      })), n7 ? e3.filter(((t11) => 1 === t11.nodeType)) : e3;
    }.bind(t9);
    t9.assignedElements = n6(true), t9.assignedNodes = n6(false);
  }
  function it(t9) {
    t9.dispatchEvent(new CustomEvent("slotchange", { bubbles: false, cancelable: false, composed: false }));
  }
  function rt(t9, n6) {
    var e3;
    if (!(n6 = n6 || (null == (e3 = t9["s-ol"]) ? void 0 : e3.parentElement))) return { slotNode: null, slotName: "" };
    const o5 = t9["s-sn"] = st(t9) || "";
    return { slotNode: tt(Ct(n6, "childNodes"), n6.tagName, o5)[0], slotName: o5 };
  }
  function kt(t9, n6) {
    if (!globalThis.Node || !globalThis.Element) return;
    let e3;
    xt.includes(t9) ? e3 = Object.getOwnPropertyDescriptor(Element.prototype, t9) : Et.includes(t9) && (e3 = Object.getOwnPropertyDescriptor(Node.prototype, t9)), e3 || (e3 = Object.getOwnPropertyDescriptor(n6, t9)), e3 && Object.defineProperty(n6, "__" + t9, e3);
  }
  function Ct(t9, n6) {
    if ("__" + n6 in t9) {
      const e3 = t9["__" + n6];
      return "function" != typeof e3 ? e3 : e3.bind(t9);
    }
    return "function" != typeof t9[n6] ? t9[n6] : t9[n6].bind(t9);
  }
  function Pt(t9, n6, e3, o5, s8, l6, i5, r8, c5) {
    o5["s-sr"] = true, e3.S = t9 || null, e3.N = "slot";
    const u5 = (null == s8 ? void 0 : s8.k) ? s8.k["s-id"] || s8.k.getAttribute("s-id") : "";
    if (r8 && L.document) {
      const l7 = e3.k = L.document.createElement(e3.N);
      e3.S && e3.k.setAttribute("name", t9), s8.k.shadowRoot && u5 && u5 !== e3.C ? Ct(s8.k, "insertBefore")(l7, Ct(s8.k, "children")[0]) : Ct(Ct(o5, "parentNode"), "insertBefore")(l7, o5), qt(c5, n6, t9, o5, e3.C), o5.remove(), "0" === e3.I && (r8[e3.T] = e3.k);
    } else {
      const l7 = e3.k, i6 = u5 && u5 !== e3.C && s8.k.shadowRoot;
      qt(c5, n6, t9, o5, i6 ? u5 : e3.C), lt(o5), i6 && s8.k.insertBefore(l7, s8.k.children[0]);
    }
    l6.push(e3), i5.push(e3), s8.j || (s8.j = []), s8.j[e3.T] = e3;
  }
  function hn(t9) {
    return t9.includes("ref") ? [...t9.filter(((t10) => "ref" !== t10)), "ref"] : t9;
  }
  function Ln(t9, n6, e3, o5) {
    var s8, l6;
    let i5;
    if (t9 && "string" == typeof n6["s-sn"] && n6["s-sr"] && t9.parentNode && t9.parentNode["s-sc"] && (i5 = n6["s-si"] || t9.parentNode["s-sc"])) {
      const t10 = n6["s-sn"], r8 = n6["s-hn"];
      if (null == (s8 = e3.classList) || s8.add(i5 + "-s"), o5 && (null == (l6 = o5.classList) ? void 0 : l6.contains(i5 + "-s"))) {
        let n7 = (o5.__childNodes || o5.childNodes)[0], e4 = false;
        for (; n7; ) {
          if (n7["s-sn"] !== t10 && n7["s-hn"] === r8 && n7["s-sr"]) {
            e4 = true;
            break;
          }
          n7 = n7.nextSibling;
        }
        e4 || o5.classList.remove(i5 + "-s");
      }
    }
  }
  function re(t9) {
    return t9;
  }
  var t, n, e, u, f, a, d, h, p, b, $, g, m, y, j, O, S, N, x, E, k, C, M, I, T, L, A, R, B, _, F, U, D, H, W, V, P, q, z, J, Y, Q, X, nt, et, ot, st, ct, ut, ft, at, dt, ht, vt, pt, bt, $t, gt, mt, yt, wt, jt, Ot, St, Nt, xt, Et, Mt, It, Tt, Lt, At, Rt, Bt, _t, Ft, Ut, Dt, Ht, Wt, Vt, qt, zt, Yt, Gt, Zt, Kt, Qt, Xt, tn, nn, en, on, sn, ln, rn, cn, un, fn, an, dn, vn, pn, bn, $n, gn, mn, yn, wn, jn, On, Sn, Nn, xn, En, kn, Cn, Mn, In, Tn, An, Rn, Bn, _n, Fn, Un, Dn, Hn, Wn, Vn, Pn, qn, zn, Jn, Yn, Gn, Zn, Kn, Xn, te, ne, ee;
  var init_p_D5PHz5l0 = __esm({
    "node_modules/@ionic/core/components/p-D5PHz5l0.js"() {
      t = "hydrated";
      n = class {
        constructor() {
          this.m = /* @__PURE__ */ new Map();
        }
        reset(t9) {
          this.m = new Map(Object.entries(t9));
        }
        get(t9, n6) {
          const e3 = this.m.get(t9);
          return void 0 !== e3 ? e3 : n6;
        }
        getBoolean(t9, n6 = false) {
          const e3 = this.m.get(t9);
          return void 0 === e3 ? n6 : "string" == typeof e3 ? "true" === e3 : !!e3;
        }
        getNumber(t9, n6) {
          const e3 = parseFloat(this.m.get(t9));
          return isNaN(e3) ? void 0 !== n6 ? n6 : NaN : e3;
        }
        set(t9, n6) {
          this.m.set(t9, n6);
        }
      };
      e = new n();
      !(function(t9) {
        t9.OFF = "OFF", t9.ERROR = "ERROR", t9.WARN = "WARN", t9.DEBUG = "DEBUG";
      })(u || (u = {}));
      f = { [u.OFF]: 0, [u.ERROR]: 1, [u.WARN]: 2, [u.DEBUG]: 3 };
      a = (t9) => {
        const n6 = String(e.get("logLevel", u.WARN)).toUpperCase();
        return f[n6] >= f[t9];
      };
      d = (t9, ...n6) => {
        if (a(u.WARN)) return console.warn(`[Ionic Warning]: ${t9}`, ...n6);
      };
      h = (t9, ...n6) => {
        if (a(u.ERROR)) return console.error(`[Ionic Error]: ${t9}`, ...n6);
      };
      p = { isBrowser: true };
      b = ((t9) => (t9.Undefined = "undefined", t9.Null = "null", t9.String = "string", t9.Number = "number", t9.SpecialNumber = "number", t9.Boolean = "boolean", t9.BigInt = "bigint", t9))(b || {});
      $ = ((t9) => (t9.Array = "array", t9.Date = "date", t9.Map = "map", t9.Object = "object", t9.RegularExpression = "regexp", t9.Set = "set", t9.Channel = "channel", t9.Symbol = "symbol", t9))($ || {});
      g = "type";
      m = "value";
      y = "serialized:";
      O = (t9, n6) => {
        var e3;
        Object.entries(null != (e3 = n6.o.t) ? e3 : {}).map((([e4, [o5]]) => {
          if (31 & o5 || 32 & o5) {
            const o6 = t9[e4], s8 = w(Object.getPrototypeOf(t9), e4, true) || Object.getOwnPropertyDescriptor(t9, e4);
            s8 && Object.defineProperty(t9, e4, { get() {
              return s8.get.call(this);
            }, set(t10) {
              s8.set.call(this, t10);
            }, configurable: true, enumerable: true }), n6.l.has(e4) ? t9[e4] = n6.l.get(e4) : void 0 !== o6 && (t9[e4] = o6);
          }
        }));
      };
      S = (t9) => {
        if (t9.__stencil__getHostRef) return t9.__stencil__getHostRef();
      };
      N = (t9, n6) => n6 in t9;
      x = (t9, n6) => (0, console.error)(t9, n6);
      E = /* @__PURE__ */ new Map();
      k = [];
      C = "s-id";
      M = "sty-id";
      I = "c-id";
      T = "http://www.w3.org/1999/xlink";
      L = "undefined" != typeof window ? window : {};
      A = L.HTMLElement || class {
      };
      R = { i: 0, u: "", jmp: (t9) => t9(), raf: (t9) => requestAnimationFrame(t9), ael: (t9, n6, e3, o5) => t9.addEventListener(n6, e3, o5), rel: (t9, n6, e3, o5) => t9.removeEventListener(n6, e3, o5), ce: (t9, n6) => new CustomEvent(t9, n6) };
      B = (() => {
        var t9;
        let n6 = false;
        try {
          null == (t9 = L.document) || t9.addEventListener("e", null, Object.defineProperty({}, "passive", { get() {
            n6 = true;
          } }));
        } catch (t10) {
        }
        return n6;
      })();
      _ = (() => {
        try {
          return !!L.document.adoptedStyleSheets && (new CSSStyleSheet(), "function" == typeof new CSSStyleSheet().replaceSync);
        } catch (t9) {
        }
        return false;
      })();
      F = !!_ && (() => !!L.document && Object.getOwnPropertyDescriptor(L.document.adoptedStyleSheets, "length").writable)();
      U = false;
      D = [];
      H = [];
      W = () => {
        var t9;
        return (null == (t9 = L.document) ? void 0 : t9.hidden) ? setTimeout(q, 16) : R.raf(q);
      };
      V = (t9, n6) => (e3) => {
        t9.push(e3), U || (U = true, n6 && 4 & R.i ? z(q) : W());
      };
      P = (t9) => {
        for (let n6 = 0; n6 < t9.length; n6++) try {
          t9[n6](performance.now());
        } catch (t10) {
          x(t10);
        }
        t9.length = 0;
      };
      q = () => {
        P(D), P(H), (U = D.length > 0) && W();
      };
      z = (t9) => Promise.resolve(void 0).then(t9);
      J = V(D, false);
      Y = V(H, true);
      Q = (t9) => {
        const n6 = Ct(t9, "childNodes");
        t9.tagName && t9.tagName.includes("-") && t9["s-cr"] && "SLOT-FB" !== t9.tagName && tt(n6, t9.tagName).forEach(((t10) => {
          1 === t10.nodeType && "SLOT-FB" === t10.tagName && (t10.hidden = !!nt(t10, st(t10), false).length);
        }));
        let e3 = 0;
        for (e3 = 0; e3 < n6.length; e3++) {
          const t10 = n6[e3];
          1 === t10.nodeType && Ct(t10, "childNodes").length && Q(t10);
        }
      };
      X = (t9) => {
        const n6 = [];
        for (let e3 = 0; e3 < t9.length; e3++) {
          const o5 = t9[e3]["s-nr"] || void 0;
          o5 && o5.isConnected && n6.push(o5);
        }
        return n6;
      };
      nt = (t9, n6, e3 = true) => {
        const o5 = [];
        (e3 && t9["s-sr"] || !t9["s-sr"]) && o5.push(t9);
        let s8 = t9;
        for (; s8 = s8.nextSibling; ) st(s8) !== n6 || !e3 && s8["s-sr"] || o5.push(s8);
        return o5;
      };
      et = (t9, n6) => 1 === t9.nodeType ? null === t9.getAttribute("slot") && "" === n6 || t9.getAttribute("slot") === n6 : t9["s-sn"] === n6 || "" === n6;
      ot = (t9, n6, e3, o5) => {
        if (t9["s-ol"] && t9["s-ol"].isConnected) return;
        const s8 = document.createTextNode("");
        if (s8["s-nr"] = t9, !n6["s-cr"] || !n6["s-cr"].parentNode) return;
        const l6 = n6["s-cr"].parentNode, i5 = Ct(l6, e3 ? "prepend" : "appendChild");
        if (void 0 !== o5) {
          s8["s-oo"] = o5;
          const t10 = Ct(l6, "childNodes"), n7 = [s8];
          t10.forEach(((t11) => {
            t11["s-nr"] && n7.push(t11);
          })), n7.sort(((t11, n8) => !t11["s-oo"] || t11["s-oo"] < (n8["s-oo"] || 0) ? -1 : !n8["s-oo"] || n8["s-oo"] < t11["s-oo"] ? 1 : 0)), n7.forEach(((t11) => i5.call(l6, t11)));
        } else i5.call(l6, s8);
        t9["s-ol"] = s8, t9["s-sh"] = n6["s-hn"];
      };
      st = (t9) => "string" == typeof t9["s-sn"] ? t9["s-sn"] : 1 === t9.nodeType && t9.getAttribute("slot") || void 0;
      ct = (t9) => {
        if (t9.__cloneNode) return;
        const n6 = t9.__cloneNode = t9.cloneNode;
        t9.cloneNode = function(t10) {
          const e3 = this.shadowRoot && true, o5 = n6.call(this, !!e3 && t10);
          if (!e3 && t10) {
            let t11, n7, e4 = 0;
            const s8 = ["s-id", "s-cr", "s-lr", "s-rc", "s-sc", "s-p", "s-cn", "s-sr", "s-sn", "s-hn", "s-ol", "s-nr", "s-si", "s-rf", "s-scs"], l6 = this.__childNodes || this.childNodes;
            for (; e4 < l6.length; e4++) t11 = l6[e4]["s-nr"], n7 = s8.every(((t12) => !l6[e4][t12])), t11 && (o5.__appendChild ? o5.__appendChild(t11.cloneNode(true)) : o5.appendChild(t11.cloneNode(true))), n7 && o5.appendChild(l6[e4].cloneNode(true));
          }
          return o5;
        };
      };
      ut = (t9) => {
        t9.__appendChild || (t9.__appendChild = t9.appendChild, t9.appendChild = function(t10) {
          const { slotName: n6, slotNode: e3 } = rt(t10, this);
          if (e3) {
            ot(t10, e3);
            const o5 = nt(e3, n6), s8 = o5[o5.length - 1], l6 = o5.every(((t11) => t11["s-sr"])), i5 = Ct(s8, "parentNode"), r8 = Ct(i5, "insertBefore")(t10, s8.nextSibling);
            return it(e3), l6 && Q(this), r8;
          }
          return this.__appendChild(t10);
        });
      };
      ft = (t9) => {
        t9.__removeChild || (t9.__removeChild = t9.removeChild, t9.removeChild = function(t10) {
          return t10 && void 0 !== t10["s-sn"] && tt(this.__childNodes || this.childNodes, this.tagName, t10["s-sn"])[0] && t10.isConnected ? (t10.remove(), void Q(this)) : this.__removeChild(t10);
        });
      };
      at = (t9) => {
        t9.__prepend || (t9.__prepend = t9.prepend, t9.prepend = function(...n6) {
          n6.forEach(((n7) => {
            "string" == typeof n7 && (n7 = this.ownerDocument.createTextNode(n7));
            const e3 = (n7["s-sn"] = st(n7)) || "", o5 = tt(Ct(this, "childNodes"), this.tagName, e3)[0];
            if (o5) {
              ot(n7, o5, true);
              const t10 = nt(o5, e3)[0], s8 = Ct(t10, "parentNode"), l6 = Ct(s8, "insertBefore")(n7, Ct(t10, "nextSibling"));
              return it(o5), l6;
            }
            return 1 === n7.nodeType && n7.getAttribute("slot") && (n7.hidden = true), t9.__prepend.call(this, n7);
          }));
        });
      };
      dt = (t9) => {
        t9.__append || (t9.__append = t9.append, t9.append = function(...t10) {
          t10.forEach(((t11) => {
            "string" == typeof t11 && (t11 = this.ownerDocument.createTextNode(t11)), this.appendChild(t11);
          }));
        });
      };
      ht = (t9) => {
        if (t9.__insertAdjacentHTML) return;
        const n6 = t9.insertAdjacentHTML;
        t9.insertAdjacentHTML = function(t10, e3) {
          if ("afterbegin" !== t10 && "beforeend" !== t10) return n6.call(this, t10, e3);
          const o5 = this.ownerDocument.createElement("_");
          let s8;
          if (o5.innerHTML = e3, "afterbegin" === t10) for (; s8 = o5.firstChild; ) this.prepend(s8);
          else if ("beforeend" === t10) for (; s8 = o5.firstChild; ) this.append(s8);
        };
      };
      vt = (t9) => {
        if (t9.__insertAdjacentText) return;
        const n6 = t9.__insertAdjacentText = t9.insertAdjacentText;
        t9.insertAdjacentText = function(t10, e3) {
          "afterbegin" === t10 ? this.prepend(this.ownerDocument.createTextNode(String(e3))) : "beforeend" === t10 ? this.append(this.ownerDocument.createTextNode(String(e3))) : n6.call(this, t10, e3);
        };
      };
      pt = (t9) => {
        t9.__insertBefore || t9.__insertBefore || (t9.__insertBefore = t9.insertBefore, t9.insertBefore = function(t10, n6) {
          const { slotName: e3, slotNode: o5 } = rt(t10, this);
          if (o5) {
            if (null === n6) return this.appendChild(t10), t10;
            if ((this.__childNodes ? this.childNodes : X(this.childNodes)).includes(n6)) {
              if (e3 !== n6["s-sn"]) this.appendChild(t10);
              else {
                ot(t10, o5);
                const e4 = Ct(n6, "parentNode");
                Ct(e4, "insertBefore")(t10, n6), it(o5);
              }
              return t10;
            }
          }
          const s8 = null == n6 ? void 0 : n6.__parentNode;
          return s8 && !this.isSameNode(s8) ? this.appendChild(t10) : this.__insertBefore(t10, n6);
        });
      };
      bt = (t9) => {
        if (t9.__insertAdjacentElement) return;
        const n6 = t9.insertAdjacentElement;
        t9.insertAdjacentElement = function(t10, e3) {
          return "afterbegin" !== t10 && "beforeend" !== t10 ? n6.call(this, t10, e3) : "afterbegin" === t10 ? (this.prepend(e3), e3) : "beforeend" === t10 ? (this.append(e3), e3) : e3;
        };
      };
      $t = (t9) => {
        kt("textContent", t9), Object.defineProperty(t9, "textContent", { get: function() {
          let t10 = "";
          return (this.__childNodes ? this.childNodes : X(this.childNodes)).forEach(((n6) => t10 += n6.textContent || "")), t10;
        }, set: function(t10) {
          mt(this), null != t10 && "" !== t10 && this.append(this.ownerDocument.createTextNode(String(t10)));
        } });
      };
      gt = (t9) => {
        if (!globalThis.HTMLElement) return;
        const n6 = (n7, e3, o5) => {
          var s8;
          const l6 = null == (s8 = Object.getOwnPropertyDescriptor(n7, e3)) ? void 0 : s8.get;
          l6 && Object.defineProperty(t9, e3, { get: l6, set: function(t10) {
            mt(this), Array.from(Ct(this, "childNodes")).forEach(((t11) => {
              t11["s-cn"] || t11["s-nr"] || t11["s-hn"] === this.tagName || t11.remove();
            })), o5(this, null != t10 ? t10 : "");
          } });
        };
        n6(Element.prototype, "innerHTML", ((t10, n7) => t10.insertAdjacentHTML("beforeend", n7))), n6(HTMLElement.prototype, "innerText", ((t10, n7) => t10.append(n7)));
      };
      mt = (t9) => {
        (t9.__childNodes ? t9.childNodes : X(t9.childNodes)).forEach(((t10) => {
          t10["s-ol"] && t10["s-ol"].remove(), t10.remove();
        }));
      };
      yt = (t9) => {
        class n6 extends Array {
          item(t10) {
            return this[t10];
          }
        }
        kt("children", t9), Object.defineProperty(t9, "children", { get() {
          return this.childNodes.filter(((t10) => 1 === t10.nodeType));
        } }), Object.defineProperty(t9, "childElementCount", { get() {
          return this.children.length;
        } }), kt("firstChild", t9), Object.defineProperty(t9, "firstChild", { get() {
          return this.childNodes[0] || null;
        } }), kt("lastChild", t9), Object.defineProperty(t9, "lastChild", { get() {
          return this.childNodes[this.childNodes.length - 1] || null;
        } }), kt("childNodes", t9), Object.defineProperty(t9, "childNodes", { get() {
          const t10 = new n6();
          return t10.push(...X(this.__childNodes)), t10;
        } });
      };
      wt = (t9) => {
        t9 && !t9.__nextSibling && (kt("nextSibling", t9), Object.defineProperty(t9, "nextSibling", { get: function() {
          var t10;
          const n6 = null == (t10 = this["s-ol"]) ? void 0 : t10.parentNode.childNodes, e3 = null == n6 ? void 0 : n6.indexOf(this);
          return n6 && e3 > -1 ? n6[e3 + 1] || null : this.__nextSibling;
        } }));
      };
      jt = (t9) => {
        t9 && !t9.__nextElementSibling && (kt("nextElementSibling", t9), Object.defineProperty(t9, "nextElementSibling", { get: function() {
          var t10;
          const n6 = null == (t10 = this["s-ol"]) ? void 0 : t10.parentNode.children, e3 = null == n6 ? void 0 : n6.indexOf(this);
          return n6 && e3 > -1 ? n6[e3 + 1] || null : this.__nextElementSibling;
        } }));
      };
      Ot = (t9) => {
        t9 && !t9.__previousSibling && (kt("previousSibling", t9), Object.defineProperty(t9, "previousSibling", { get: function() {
          var t10;
          const n6 = null == (t10 = this["s-ol"]) ? void 0 : t10.parentNode.childNodes, e3 = null == n6 ? void 0 : n6.indexOf(this);
          return n6 && e3 > -1 ? n6[e3 - 1] || null : this.__previousSibling;
        } }));
      };
      St = (t9) => {
        t9 && !t9.__previousElementSibling && (kt("previousElementSibling", t9), Object.defineProperty(t9, "previousElementSibling", { get: function() {
          var t10;
          const n6 = null == (t10 = this["s-ol"]) ? void 0 : t10.parentNode.children, e3 = null == n6 ? void 0 : n6.indexOf(this);
          return n6 && e3 > -1 ? n6[e3 - 1] || null : this.__previousElementSibling;
        } }));
      };
      Nt = (t9) => {
        t9 && !t9.__parentNode && (kt("parentNode", t9), Object.defineProperty(t9, "parentNode", { get: function() {
          var t10;
          return (null == (t10 = this["s-ol"]) ? void 0 : t10.parentNode) || this.__parentNode;
        }, set: function(t10) {
          this.__parentNode = t10;
        } }));
      };
      xt = ["children", "nextElementSibling", "previousElementSibling"];
      Et = ["childNodes", "firstChild", "lastChild", "nextSibling", "previousSibling", "textContent", "parentNode"];
      Mt = /* @__PURE__ */ new WeakMap();
      It = (t9, n6, e3) => {
        let o5 = E.get(t9);
        _ && e3 ? (o5 = o5 || new CSSStyleSheet(), "string" == typeof o5 ? o5 = n6 : o5.replaceSync(n6)) : o5 = n6, E.set(t9, o5);
      };
      Tt = (t9, n6, e3) => {
        var o5, s8, l6;
        const i5 = Lt(n6, e3), r8 = E.get(i5);
        if (!L.document) return i5;
        if (t9 = 11 === t9.nodeType ? t9 : L.document, r8) if ("string" == typeof r8) {
          let e4, l7 = Mt.get(t9 = t9.head || t9);
          if (l7 || Mt.set(t9, l7 = /* @__PURE__ */ new Set()), t9.querySelector(`[${M}="${i5}"]`)) l7.add(i5);
          else if (!l7.has(i5)) {
            e4 = L.document.createElement("style"), e4.textContent = r8;
            const c5 = null != (o5 = R.h) ? o5 : (function() {
              var t10, n7, e5;
              return null != (e5 = null == (n7 = null == (t10 = L.document.head) ? void 0 : t10.querySelector('meta[name="csp-nonce"]')) ? void 0 : n7.getAttribute("content")) ? e5 : void 0;
            })();
            if (null != c5 && e4.setAttribute("nonce", c5), !(1 & n6.i)) if ("HEAD" === t9.nodeName) {
              const n7 = t9.querySelectorAll("link[rel=preconnect]"), o6 = n7.length > 0 ? n7[n7.length - 1].nextSibling : t9.querySelector("style");
              t9.insertBefore(e4, (null == o6 ? void 0 : o6.parentNode) === t9 ? o6 : null);
            } else if ("host" in t9) if (_) {
              const n7 = new (null != (s8 = t9.defaultView) ? s8 : t9.ownerDocument.defaultView).CSSStyleSheet();
              n7.replaceSync(r8), F ? t9.adoptedStyleSheets.unshift(n7) : t9.adoptedStyleSheets = [n7, ...t9.adoptedStyleSheets];
            } else {
              const n7 = t9.querySelector("style");
              n7 ? n7.textContent = r8 + n7.textContent : t9.prepend(e4);
            }
            else t9.append(e4);
            1 & n6.i && t9.insertBefore(e4, null), 4 & n6.i && (e4.textContent += "slot-fb{display:contents}slot-fb[hidden]{display:none}"), l7 && l7.add(i5);
          }
        } else {
          let n7 = Mt.get(t9);
          if (n7 || Mt.set(t9, n7 = /* @__PURE__ */ new Set()), !n7.has(i5)) {
            const e4 = null != (l6 = t9.defaultView) ? l6 : t9.ownerDocument.defaultView;
            let o6;
            if (r8.constructor === e4.CSSStyleSheet) o6 = r8;
            else {
              o6 = new e4.CSSStyleSheet();
              for (let t10 = 0; t10 < r8.cssRules.length; t10++) o6.insertRule(r8.cssRules[t10].cssText, t10);
            }
            if (F ? t9.adoptedStyleSheets.push(o6) : t9.adoptedStyleSheets = [...t9.adoptedStyleSheets, o6], n7.add(i5), "host" in t9) {
              const n8 = t9.querySelector(`[${M}="${i5}"]`);
              n8 && Y((() => n8.remove()));
            }
          }
        }
        return i5;
      };
      Lt = (t9, n6) => "sc-" + (n6 && 32 & t9.i ? t9.v + "-" + n6 : t9.v);
      At = (t9) => "object" == (t9 = typeof t9) || "function" === t9;
      Rt = (t9, n6, ...e3) => {
        let o5 = null, s8 = null, l6 = null, i5 = false, r8 = false;
        const c5 = [], u5 = (n7) => {
          for (let e4 = 0; e4 < n7.length; e4++) if (o5 = n7[e4], Array.isArray(o5)) u5(o5);
          else if (null != o5 && "boolean" != typeof o5) {
            if (i5 = "function" != typeof t9 && !At(o5)) o5 = String(o5);
            else if ("function" != typeof t9 && void 0 === o5.i) {
              x("Invalid vNode child");
              continue;
            }
            i5 && r8 ? c5[c5.length - 1].p += o5 : c5.push(i5 ? Bt(null, o5) : o5), r8 = i5;
          }
        };
        if (u5(e3), n6) {
          n6.key && (s8 = n6.key), n6.name && (l6 = n6.name);
          {
            const t10 = n6.className || n6.class;
            t10 && (n6.class = "object" != typeof t10 ? t10 : Object.keys(t10).filter(((n7) => t10[n7])).join(" "));
          }
        }
        if ("function" == typeof t9) return t9(null === n6 ? {} : n6, c5, Ft);
        const f6 = Bt(t9, null);
        return f6.$ = n6, c5.length > 0 && (f6.j = c5), f6.O = s8, f6.S = l6, f6;
      };
      Bt = (t9, n6) => ({ i: 0, N: t9, p: null != n6 ? n6 : null, k: null, j: null, $: null, O: null, S: null });
      _t = {};
      Ft = { forEach: (t9, n6) => t9.map(Ut).forEach(n6), map: (t9, n6) => t9.map(Ut).map(n6).map(Dt) };
      Ut = (t9) => ({ vattrs: t9.$, vchildren: t9.j, vkey: t9.O, vname: t9.S, vtag: t9.N, vtext: t9.p });
      Dt = (t9) => {
        if ("function" == typeof t9.vtag) {
          const n7 = { ...t9.vattrs };
          return t9.vkey && (n7.key = t9.vkey), t9.vname && (n7.name = t9.vname), Rt(t9.vtag, n7, ...t9.vchildren || []);
        }
        const n6 = Bt(t9.vtag, t9.vtext);
        return n6.$ = t9.vattrs, n6.j = t9.vchildren, n6.O = t9.vkey, n6.S = t9.vname, n6;
      };
      Ht = (t9, n6, e3, o5, s8, l6, i5, r8 = []) => {
        let c5, u5, f6, a5;
        const d6 = s8["s-sc"];
        if (1 === l6.nodeType) {
          if (c5 = l6.getAttribute(I), c5 && l6 !== s8 && (u5 = c5.split("."), u5[0] === i5 || "0" === u5[0])) {
            f6 = Vt({ i: 0, C: u5[0], M: u5[1], I: u5[2], T: u5[3], N: l6.tagName.toLowerCase(), k: l6, $: { class: l6.className || "" } }), n6.push(f6), l6.removeAttribute(I), t9.j || (t9.j = []), d6 && u5[0] === i5 && (l6["s-si"] = d6, f6.$.class += " " + d6);
            const s9 = f6.k.getAttribute("s-sn");
            "string" == typeof s9 && ("slot-fb" === f6.N && (Pt(s9, u5[2], f6, l6, t9, n6, e3, o5, r8), d6 && l6.classList.add(d6)), f6.k["s-sn"] = s9, f6.k.removeAttribute("s-sn")), void 0 !== f6.T && (t9.j[f6.T] = f6), t9 = f6, o5 && "0" === f6.I && (o5[f6.T] = f6.k);
          }
          if (l6.shadowRoot) for (a5 = l6.shadowRoot.childNodes.length - 1; a5 >= 0; a5--) Ht(t9, n6, e3, o5, s8, l6.shadowRoot.childNodes[a5], i5, r8);
          const h6 = l6.__childNodes || l6.childNodes;
          for (a5 = h6.length - 1; a5 >= 0; a5--) Ht(t9, n6, e3, o5, s8, h6[a5], i5, r8);
        } else if (8 === l6.nodeType) u5 = l6.nodeValue.split("."), (u5[1] === i5 || "0" === u5[1]) && (c5 = u5[0], f6 = Vt({ C: u5[1], M: u5[2], I: u5[3], T: u5[4] || "0", k: l6, $: null, j: null, O: null, S: null, N: null, p: null }), "t" === c5 ? (f6.k = zt(l6, 3), f6.k && 3 === f6.k.nodeType && (f6.p = f6.k.textContent, n6.push(f6), l6.remove(), i5 === f6.C && (t9.j || (t9.j = []), t9.j[f6.T] = f6), o5 && "0" === f6.I && (o5[f6.T] = f6.k))) : "c" === c5 ? (f6.k = zt(l6, 8), f6.k && 8 === f6.k.nodeType && (n6.push(f6), l6.remove())) : f6.C === i5 && ("s" === c5 ? Pt(l6["s-sn"] = u5[5] || "", u5[2], f6, l6, t9, n6, e3, o5, r8) : "r" === c5 && (o5 ? l6.remove() : (s8["s-cr"] = l6, l6["s-cn"] = true))));
        else if (t9 && "style" === t9.N) {
          const n7 = Bt(null, l6.textContent);
          n7.k = l6, n7.T = "0", t9.j = [n7];
        }
        return t9;
      };
      Wt = (t9, n6) => {
        if (1 === t9.nodeType) {
          const e3 = t9[C] || t9.getAttribute(C);
          e3 && n6.set(e3, t9);
          let o5 = 0;
          if (t9.shadowRoot) for (; o5 < t9.shadowRoot.childNodes.length; o5++) Wt(t9.shadowRoot.childNodes[o5], n6);
          const s8 = t9.__childNodes || t9.childNodes;
          for (o5 = 0; o5 < s8.length; o5++) Wt(s8[o5], n6);
        } else if (8 === t9.nodeType) {
          const e3 = t9.nodeValue.split(".");
          "o" === e3[0] && (n6.set(e3[1] + "." + e3[2], t9), t9.nodeValue = "", t9["s-en"] = e3[3]);
        }
      };
      Vt = (t9) => ({ i: 0, C: null, M: null, I: null, T: "0", k: null, $: null, j: null, O: null, S: null, N: null, p: null, ...t9 });
      qt = (t9, n6, e3, o5, s8) => {
        var l6, i5;
        let r8 = o5.nextSibling;
        if (t9[n6] = t9[n6] || [], r8 && !(null == (l6 = r8.nodeValue) ? void 0 : l6.startsWith("s."))) do {
          !r8 || (r8.getAttribute && r8.getAttribute("slot") || r8["s-sn"]) !== e3 && ("" !== e3 || r8["s-sn"] || r8.getAttribute && r8.getAttribute("slot") || 8 !== r8.nodeType && 3 !== r8.nodeType) || (r8["s-sn"] = e3, t9[n6].push({ slot: o5, node: r8, hostId: s8 })), r8 = null == r8 ? void 0 : r8.nextSibling;
        } while (r8 && !(null == (i5 = r8.nodeValue) ? void 0 : i5.startsWith("s.")));
      };
      zt = (t9, n6) => {
        let e3 = t9;
        do {
          e3 = e3.nextSibling;
        } while (e3 && (e3.nodeType !== n6 || !e3.nodeValue));
        return e3;
      };
      Yt = (t9) => {
        var n6;
        return null == (n6 = S(t9)) ? void 0 : n6.L;
      };
      Gt = (t9) => {
        if (!t9) return;
        const n6 = Object.keys(t9);
        if (0 === n6.length) return;
        let e3 = false;
        for (const o6 of n6) {
          if (e3) break;
          for (const n7 of t9[o6]) if ("string" == typeof n7) {
            e3 = true;
            break;
          }
        }
        if (!e3) return t9;
        const o5 = {};
        for (const e4 of n6) o5[e4] = t9[e4].map(((t10) => "string" == typeof t10 ? { [t10]: 0 } : t10));
        return o5;
      };
      Zt = class t2 {
        static fromLocalValue(n6) {
          const e3 = n6[g], o5 = m in n6 ? n6[m] : void 0;
          switch (e3) {
            case "string":
            case "boolean":
              return o5;
            case "bigint":
              return BigInt(o5);
            case "undefined":
              return;
            case "null":
              return null;
            case "number":
              return "NaN" === o5 ? NaN : "-0" === o5 ? -0 : "Infinity" === o5 ? 1 / 0 : "-Infinity" === o5 ? -1 / 0 : o5;
            case "array":
              return o5.map(((n8) => t2.fromLocalValue(n8)));
            case "date":
              return new Date(o5);
            case "map":
              const n7 = /* @__PURE__ */ new Map();
              for (const [e4, s9] of o5) {
                const o6 = "object" == typeof e4 && null !== e4 ? t2.fromLocalValue(e4) : e4, l7 = t2.fromLocalValue(s9);
                n7.set(o6, l7);
              }
              return n7;
            case "object":
              const s8 = {};
              for (const [n8, e4] of o5) s8[n8] = t2.fromLocalValue(e4);
              return s8;
            case "regexp":
              const { pattern: l6, flags: i5 } = o5;
              return new RegExp(l6, i5);
            case "set":
              const r8 = /* @__PURE__ */ new Set();
              for (const n8 of o5) r8.add(t2.fromLocalValue(n8));
              return r8;
            case "symbol":
              return Symbol(o5);
            default:
              throw new Error(`Unsupported type: ${e3}`);
          }
        }
        static fromLocalValueArray(n6) {
          return n6.map(((n7) => t2.fromLocalValue(n7)));
        }
        static isLocalValueObject(t9) {
          if ("object" != typeof t9 || null === t9) return false;
          if (!t9.hasOwnProperty(g)) return false;
          const n6 = t9[g];
          return !!Object.values({ ...b, ...$ }).includes(n6) && ("null" === n6 || "undefined" === n6 || t9.hasOwnProperty(m));
        }
      };
      tn = (t9, n6) => {
        return "string" == typeof t9 && t9.startsWith(y) ? t9 = "string" == typeof (e3 = t9) && e3.startsWith(y) ? Zt.fromLocalValue(JSON.parse((function(t10) {
          const n7 = atob(t10), e4 = new Uint8Array(n7.length);
          for (let t11 = 0; t11 < n7.length; t11++) e4[t11] = n7.charCodeAt(t11);
          return new TextDecoder().decode(e4);
        })(e3.slice(11)))) : e3 : null == t9 || At(t9) ? t9 : 4 & n6 ? "false" !== t9 && ("" === t9 || !!t9) : 2 & n6 ? "string" == typeof t9 ? parseFloat(t9) : "number" == typeof t9 ? t9 : NaN : 1 & n6 ? String(t9) : t9;
        var e3;
      };
      nn = (t9, n6, e3) => {
        const o5 = t9;
        return { emit: (t10) => en(o5, n6, { bubbles: !!(4 & e3), composed: !!(2 & e3), cancelable: !!(1 & e3), detail: t10 }) };
      };
      en = (t9, n6, e3) => {
        const o5 = R.ce(n6, e3);
        return t9.dispatchEvent(o5), o5;
      };
      on = (t9, n6, e3, o5, s8, l6, i5) => {
        if (e3 === o5) return;
        let r8 = N(t9, n6), c5 = n6.toLowerCase();
        if ("class" === n6) {
          const n7 = t9.classList, s9 = un(e3);
          let r9 = un(o5);
          if ((t9["s-si"] || t9["s-sc"]) && i5) {
            const e4 = t9["s-sc"] || t9["s-si"];
            r9.push(e4), s9.forEach(((t10) => {
              t10.startsWith(e4) && r9.push(t10);
            })), r9 = [...new Set(r9)].filter(((t10) => t10)), n7.add(...r9);
          } else {
            let e4 = s9.filter(((t10) => t10 && !r9.includes(t10)));
            if (i5 && !(4 & l6)) {
              const n8 = cn(t9);
              e4 = e4.filter(((t10) => !n8.includes(t10)));
            }
            n7.remove(...e4), n7.add(...r9.filter(((t10) => t10 && !s9.includes(t10))));
          }
        } else if ("style" === n6) {
          for (const n7 in e3) o5 && null != o5[n7] || (n7.includes("-") ? t9.style.removeProperty(n7) : t9.style[n7] = "");
          for (const n7 in o5) e3 && o5[n7] === e3[n7] || (n7.includes("-") ? t9.style.setProperty(n7, o5[n7]) : t9.style[n7] = o5[n7]);
        } else if ("key" === n6) ;
        else if ("ref" === n6) o5 && In(o5, t9);
        else if (t9.__lookupSetter__(n6) || "o" !== n6[0] || "n" !== n6[1]) {
          if ("a" === n6[0] && n6.startsWith("attr:")) {
            const e4 = n6.slice(5);
            let s9;
            {
              const n7 = S(t9);
              if (n7 && n7.o && n7.o.t) {
                const t10 = n7.o.t[e4];
                t10 && t10[1] && (s9 = t10[1]);
              }
            }
            return s9 || (s9 = e4.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()), void (null == o5 || false === o5 ? false === o5 && "" !== t9.getAttribute(s9) || t9.removeAttribute(s9) : t9.setAttribute(s9, true === o5 ? "" : o5));
          }
          if ("p" === n6[0] && n6.startsWith("prop:")) {
            const e4 = n6.slice(5);
            try {
              t9[e4] = o5;
            } catch (t10) {
            }
            return;
          }
          {
            const i6 = At(o5);
            if ((r8 || i6 && null !== o5) && !s8) try {
              if (t9.tagName.includes("-")) t9[n6] !== o5 && (t9[n6] = o5);
              else {
                const s9 = null == o5 ? "" : o5;
                "list" === n6 ? r8 = false : null != e3 && t9[n6] === s9 || ("function" == typeof t9.__lookupSetter__(n6) ? t9[n6] = s9 : t9.setAttribute(n6, s9));
              }
            } catch (t10) {
            }
            let u5 = false;
            c5 !== (c5 = c5.replace(/^xlink\:?/, "")) && (n6 = c5, u5 = true), null == o5 || false === o5 ? (false !== o5 || "" === t9.getAttribute(n6) || 4 & l6 && !ln(n6)) && (u5 ? t9.removeAttributeNS(T, n6) : t9.removeAttribute(n6)) : (!r8 || 4 & l6 || s8) && !i6 && 1 === t9.nodeType && (o5 = true === o5 ? "" : o5, u5 ? t9.setAttributeNS(T, n6, o5) : t9.setAttribute(n6, o5));
          }
        } else if (n6 = "-" === n6[2] ? n6.slice(3) : N(L, c5) ? c5.slice(2) : c5[2] + n6.slice(3), e3 || o5) {
          const s9 = n6.endsWith(fn);
          n6 = n6.replace(an, ""), e3 && R.rel(t9, n6, e3, s9), o5 && R.ael(t9, n6, o5, s9);
        }
      };
      sn = /* @__PURE__ */ new Set(["draggable", "contenteditable", "spellcheck"]);
      ln = (t9) => sn.has(t9) || t9.startsWith("aria-");
      rn = /\s/;
      cn = (n6) => {
        var e3, o5, s8;
        const l6 = S(n6);
        if (!(l6 && 2 & l6.i)) return [];
        const i5 = un(null == (o5 = null == (e3 = l6.A) ? void 0 : e3.$) ? void 0 : o5.class);
        return i5.push(null != (s8 = t) ? s8 : "hydrated"), i5;
      };
      un = (t9) => ("object" == typeof t9 && t9 && "baseVal" in t9 && (t9 = t9.baseVal), t9 && "string" == typeof t9 ? t9.split(rn) : []);
      fn = "Capture";
      an = new RegExp(fn + "$");
      dn = (t9, n6, e3, o5) => {
        const s8 = 11 === n6.k.nodeType && n6.k.host ? n6.k.host : n6.k, l6 = t9 && t9.$ || {}, i5 = n6.$ || {};
        for (const t10 of hn(Object.keys(l6))) t10 in i5 || on(s8, t10, l6[t10], void 0, e3, n6.i, o5);
        for (const t10 of hn(Object.keys(i5))) on(s8, t10, l6[t10], i5[t10], e3, n6.i, o5);
      };
      vn = false;
      pn = false;
      bn = false;
      $n = false;
      gn = [];
      mn = [];
      yn = (t9, n6, e3) => {
        var o5;
        const s8 = n6.j[e3];
        let l6, i5, r8, c5 = 0;
        if (vn || (bn = true, "slot" === s8.N && (s8.i |= s8.j ? 2 : 1)), null != s8.p) l6 = s8.k = L.document.createTextNode(s8.p);
        else if (1 & s8.i) l6 = s8.k = L.document.createTextNode(""), dn(null, s8, $n);
        else {
          if ($n || ($n = "svg" === s8.N), !L.document) throw new Error("You are trying to render a Stencil component in an environment that doesn't support the DOM.");
          if (l6 = s8.k = L.document.createElementNS($n ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml", !vn && 2 & s8.i ? "slot-fb" : s8.N), $n && "foreignObject" === s8.N && ($n = false), dn(null, s8, $n), null != (u5 = Kt) && void 0 !== u5 && l6["s-si"] !== Kt && l6.classList.add(l6["s-si"] = Kt), s8.j) {
            const n7 = "template" === s8.N ? l6.content : l6;
            for (c5 = 0; c5 < s8.j.length; ++c5) i5 = yn(t9, s8, c5), i5 && n7.appendChild(i5);
          }
          "svg" === s8.N ? $n = false : "foreignObject" === l6.tagName && ($n = true);
        }
        var u5;
        return l6["s-hn"] = Xt, 3 & s8.i && (l6["s-sr"] = true, l6["s-cr"] = Qt, l6["s-sn"] = s8.S || "", l6["s-rf"] = null == (o5 = s8.$) ? void 0 : o5.ref, lt(l6), r8 = t9 && t9.j && t9.j[e3], r8 && r8.N === s8.N && t9.k && wn(t9.k), Ln(Qt, l6, n6.k, null == t9 ? void 0 : t9.k)), l6;
      };
      wn = (t9) => {
        R.i |= 1;
        const n6 = t9.closest(Xt.toLowerCase());
        if (null != n6) {
          const e3 = Array.from(n6.__childNodes || n6.childNodes).find(((t10) => t10["s-cr"])), o5 = Array.from(t9.__childNodes || t9.childNodes);
          for (const t10 of e3 ? o5.reverse() : o5) null != t10["s-sh"] && (Tn(n6, t10, null != e3 ? e3 : null), t10["s-sh"] = void 0, bn = true);
        }
        R.i &= -2;
      };
      jn = (t9, n6) => {
        R.i |= 1;
        const e3 = Array.from(t9.__childNodes || t9.childNodes);
        if (t9["s-sr"]) {
          let n7 = t9;
          for (; n7 = n7.nextSibling; ) n7 && n7["s-sn"] === t9["s-sn"] && n7["s-sh"] === Xt && e3.push(n7);
        }
        for (let t10 = e3.length - 1; t10 >= 0; t10--) {
          const o5 = e3[t10];
          o5["s-hn"] !== Xt && o5["s-ol"] && (Tn(xn(o5).parentNode, o5, xn(o5)), o5["s-ol"].remove(), o5["s-ol"] = void 0, o5["s-sh"] = void 0, bn = true), n6 && jn(o5, n6);
        }
        R.i &= -2;
      };
      On = (t9, n6, e3, o5, s8, l6) => {
        let i5, r8 = t9["s-cr"] && t9["s-cr"].parentNode || t9;
        for (r8.shadowRoot && r8.tagName === Xt && (r8 = r8.shadowRoot), "template" === e3.N && (r8 = r8.content); s8 <= l6; ++s8) o5[s8] && (i5 = yn(null, e3, s8), i5 && (o5[s8].k = i5, Tn(r8, i5, xn(n6))));
      };
      Sn = (t9, n6, e3) => {
        for (let o5 = n6; o5 <= e3; ++o5) {
          const n7 = t9[o5];
          if (n7) {
            const t10 = n7.k;
            Mn(n7), t10 && (pn = true, t10["s-ol"] ? t10["s-ol"].remove() : jn(t10, true), t10.remove());
          }
        }
      };
      Nn = (t9, n6, e3 = false) => t9.N === n6.N && ("slot" === t9.N ? t9.S === n6.S : e3 ? (e3 && !t9.O && n6.O && (t9.O = n6.O), true) : t9.O === n6.O);
      xn = (t9) => t9 && t9["s-ol"] || t9;
      En = (t9, n6, e3 = false) => {
        const o5 = n6.k = t9.k, s8 = t9.j, l6 = n6.j, i5 = n6.N, r8 = n6.p;
        let c5;
        null == r8 ? ($n = "svg" === i5 || "foreignObject" !== i5 && $n, "slot" !== i5 || vn || t9.S !== n6.S && (n6.k["s-sn"] = n6.S || "", wn(n6.k.parentElement)), dn(t9, n6, $n, e3), null !== s8 && null !== l6 ? ((t10, n7, e4, o6, s9 = false) => {
          let l7, i6, r9 = 0, c6 = 0, u5 = 0, f6 = 0, a5 = n7.length - 1, d6 = n7[0], h6 = n7[a5], v2 = o6.length - 1, p4 = o6[0], b7 = o6[v2];
          const $4 = "template" === e4.N ? t10.content : t10;
          for (; r9 <= a5 && c6 <= v2; ) if (null == d6) d6 = n7[++r9];
          else if (null == h6) h6 = n7[--a5];
          else if (null == p4) p4 = o6[++c6];
          else if (null == b7) b7 = o6[--v2];
          else if (Nn(d6, p4, s9)) En(d6, p4, s9), d6 = n7[++r9], p4 = o6[++c6];
          else if (Nn(h6, b7, s9)) En(h6, b7, s9), h6 = n7[--a5], b7 = o6[--v2];
          else if (Nn(d6, b7, s9)) "slot" !== d6.N && "slot" !== b7.N || jn(d6.k.parentNode, false), En(d6, b7, s9), Tn($4, d6.k, h6.k.nextSibling), d6 = n7[++r9], b7 = o6[--v2];
          else if (Nn(h6, p4, s9)) "slot" !== d6.N && "slot" !== b7.N || jn(h6.k.parentNode, false), En(h6, p4, s9), Tn($4, h6.k, d6.k), h6 = n7[--a5], p4 = o6[++c6];
          else {
            for (u5 = -1, f6 = r9; f6 <= a5; ++f6) if (n7[f6] && null !== n7[f6].O && n7[f6].O === p4.O) {
              u5 = f6;
              break;
            }
            u5 >= 0 ? (i6 = n7[u5], i6.N !== p4.N ? l7 = yn(n7 && n7[c6], e4, c6) : (En(i6, p4, s9), n7[u5] = void 0, l7 = i6.k), p4 = o6[++c6]) : (l7 = yn(n7 && n7[c6], e4, c6), p4 = o6[++c6]), l7 && Tn(xn(d6.k).parentNode, l7, xn(d6.k));
          }
          r9 > a5 ? On(t10, null == o6[v2 + 1] ? null : o6[v2 + 1].k, e4, o6, c6, v2) : c6 > v2 && Sn(n7, r9, a5);
        })(o5, s8, n6, l6, e3) : null !== l6 ? (null !== t9.p && (o5.textContent = ""), On(o5, null, n6, l6, 0, l6.length - 1)) : e3 || null === s8 ? e3 && null !== s8 && null === l6 && (n6.j = s8) : Sn(s8, 0, s8.length - 1), $n && "svg" === i5 && ($n = false)) : (c5 = o5["s-cr"]) ? c5.parentNode.textContent = r8 : t9.p !== r8 && (o5.data = r8);
      };
      kn = [];
      Cn = (t9) => {
        let n6, e3, o5;
        const s8 = t9.__childNodes || t9.childNodes;
        for (const t10 of s8) {
          if (t10["s-sr"] && (n6 = t10["s-cr"]) && n6.parentNode) {
            e3 = n6.parentNode.__childNodes || n6.parentNode.childNodes;
            const s9 = t10["s-sn"];
            for (o5 = e3.length - 1; o5 >= 0; o5--) if (n6 = e3[o5], !n6["s-cn"] && !n6["s-nr"] && n6["s-hn"] !== t10["s-hn"] && (!n6["s-sh"] || n6["s-sh"] !== t10["s-hn"] || "" !== s9 && st(n6) === s9)) if (et(n6, s9)) {
              let e4 = kn.find(((t11) => t11.R === n6));
              pn = true, n6["s-sn"] = n6["s-sn"] || s9, e4 ? (e4.R["s-sh"] = t10["s-hn"], e4.B = t10) : (n6["s-sh"] = t10["s-hn"], kn.push({ B: t10, R: n6 })), n6["s-sr"] && kn.map(((t11) => {
                et(t11.R, n6["s-sn"]) && (e4 = kn.find(((t12) => t12.R === n6)), e4 && !t11.B && (t11.B = e4.B));
              }));
            } else kn.some(((t11) => t11.R === n6)) || kn.push({ R: n6 });
          }
          1 === t10.nodeType && Cn(t10);
        }
      };
      Mn = (t9) => {
        t9.$ && t9.$.ref && gn.push((() => t9.$.ref(null))), t9.j && t9.j.map(Mn);
      };
      In = (t9, n6) => {
        mn.push((() => t9(n6)));
      };
      Tn = (t9, n6, e3, o5) => {
        if ("string" == typeof n6["s-sn"] && n6["s-sr"] && n6["s-cr"]) Ln(n6["s-cr"], n6, t9, n6.parentElement);
        else if ("string" == typeof n6["s-sn"]) {
          11 !== t9.getRootNode().nodeType && Nt(n6), t9.insertBefore(n6, e3);
          const { slotNode: s8 } = rt(n6);
          return s8 && !o5 && it(s8), n6;
        }
        return (null == t9 ? void 0 : t9.__insertBefore) ? t9.__insertBefore(n6, e3) : null == t9 ? void 0 : t9.insertBefore(n6, e3);
      };
      An = (t9, n6, e3 = false) => {
        var o5, s8, l6, i5, r8;
        const c5 = t9.$hostElement$, u5 = t9.o, f6 = t9.A || Bt(null, null);
        var a5;
        const d6 = (a5 = n6) && a5.N === _t ? n6 : Rt(null, null, n6);
        if (Xt = c5.tagName, u5._ && (d6.$ = d6.$ || {}, u5._.forEach((([t10, n7]) => {
          d6.$[n7] = c5[t10];
        }))), e3 && d6.$) for (const t10 of Object.keys(d6.$)) c5.hasAttribute(t10) && !["key", "ref", "style", "class"].includes(t10) && (d6.$[t10] = c5[t10]);
        if (d6.N = null, d6.i |= 4, t9.A = d6, d6.k = f6.k = c5.shadowRoot || c5, Kt = c5["s-sc"], vn = !(!(1 & u5.i) || 128 & u5.i), Qt = c5["s-cr"], pn = false, En(f6, d6, e3), R.i |= 1, bn) {
          Cn(d6.k);
          for (const t10 of kn) {
            const n7 = t10.R;
            if (!n7["s-ol"] && L.document) {
              const t11 = L.document.createTextNode("");
              t11["s-nr"] = n7, Tn(n7.parentNode, n7["s-ol"] = t11, n7, e3);
            }
          }
          for (const t10 of kn) {
            const n7 = t10.R, r9 = t10.B;
            if (1 === n7.nodeType && e3 && (n7["s-ih"] = null != (o5 = n7.hidden) && o5), r9) {
              const t11 = r9.parentNode;
              let o6 = r9.nextSibling;
              if (o6 && 1 === o6.nodeType) {
                let e4 = null == (s8 = n7["s-ol"]) ? void 0 : s8.previousSibling;
                for (; e4; ) {
                  let s9 = null != (l6 = e4["s-nr"]) ? l6 : null;
                  if (s9 && s9["s-sn"] === n7["s-sn"] && t11 === (s9.__parentNode || s9.parentNode)) {
                    for (s9 = s9.nextSibling; s9 === n7 || (null == s9 ? void 0 : s9["s-sr"]); ) s9 = null == s9 ? void 0 : s9.nextSibling;
                    if (!s9 || !s9["s-nr"]) {
                      o6 = s9;
                      break;
                    }
                  }
                  e4 = e4.previousSibling;
                }
              }
              if ((!o6 && t11 !== (n7.__parentNode || n7.parentNode) || (n7.__nextSibling || n7.nextSibling) !== o6) && n7 !== o6) {
                if (Tn(t11, n7, o6, e3), 8 === n7.nodeType && n7.nodeValue.startsWith("s-nt-")) {
                  const t12 = L.document.createTextNode(n7.nodeValue.replace(/^s-nt-/, ""));
                  t12["s-hn"] = n7["s-hn"], t12["s-sn"] = n7["s-sn"], t12["s-sh"] = n7["s-sh"], t12["s-sr"] = n7["s-sr"], t12["s-ol"] = n7["s-ol"], t12["s-ol"]["s-nr"] = t12, Tn(n7.parentNode, t12, n7, e3), n7.parentNode.removeChild(n7);
                }
                1 === n7.nodeType && "SLOT-FB" !== n7.tagName && (n7.hidden = null != (i5 = n7["s-ih"]) && i5);
              }
              n7 && "function" == typeof r9["s-rf"] && r9["s-rf"](r9);
            } else 1 === n7.nodeType && (n7.hidden = true);
          }
        }
        if (pn && Q(d6.k), R.i &= -2, kn.length = 0, !vn && !(1 & u5.i) && c5["s-cr"]) {
          const t10 = d6.k.__childNodes || d6.k.childNodes;
          for (const n7 of t10) if (n7["s-hn"] !== Xt && !n7["s-sh"]) {
            if (e3 && null == n7["s-ih"] && (n7["s-ih"] = null != (r8 = n7.hidden) && r8), 1 === n7.nodeType) n7.hidden = true;
            else if (3 === n7.nodeType && n7.nodeValue.trim()) {
              const t11 = L.document.createComment("s-nt-" + n7.nodeValue);
              t11["s-sn"] = n7["s-sn"], Tn(n7.parentNode, t11, n7, e3), n7.parentNode.removeChild(n7);
            }
          }
        }
        Qt = void 0, gn.forEach(((t10) => t10())), gn.length = 0, mn.forEach(((t10) => t10())), mn.length = 0;
      };
      Rn = (t9, n6) => {
        if (n6 && !t9.F && n6["s-p"]) {
          const e3 = n6["s-p"].push(new Promise(((o5) => t9.F = () => {
            n6["s-p"].splice(e3 - 1, 1), o5();
          })));
        }
      };
      Bn = (t9, n6) => {
        if (t9.i |= 16, 4 & t9.i) return void (t9.i |= 512);
        Rn(t9, t9.U);
        const e3 = () => _n(t9, n6);
        if (!n6) return Y(e3);
        queueMicrotask((() => {
          e3();
        }));
      };
      _n = (t9, n6) => {
        const e3 = t9.$hostElement$, o5 = e3;
        if (!o5) throw new Error(`Can't render component <${e3.tagName.toLowerCase()} /> with invalid Stencil runtime! Make sure this imported component is compiled with a \`externalRuntime: true\` flag. For more information, please refer to https://stenciljs.com/docs/custom-elements#externalruntime`);
        let s8;
        return s8 = qn(o5, n6 ? "componentWillLoad" : "componentWillUpdate", void 0, e3), s8 = Fn(s8, (() => qn(o5, "componentWillRender", void 0, e3))), Fn(s8, (() => Dn(t9, o5, n6)));
      };
      Fn = (t9, n6) => Un(t9) ? t9.then(n6).catch(((t10) => {
        console.error(t10), n6();
      })) : n6();
      Un = (t9) => t9 instanceof Promise || t9 && t9.then && "function" == typeof t9.then;
      Dn = async (t9, n6, e3) => {
        var o5;
        const s8 = t9.$hostElement$, l6 = s8["s-rc"];
        e3 && ((t10) => {
          const n7 = t10.o, e4 = t10.$hostElement$, o6 = n7.i, s9 = Tt(e4.shadowRoot ? e4.shadowRoot : e4.getRootNode(), n7, t10.L);
          10 & o6 && (e4["s-sc"] = s9, e4.classList.add(s9 + "-h"));
        })(t9);
        Hn(t9, n6, s8, e3), l6 && (l6.map(((t10) => t10())), s8["s-rc"] = void 0);
        {
          const n7 = null != (o5 = s8["s-p"]) ? o5 : [], e4 = () => Wn(t9);
          0 === n7.length ? e4() : (Promise.all(n7).then(e4).catch(e4), t9.i |= 4, n7.length = 0);
        }
      };
      Hn = (t9, n6, e3, o5) => {
        try {
          n6 = n6.render && n6.render(), t9.i &= -17, t9.i |= 2, An(t9, n6, o5);
        } catch (n7) {
          x(n7, t9.$hostElement$);
        }
        return null;
      };
      Wn = (t9) => {
        const n6 = t9.$hostElement$, e3 = n6, o5 = t9.U;
        qn(e3, "componentDidRender", void 0, n6), 64 & t9.i ? qn(e3, "componentDidUpdate", void 0, n6) : (t9.i |= 64, zn(n6), qn(e3, "componentDidLoad", void 0, n6), t9.D(n6), o5 || Pn()), t9.F && (t9.F(), t9.F = void 0), 512 & t9.i && z((() => Bn(t9, false))), t9.i &= -517;
      };
      Vn = (t9) => {
        var n6;
        {
          const e3 = S(t9), o5 = null == (n6 = null == e3 ? void 0 : e3.$hostElement$) ? void 0 : n6.isConnected;
          return o5 && 2 == (18 & e3.i) && Bn(e3, false), o5;
        }
      };
      Pn = () => {
        var t9;
        z((() => en(L, "appload", { detail: { namespace: "ionic" } }))), (null == (t9 = R.H) ? void 0 : t9.size) && R.H.clear();
      };
      qn = (t9, n6, e3, o5) => {
        if (t9 && t9[n6]) try {
          return t9[n6](e3);
        } catch (t10) {
          x(t10, o5);
        }
      };
      zn = (n6) => {
        var e3;
        return n6.classList.add(null != (e3 = t) ? e3 : "hydrated");
      };
      Jn = (t9, n6, e3, o5) => {
        const s8 = S(t9);
        if (!s8) return;
        const l6 = t9, i5 = s8.l.get(n6), r8 = s8.i, c5 = l6;
        e3 = tn(e3, o5.t[n6][0]);
        const u5 = Number.isNaN(i5) && Number.isNaN(e3);
        if (e3 !== i5 && !u5) {
          if (s8.l.set(n6, e3), o5.W) {
            const t10 = o5.W[n6];
            t10 && t10.map(((t11) => {
              try {
                const [[o6, l7]] = Object.entries(t11);
                (128 & r8 || 1 & l7) && (c5 ? c5[o6](e3, i5, n6) : s8.V.push((() => {
                  s8.P[o6](e3, i5, n6);
                })));
              } catch (t12) {
                x(t12, l6);
              }
            }));
          }
          if (2 & r8) {
            if (c5.componentShouldUpdate && false === c5.componentShouldUpdate(e3, i5, n6) && !(16 & r8)) return;
            16 & r8 || Bn(s8, false);
          }
        }
      };
      Yn = (t9, n6) => {
        var e3, o5;
        const s8 = t9.prototype;
        {
          t9.watchers && !n6.W && (n6.W = Gt(t9.watchers)), t9.deserializers && !n6.q && (n6.q = t9.deserializers), t9.serializers && !n6.J && (n6.J = t9.serializers);
          const l6 = Object.entries(null != (e3 = n6.t) ? e3 : {});
          l6.map((([t10, [e4]]) => {
            if (31 & e4 || 32 & e4) {
              const { get: o6, set: l7 } = w(s8, t10) || {};
              o6 && (n6.t[t10][0] |= 2048), l7 && (n6.t[t10][0] |= 4096), Object.defineProperty(s8, t10, { get() {
                return o6 ? o6.apply(this) : (n7 = t10, S(this).l.get(n7));
                var n7;
              }, configurable: true, enumerable: true }), Object.defineProperty(s8, t10, { set(o7) {
                const s9 = S(this);
                if (s9) {
                  if (l7) return void 0 === (32 & e4 ? this[t10] : s9.$hostElement$[t10]) && s9.l.get(t10) && (o7 = s9.l.get(t10)), l7.apply(this, [tn(o7, e4)]), void Jn(this, t10, o7 = 32 & e4 ? this[t10] : s9.$hostElement$[t10], n6);
                  Jn(this, t10, o7, n6);
                }
              } });
            }
          }));
          {
            const e4 = /* @__PURE__ */ new Map();
            s8.attributeChangedCallback = function(t10, o6, i5) {
              R.jmp((() => {
                var r8;
                const c5 = e4.get(t10), u5 = S(this);
                if (this.hasOwnProperty(c5), s8.hasOwnProperty(c5) && "number" == typeof this[c5] && this[c5] == i5) return;
                if (null == c5) {
                  const e5 = null == u5 ? void 0 : u5.i;
                  if (u5 && e5 && !(8 & e5) && i5 !== o6) {
                    const s9 = this, l7 = null == (r8 = n6.W) ? void 0 : r8[t10];
                    null == l7 || l7.forEach(((n7) => {
                      const [[l8, r9]] = Object.entries(n7);
                      null != (null == s9 ? void 0 : s9[l8]) && (128 & e5 || 1 & r9) && s9[l8].call(s9, i5, o6, t10);
                    }));
                  }
                  return;
                }
                const f6 = l6.find((([t11]) => t11 === c5)), a5 = f6 ? f6[1][0] : 0, d6 = 4 & a5;
                if (512 & a5 && 8 & a5 && !At(this[c5]) && (null == (h6 = this[c5]) || false === h6 ? null : true === h6 ? "" : String(h6)) === i5) return;
                var h6;
                const v2 = d6 && null === i5 && void 0 === this[c5];
                d6 && (i5 = null !== i5 && "false" !== i5);
                const p4 = Object.getOwnPropertyDescriptor(s8, c5);
                v2 || i5 === this[c5] || null == i5 && null == this[c5] || p4.get && !p4.set || (this[c5] = i5);
              }));
            }, t9.observedAttributes = Array.from(/* @__PURE__ */ new Set([...Object.keys(null != (o5 = n6.W) ? o5 : {}), ...l6.filter((([t10, n7]) => 31 & n7[0])).map((([t10, o6]) => {
              var s9;
              const l7 = o6[1] || t10;
              return e4.set(l7, t10), 512 & o6[0] && (null == (s9 = n6._) || s9.push([t10, l7])), l7;
            }))]));
          }
        }
        return t9;
      };
      Gn = async (t9, n6, e3) => {
        let o5;
        try {
          if (!(32 & n6.i) && (n6.i |= 32, n6.i &= -1025, o5 = t9.constructor, customElements.whenDefined(t9.localName).then((() => n6.i |= 128)), o5 && o5.style)) {
            let s9;
            "string" == typeof o5.style ? s9 = o5.style : "string" != typeof o5.style && (n6.L = ((t10) => k.map(((n7) => n7(t10))).find(((t11) => !!t11)))(t9), n6.L && (s9 = o5.style[n6.L]));
            const l7 = Lt(e3, n6.L);
            if (!E.has(l7)) {
              const t10 = () => {
              };
              It(l7, s9, !!(1 & e3.i)), t10();
            }
          }
          const s8 = n6.U, l6 = () => Bn(n6, true);
          s8 && s8["s-rc"] ? s8["s-rc"].push(l6) : l6();
        } catch (e4) {
          x(e4, t9), n6.F && (n6.F(), n6.F = void 0), !n6.D || 1024 & n6.i || n6.D(t9);
        }
      };
      Zn = (t9) => {
        if (!L.document) return;
        const n6 = t9["s-cr"] = L.document.createComment("");
        n6["s-cn"] = true, Tn(t9, n6, t9.firstChild);
      };
      Kn = (t9, n6) => {
        const e3 = { i: n6[0], v: n6[1] };
        try {
          e3.t = n6[2], e3.Y = n6[3], e3.W = Gt(t9.W), e3.q = t9.q, e3.J = t9.J, e3._ = [], !(1 & e3.i) && 256 & e3.i ? (ct(o5 = t9.prototype), ut(o5), dt(o5), at(o5), bt(o5), ht(o5), vt(o5), pt(o5), $t(o5), gt(o5), yt(o5), ft(o5)) : ct(t9.prototype), ((t10) => {
            if (!L.document) return;
            const n7 = L.document.querySelectorAll(`[${M}]`);
            let e4 = 0;
            for (; e4 < n7.length; e4++) {
              const o6 = n7[e4].getAttribute(M);
              t10.some(((t11) => {
                const n8 = "sc-" + t11.v;
                return 1 & t11.i && (o6 === n8 || 32 & t11.i && o6.startsWith(n8 + "-"));
              })) && It(o6, n7[e4].innerHTML.replace(/\/\*!@([^\/]+)\*\/[^\{]+\{/g, "$1{"), true);
            }
          })([e3]);
          const s8 = t9.prototype.connectedCallback, l6 = t9.prototype.disconnectedCallback;
          return Object.assign(t9.prototype, { __hasHostListenerAttached: false, __registerHost() {
            ((t10, n7) => {
              const e4 = { i: 0, $hostElement$: t10, o: n7, l: /* @__PURE__ */ new Map(), G: /* @__PURE__ */ new Map() };
              e4.Z = new Promise(((t11) => e4.D = t11)), t10["s-p"] = [], t10["s-rc"] = [];
              const o6 = e4;
              t10.__stencil__getHostRef = () => o6, 512 & n7.i && O(t10, e4);
            })(this, e3);
          }, connectedCallback() {
            if (!this.__hasHostListenerAttached) {
              const t10 = S(this);
              if (!t10) return;
              Xn(this, t10, e3.Y), this.__hasHostListenerAttached = true;
            }
            ((t10) => {
              if (!(1 & R.i)) {
                const n7 = S(t10);
                if (!n7) return;
                const e4 = n7.o, o6 = () => {
                };
                if (1 & n7.i) Xn(t10, n7, e4.Y), (null == n7 ? void 0 : n7.P) || (1024 & n7.i ? setTimeout((() => Gn(t10, n7, e4)), 1e3) : (null == n7 ? void 0 : n7.Z) && n7.Z.then((() => {
                })));
                else {
                  let o7;
                  if (n7.i |= 1, o7 = t10.getAttribute(C), o7) {
                    if (1 & e4.i) {
                      const n8 = Tt(t10.shadowRoot, e4, t10.getAttribute("s-mode"));
                      t10.classList.remove(n8 + "-h", n8 + "-s");
                    } else if (2 & e4.i) {
                      const n8 = Lt(e4, t10.getAttribute("s-mode"));
                      t10["s-sc"] = n8;
                    }
                    ((t11, n8, e5, o8) => {
                      var s9, l7, i5, r8;
                      const c5 = t11.shadowRoot, u5 = [], f6 = [], a5 = [], d6 = c5 ? [] : null, h6 = Bt(n8, null);
                      let v2;
                      h6.k = t11;
                      {
                        const n9 = o8.o;
                        n9 && 10 & n9.i && t11["s-sc"] ? (v2 = t11["s-sc"], t11.classList.add(v2 + "-h")) : t11["s-sc"] && delete t11["s-sc"];
                      }
                      !L.document || R.H && R.H.size || Wt(L.document.body, R.H = /* @__PURE__ */ new Map()), t11[C] = e5, t11.removeAttribute(C), o8.A = Ht(h6, u5, f6, d6, t11, t11, e5, a5);
                      let p4 = 0;
                      const b7 = u5.length;
                      let $4;
                      for (; p4 < b7; p4++) {
                        $4 = u5[p4];
                        const e6 = $4.C + "." + $4.M, o9 = R.H.get(e6), l8 = $4.k;
                        if (c5) {
                          if ((null == (s9 = $4.N) ? void 0 : s9.toString().includes("-")) && "slot-fb" !== $4.N && !$4.k.shadowRoot) {
                            const t12 = S($4.k);
                            if (t12) {
                              const n9 = Lt(t12.o, $4.k.getAttribute("s-mode")), e7 = L.document.querySelector(`style[sty-id="${n9}"]`);
                              e7 && d6.unshift(e7.cloneNode(true));
                            }
                          }
                        } else l8["s-hn"] = n8.toUpperCase(), "slot" === $4.N && (l8["s-cr"] = t11["s-cr"]);
                        "slot" === $4.N && ($4.S = $4.k["s-sn"] || $4.k.name || null, $4.j ? ($4.i |= 2, $4.k.childNodes.length || $4.j.forEach(((t12) => {
                          $4.k.appendChild(t12.k);
                        }))) : $4.i |= 1), o9 && o9.isConnected && (o9.parentElement.shadowRoot && "" === o9["s-en"] && o9.parentNode.insertBefore(l8, o9.nextSibling), o9.parentNode.removeChild(o9), c5 || (l8["s-oo"] = parseInt($4.M))), o9 && !o9["s-id"] && R.H.delete(e6);
                      }
                      const g6 = [], m5 = a5.length;
                      let y6, w5, j4, O2, N2 = 0, x4 = 0;
                      for (; N2 < m5; N2++) if (y6 = a5[N2], y6 && y6.length) for (j4 = y6.length, w5 = 0; w5 < j4; w5++) {
                        if (O2 = y6[w5], g6[O2.hostId] || (g6[O2.hostId] = R.H.get(O2.hostId)), !g6[O2.hostId]) continue;
                        const t12 = g6[O2.hostId];
                        t12.shadowRoot && O2.node.parentElement !== t12 && t12.insertBefore(O2.node, null == (i5 = null == (l7 = y6[w5 - 1]) ? void 0 : l7.node) ? void 0 : i5.nextSibling), t12.shadowRoot && c5 || (O2.slot["s-cr"] || (O2.slot["s-cr"] = t12["s-cr"], O2.slot["s-cr"] = !O2.slot["s-cr"] && t12.shadowRoot ? t12 : (t12.__childNodes || t12.childNodes)[0]), ot(O2.node, O2.slot, false, O2.node["s-oo"] || x4), (null == (r8 = O2.node.parentElement) ? void 0 : r8.shadowRoot) && O2.node.getAttribute && O2.node.getAttribute("slot") && O2.node.removeAttribute("slot"), (E2 = O2.node) && void 0 === E2.__nextSibling && globalThis.Node && (wt(E2), Ot(E2), Nt(E2), E2.nodeType === Node.ELEMENT_NODE && (jt(E2), St(E2)))), x4 = (O2.node["s-oo"] || x4) + 1;
                      }
                      var E2;
                      if (v2 && f6.length && f6.forEach(((t12) => {
                        t12.k.parentElement.classList.add(v2 + "-s");
                      })), c5 && !c5.childNodes.length) {
                        let n9 = 0;
                        const e6 = d6.length;
                        if (e6) {
                          for (; n9 < e6; n9++) {
                            const t12 = d6[n9];
                            t12 && c5.appendChild(t12);
                          }
                          Array.from(t11.childNodes).forEach(((t12) => {
                            "string" != typeof t12["s-en"] && "string" != typeof t12["s-sn"] && (1 === t12.nodeType && t12.slot && t12.hidden ? t12.removeAttribute("hidden") : 8 !== t12.nodeType || t12.nodeValue || t12.parentNode.removeChild(t12));
                          }));
                        }
                      }
                      o8.$hostElement$ = t11;
                    })(t10, e4.v, o7, n7);
                  }
                  o7 || 12 & e4.i && Zn(t10);
                  {
                    let e5 = t10;
                    for (; e5 = e5.parentNode || e5.host; ) if (1 === e5.nodeType && e5.hasAttribute("s-id") && e5["s-p"] || e5["s-p"]) {
                      Rn(n7, n7.U = e5);
                      break;
                    }
                  }
                  e4.t && Object.entries(e4.t).map((([n8, [e5]]) => {
                    if (31 & e5 && Object.prototype.hasOwnProperty.call(t10, n8)) {
                      const e6 = t10[n8];
                      delete t10[n8], t10[n8] = e6;
                    }
                  })), Gn(t10, n7, e4);
                }
                o6();
              }
            })(this), s8 && s8.call(this);
          }, disconnectedCallback() {
            (async (t10) => {
              if (!(1 & R.i)) {
                const n7 = S(t10);
                (null == n7 ? void 0 : n7.K) && (n7.K.map(((t11) => t11())), n7.K = void 0);
              }
              Mt.has(t10) && Mt.delete(t10), t10.shadowRoot && Mt.has(t10.shadowRoot) && Mt.delete(t10.shadowRoot);
            })(this), l6 && l6.call(this);
          }, __attachShadow() {
            if (this.shadowRoot) {
              if ("open" !== this.shadowRoot.mode) throw new Error(`Unable to re-use existing shadow root for ${e3.v}! Mode is set to ${this.shadowRoot.mode} but Stencil only supports open shadow roots.`);
            } else K.call(this, e3);
          } }), Object.defineProperty(t9, "is", { value: e3.v, configurable: true }), Yn(t9, e3);
        } catch (n7) {
          return x(n7), t9;
        }
        var o5;
      };
      Xn = (t9, n6, e3) => {
        e3 && L.document && e3.map((([e4, o5, s8]) => {
          const l6 = ne(L.document, t9, e4), i5 = te(n6, s8), r8 = ee(e4);
          R.ael(l6, o5, i5, r8), (n6.K = n6.K || []).push((() => R.rel(l6, o5, i5, r8)));
        }));
      };
      te = (t9, n6) => (e3) => {
        try {
          t9.$hostElement$[n6](e3);
        } catch (n7) {
          x(n7, t9.$hostElement$);
        }
      };
      ne = (t9, n6, e3) => 4 & e3 ? t9 : 8 & e3 ? L : 16 & e3 ? t9.body : n6;
      ee = (t9) => B ? { passive: !!(1 & t9), capture: !!(2 & t9) } : !!(2 & t9);
    }
  });

  // node_modules/@ionic/core/components/p-ZjP4CjeZ.js
  var d2;
  var init_p_ZjP4CjeZ = __esm({
    "node_modules/@ionic/core/components/p-ZjP4CjeZ.js"() {
      d2 = "undefined" != typeof window ? window : void 0;
    }
  });

  // node_modules/@ionic/core/components/p-Dj4J3LkD.js
  var r;
  var init_p_Dj4J3LkD = __esm({
    "node_modules/@ionic/core/components/p-Dj4J3LkD.js"() {
      r = (r8) => {
        for (let t9 = r8; t9; t9 = t9.parentElement) {
          const r9 = t9.getAttribute("dir")?.toLowerCase();
          if ("rtl" === r9) return true;
          if ("ltr" === r9) return false;
        }
        return "rtl" === r8.ownerDocument?.dir?.toLowerCase();
      };
    }
  });

  // node_modules/@ionic/core/components/p-CAfEgd3V.js
  var n2, o, s, l, u2, f2, w2, x2;
  var init_p_CAfEgd3V = __esm({
    "node_modules/@ionic/core/components/p-CAfEgd3V.js"() {
      init_p_D5PHz5l0();
      n2 = (a5, i5) => {
        a5.componentOnReady ? a5.componentOnReady().then(((a6) => i5(a6))) : f2((() => i5(a5)));
      };
      o = (a5) => void 0 !== a5.componentOnReady;
      s = (a5, i5 = []) => {
        const e3 = {};
        return i5.forEach(((i6) => {
          a5.hasAttribute(i6) && (null !== a5.getAttribute(i6) && (e3[i6] = a5.getAttribute(i6)), a5.removeAttribute(i6));
        })), e3;
      };
      l = ["role", "aria-activedescendant", "aria-atomic", "aria-autocomplete", "aria-braillelabel", "aria-brailleroledescription", "aria-busy", "aria-checked", "aria-colcount", "aria-colindex", "aria-colindextext", "aria-colspan", "aria-controls", "aria-current", "aria-describedby", "aria-description", "aria-details", "aria-disabled", "aria-errormessage", "aria-expanded", "aria-flowto", "aria-haspopup", "aria-hidden", "aria-invalid", "aria-keyshortcuts", "aria-label", "aria-labelledby", "aria-level", "aria-live", "aria-multiline", "aria-multiselectable", "aria-orientation", "aria-owns", "aria-placeholder", "aria-posinset", "aria-pressed", "aria-readonly", "aria-relevant", "aria-required", "aria-roledescription", "aria-rowcount", "aria-rowindex", "aria-rowindextext", "aria-rowspan", "aria-selected", "aria-setsize", "aria-sort", "aria-valuemax", "aria-valuemin", "aria-valuenow", "aria-valuetext"];
      u2 = (a5) => s(a5, l);
      f2 = (a5) => "function" == typeof __zone_symbol__requestAnimationFrame ? __zone_symbol__requestAnimationFrame(a5) : "function" == typeof requestAnimationFrame ? requestAnimationFrame(a5) : setTimeout(a5);
      w2 = (a5, i5, e3) => Math.max(a5, Math.min(i5, e3));
      x2 = (a5, e3) => {
        if (!a5) {
          const a6 = "ASSERT: " + e3;
          throw h(a6), new Error(a6);
        }
      };
    }
  });

  // node_modules/@ionic/core/components/p-Bg09nEQP.js
  var t4, i, n3, r2;
  var init_p_Bg09nEQP = __esm({
    "node_modules/@ionic/core/components/p-Bg09nEQP.js"() {
      init_p_D5PHz5l0();
      init_p_ZjP4CjeZ();
      i = (e3, o5, i5) => {
        const n6 = o5.startsWith("animation") ? (r8 = e3, void 0 === t4 && (t4 = void 0 === r8.style.animationName && void 0 !== r8.style.webkitAnimationName ? "-webkit-" : ""), t4) : "";
        var r8;
        e3.style.setProperty(n6 + o5, i5);
      };
      n3 = (e3 = [], o5) => {
        if (void 0 !== o5) {
          const t9 = Array.isArray(o5) ? o5 : [o5];
          return [...e3, ...t9];
        }
        return e3;
      };
      r2 = (t9) => {
        let r8, a5, s8, d6, f6, l6, c5, v2, m5, u5, p4, y6 = [], g6 = [], A4 = [], b7 = false, C4 = {}, E2 = [], h6 = [], S2 = {}, k4 = 0, R2 = false, j4 = false, w5 = true, D4 = false, T2 = true, F3 = false;
        const P5 = t9, W4 = [], I3 = [], K2 = [], M6 = [], Z = [], x4 = [], z3 = [], H2 = [], q3 = [], B3 = [], G = [], J2 = "function" == typeof AnimationEffect || void 0 !== d2 && "function" == typeof d2.AnimationEffect, L4 = "function" == typeof Element && "function" == typeof Element.prototype.animate && J2, N2 = () => G, O2 = (e3, o5) => {
          const t10 = o5.findIndex(((o6) => o6.c === e3));
          t10 > -1 && o5.splice(t10, 1);
        }, Q2 = (e3, o5) => ((o5?.oneTimeCallback ? I3 : W4).push({ c: e3, o: o5 }), p4), U3 = () => {
          L4 && (G.forEach(((e3) => {
            e3.cancel();
          })), G.length = 0);
        }, V3 = () => {
          x4.forEach(((e3) => {
            e3?.parentNode && e3.parentNode.removeChild(e3);
          })), x4.length = 0;
        }, X2 = () => void 0 !== f6 ? f6 : c5 ? c5.getFill() : "both", Y2 = () => void 0 !== v2 ? v2 : void 0 !== l6 ? l6 : c5 ? c5.getDirection() : "normal", $4 = () => R2 ? "linear" : void 0 !== s8 ? s8 : c5 ? c5.getEasing() : "linear", _2 = () => j4 ? 0 : void 0 !== m5 ? m5 : void 0 !== a5 ? a5 : c5 ? c5.getDuration() : 0, ee2 = () => void 0 !== d6 ? d6 : c5 ? c5.getIterations() : 1, oe = () => void 0 !== u5 ? u5 : void 0 !== r8 ? r8 : c5 ? c5.getDelay() : 0, te2 = () => {
          0 !== k4 && (k4--, 0 === k4 && ((() => {
            q3.forEach(((e4) => e4())), B3.forEach(((e4) => e4()));
            const e3 = w5 ? 1 : 0, o5 = E2, t10 = h6, n6 = S2;
            M6.forEach(((e4) => {
              const r9 = e4.classList;
              o5.forEach(((e5) => r9.add(e5))), t10.forEach(((e5) => r9.remove(e5)));
              for (const o6 in n6) n6.hasOwnProperty(o6) && i(e4, o6, n6[o6]);
            })), m5 = void 0, v2 = void 0, u5 = void 0, W4.forEach(((o6) => o6.c(e3, p4))), I3.forEach(((o6) => o6.c(e3, p4))), I3.length = 0, T2 = true, w5 && (D4 = true), w5 = true;
          })(), c5 && c5.animationFinish()));
        }, ie = () => {
          (() => {
            z3.forEach(((e4) => e4())), H2.forEach(((e4) => e4()));
            const e3 = g6, o5 = A4, t10 = C4;
            M6.forEach(((n6) => {
              const r9 = n6.classList;
              e3.forEach(((e4) => r9.add(e4))), o5.forEach(((e4) => r9.remove(e4)));
              for (const e4 in t10) t10.hasOwnProperty(e4) && i(n6, e4, t10[e4]);
            }));
          })(), y6.length > 0 && L4 && (M6.forEach(((e3) => {
            const o5 = e3.animate(y6, { id: P5, delay: oe(), duration: _2(), easing: $4(), iterations: ee2(), fill: X2(), direction: Y2() });
            o5.pause(), G.push(o5);
          })), G.length > 0 && (G[0].onfinish = () => {
            te2();
          })), b7 = true;
        }, ne2 = (e3) => {
          e3 = Math.min(Math.max(e3, 0), 0.9999), L4 && G.forEach(((o5) => {
            o5.currentTime = o5.effect.getComputedTiming().delay + _2() * e3, o5.pause();
          }));
        }, re2 = (e3) => {
          G.forEach(((e4) => {
            e4.effect.updateTiming({ delay: oe(), duration: _2(), easing: $4(), iterations: ee2(), fill: X2(), direction: Y2() });
          })), void 0 !== e3 && ne2(e3);
        }, ae = (e3 = false, o5 = true, t10) => (e3 && Z.forEach(((i5) => {
          i5.update(e3, o5, t10);
        })), L4 && re2(t10), p4), se = () => {
          b7 && (L4 ? G.forEach(((e3) => {
            e3.pause();
          })) : M6.forEach(((e3) => {
            i(e3, "animation-play-state", "paused");
          })), F3 = true);
        }, de = (e3) => new Promise(((o5) => {
          e3?.sync && (j4 = true, Q2((() => j4 = false), { oneTimeCallback: true })), b7 || ie(), D4 && (L4 && (ne2(0), re2()), D4 = false), T2 && (k4 = Z.length + 1, T2 = false);
          const t10 = () => {
            O2(i5, I3), o5();
          }, i5 = () => {
            O2(t10, K2), o5();
          };
          Q2(i5, { oneTimeCallback: true }), K2.push({ c: t10, o: { oneTimeCallback: true } }), Z.forEach(((e4) => {
            e4.play();
          })), L4 ? (G.forEach(((e4) => {
            e4.play();
          })), 0 !== y6.length && 0 !== M6.length || te2()) : te2(), F3 = false;
        })), fe = (e3, o5) => {
          const t10 = y6[0];
          return void 0 === t10 || void 0 !== t10.offset && 0 !== t10.offset ? y6 = [{ offset: 0, [e3]: o5 }, ...y6] : t10[e3] = o5, p4;
        };
        return p4 = { parentAnimation: c5, elements: M6, childAnimations: Z, id: P5, animationFinish: te2, from: fe, to: (e3, o5) => {
          const t10 = y6[y6.length - 1];
          return void 0 === t10 || void 0 !== t10.offset && 1 !== t10.offset ? y6 = [...y6, { offset: 1, [e3]: o5 }] : t10[e3] = o5, p4;
        }, fromTo: (e3, o5, t10) => fe(e3, o5).to(e3, t10), parent: (e3) => (c5 = e3, p4), play: de, pause: () => (Z.forEach(((e3) => {
          e3.pause();
        })), se(), p4), stop: () => {
          Z.forEach(((e3) => {
            e3.stop();
          })), b7 && (U3(), b7 = false), R2 = false, j4 = false, T2 = true, v2 = void 0, m5 = void 0, u5 = void 0, k4 = 0, D4 = false, w5 = true, F3 = false, K2.forEach(((e3) => e3.c(0, p4))), K2.length = 0;
        }, destroy: (e3) => (Z.forEach(((o5) => {
          o5.destroy(e3);
        })), ((e4) => {
          U3(), e4 && V3();
        })(e3), M6.length = 0, Z.length = 0, y6.length = 0, W4.length = 0, I3.length = 0, b7 = false, T2 = true, p4), keyframes: (e3) => {
          const o5 = y6 !== e3;
          return y6 = e3, o5 && ((e4) => {
            L4 && N2().forEach(((o6) => {
              const t10 = o6.effect;
              if (t10.setKeyframes) t10.setKeyframes(e4);
              else {
                const i5 = new KeyframeEffect(t10.target, e4, t10.getTiming());
                o6.effect = i5;
              }
            }));
          })(y6), p4;
        }, addAnimation: (e3) => {
          if (null != e3) if (Array.isArray(e3)) for (const o5 of e3) o5.parent(p4), Z.push(o5);
          else e3.parent(p4), Z.push(e3);
          return p4;
        }, addElement: (o5) => {
          if (null != o5) if (1 === o5.nodeType) M6.push(o5);
          else if (o5.length >= 0) for (let e3 = 0; e3 < o5.length; e3++) M6.push(o5[e3]);
          else h("createAnimation - Invalid addElement value.");
          return p4;
        }, update: ae, fill: (e3) => (f6 = e3, ae(true), p4), direction: (e3) => (l6 = e3, ae(true), p4), iterations: (e3) => (d6 = e3, ae(true), p4), duration: (e3) => (L4 || 0 !== e3 || (e3 = 1), a5 = e3, ae(true), p4), easing: (e3) => (s8 = e3, ae(true), p4), delay: (e3) => (r8 = e3, ae(true), p4), getWebAnimations: N2, getKeyframes: () => y6, getFill: X2, getDirection: Y2, getDelay: oe, getIterations: ee2, getEasing: $4, getDuration: _2, afterAddRead: (e3) => (q3.push(e3), p4), afterAddWrite: (e3) => (B3.push(e3), p4), afterClearStyles: (e3 = []) => {
          for (const o5 of e3) S2[o5] = "";
          return p4;
        }, afterStyles: (e3 = {}) => (S2 = e3, p4), afterRemoveClass: (e3) => (h6 = n3(h6, e3), p4), afterAddClass: (e3) => (E2 = n3(E2, e3), p4), beforeAddRead: (e3) => (z3.push(e3), p4), beforeAddWrite: (e3) => (H2.push(e3), p4), beforeClearStyles: (e3 = []) => {
          for (const o5 of e3) C4[o5] = "";
          return p4;
        }, beforeStyles: (e3 = {}) => (C4 = e3, p4), beforeRemoveClass: (e3) => (A4 = n3(A4, e3), p4), beforeAddClass: (e3) => (g6 = n3(g6, e3), p4), onFinish: Q2, isRunning: () => 0 !== k4 && !F3, progressStart: (e3 = false, o5) => (Z.forEach(((t10) => {
          t10.progressStart(e3, o5);
        })), se(), R2 = e3, b7 || ie(), ae(false, true, o5), p4), progressStep: (e3) => (Z.forEach(((o5) => {
          o5.progressStep(e3);
        })), ne2(e3), p4), progressEnd: (e3, o5, t10) => (R2 = false, Z.forEach(((i5) => {
          i5.progressEnd(e3, o5, t10);
        })), void 0 !== t10 && (m5 = t10), D4 = false, w5 = true, 0 === e3 ? (v2 = "reverse" === Y2() ? "normal" : "reverse", "reverse" === v2 && (w5 = false), L4 ? (ae(), ne2(1 - o5)) : (u5 = (1 - o5) * _2() * -1, ae(false, false))) : 1 === e3 && (L4 ? (ae(), ne2(o5)) : (u5 = o5 * _2() * -1, ae(false, false))), void 0 === e3 || c5 || de(), p4) };
      };
    }
  });

  // node_modules/@ionic/core/components/p-Cu01MUCq.js
  var p_Cu01MUCq_exports = {};
  __export(p_Cu01MUCq_exports, {
    iosTransitionAnimation: () => c,
    shadow: () => s2
  });
  var a3, s2, e2, r3, i2, l2, c, f3;
  var init_p_Cu01MUCq = __esm({
    "node_modules/@ionic/core/components/p-Cu01MUCq.js"() {
      init_p_Dj4J3LkD();
      init_p_Bg09nEQP();
      init_p_B00A59pk();
      a3 = (t9) => document.querySelector(`${t9}.ion-cloned-element`);
      s2 = (t9) => t9.shadowRoot || t9;
      e2 = (t9) => {
        const o5 = "ION-TABS" === t9.tagName ? t9 : t9.querySelector("ion-tabs"), n6 = "ion-content ion-header:not(.header-collapse-condense-inactive) ion-title.title-large";
        if (null != o5) {
          const t10 = o5.querySelector("ion-tab:not(.tab-hidden), .ion-page:not(.ion-page-hidden)");
          return null != t10 ? t10.querySelector(n6) : null;
        }
        return t9.querySelector(n6);
      };
      r3 = (t9, o5) => {
        const n6 = "ION-TABS" === t9.tagName ? t9 : t9.querySelector("ion-tabs");
        let a5 = [];
        if (null != n6) {
          const t10 = n6.querySelector("ion-tab:not(.tab-hidden), .ion-page:not(.ion-page-hidden)");
          null != t10 && (a5 = t10.querySelectorAll("ion-buttons"));
        } else a5 = t9.querySelectorAll("ion-buttons");
        for (const t10 of a5) {
          const n7 = t10.closest("ion-header"), a6 = n7 && !n7.classList.contains("header-collapse-condense-inactive"), s8 = t10.querySelector("ion-back-button"), e3 = t10.classList.contains("buttons-collapse");
          if (null !== s8 && ("start" === t10.slot || "" === t10.slot) && (e3 && a6 && o5 || !e3)) return s8;
        }
        return null;
      };
      i2 = (t9, n6, e3, r8, i5, l6, c5, p4, $4) => {
        const d6 = n6 ? `calc(100% - ${i5.right + 4}px)` : i5.left - 4 + "px", m5 = n6 ? "right" : "left", b7 = n6 ? "left" : "right", u5 = n6 ? "right" : "left";
        let y6 = 1, X2 = 1, x4 = `scale(${X2})`;
        const h6 = "scale(1)";
        if (l6 && c5) {
          const t10 = l6.textContent?.trim() === p4.textContent?.trim();
          y6 = $4.width / c5.width, X2 = ($4.height - f3) / c5.height, x4 = t10 ? `scale(${y6}, ${X2})` : `scale(${X2})`;
        }
        const g6 = s2(r8).querySelector("ion-icon").getBoundingClientRect(), k4 = n6 ? g6.width / 2 - (g6.right - i5.right) + "px" : i5.left - g6.width / 2 + "px", w5 = n6 ? `-${window.innerWidth - i5.right}px` : `${i5.left}px`, v2 = `${$4.top}px`, T2 = `${i5.top}px`, A4 = e3 ? [{ offset: 0, transform: `translate3d(${w5}, ${T2}, 0)` }, { offset: 1, transform: `translate3d(${k4}, ${v2}, 0)` }] : [{ offset: 0, transform: `translate3d(${k4}, ${v2}, 0)` }, { offset: 1, transform: `translate3d(${w5}, ${T2}, 0)` }], j4 = e3 ? [{ offset: 0, opacity: 1, transform: h6 }, { offset: 1, opacity: 0, transform: x4 }] : [{ offset: 0, opacity: 0, transform: x4 }, { offset: 1, opacity: 1, transform: h6 }], B3 = e3 ? [{ offset: 0, opacity: 1, transform: "scale(1)" }, { offset: 0.2, opacity: 0, transform: "scale(0.6)" }, { offset: 1, opacity: 0, transform: "scale(0.6)" }] : [{ offset: 0, opacity: 0, transform: "scale(0.6)" }, { offset: 0.6, opacity: 0, transform: "scale(0.6)" }, { offset: 1, opacity: 1, transform: "scale(1)" }], D4 = r2(), I3 = r2(), N2 = r2(), O2 = a3("ion-back-button"), S2 = s2(O2).querySelector(".button-text"), z3 = s2(O2).querySelector("ion-icon");
        O2.text = r8.text, O2.mode = r8.mode, O2.icon = r8.icon, O2.color = r8.color, O2.disabled = r8.disabled, O2.style.setProperty("display", "block"), O2.style.setProperty("position", "fixed"), I3.addElement(z3), D4.addElement(S2), N2.addElement(O2), N2.beforeStyles({ position: "absolute", top: "0px", [u5]: "0px" }).beforeAddWrite((() => {
          r8.style.setProperty("display", "none"), O2.style.setProperty(m5, d6);
        })).afterAddWrite((() => {
          r8.style.setProperty("display", ""), O2.style.setProperty("display", "none"), O2.style.removeProperty(m5);
        })).keyframes(A4), D4.beforeStyles({ "transform-origin": `${m5} top` }).keyframes(j4), I3.beforeStyles({ "transform-origin": `${b7} center` }).keyframes(B3), t9.addAnimation([D4, I3, N2]);
      };
      l2 = (t9, n6, s8, e3, r8, i5, l6, c5, p4) => {
        const $4 = n6 ? "right" : "left", d6 = n6 ? `calc(100% - ${r8.right}px)` : `${r8.left}px`, m5 = `${r8.top}px`;
        let b7 = n6 ? `-${window.innerWidth - l6.right - 8}px` : `${l6.x + 8}px`, u5 = 0.5;
        const y6 = "scale(1)";
        let X2 = `scale(${u5})`;
        if (c5 && p4) {
          b7 = n6 ? `-${window.innerWidth - p4.right - 8}px` : p4.x - 8 + "px";
          const t10 = c5.textContent?.trim() === e3.textContent?.trim();
          u5 = p4.height / (i5.height - f3), X2 = t10 ? `scale(${p4.width / i5.width}, ${u5})` : `scale(${u5})`;
        }
        const x4 = l6.top + l6.height / 2 - r8.height * u5 / 2 + "px", h6 = s8 ? [{ offset: 0, opacity: 0, transform: `translate3d(${b7}, ${x4}, 0) ${X2}` }, { offset: 0.1, opacity: 0 }, { offset: 1, opacity: 1, transform: `translate3d(0px, ${m5}, 0) ${y6}` }] : [{ offset: 0, opacity: 0.99, transform: `translate3d(0px, ${m5}, 0) ${y6}` }, { offset: 0.6, opacity: 0 }, { offset: 1, opacity: 0, transform: `translate3d(${b7}, ${x4}, 0) ${X2}` }], g6 = a3("ion-title"), k4 = r2();
        g6.innerText = e3.innerText, g6.size = e3.size, g6.color = e3.color, k4.addElement(g6), k4.beforeStyles({ "transform-origin": `${$4} top`, height: `${r8.height}px`, display: "", position: "relative", [$4]: d6 }).beforeAddWrite((() => {
          e3.style.setProperty("opacity", "0");
        })).afterAddWrite((() => {
          e3.style.setProperty("opacity", ""), g6.style.setProperty("display", "none");
        })).keyframes(h6), t9.addAnimation(k4);
      };
      c = (a5, c5) => {
        try {
          const f6 = "cubic-bezier(0.32,0.72,0,1)", p4 = "opacity", $4 = "transform", d6 = "0%", m5 = 0.8, b7 = r(a5), u5 = b7 ? "-99.5%" : "99.5%", y6 = b7 ? "33%" : "-33%", X2 = c5.enteringEl, x4 = c5.leavingEl, h6 = "back" === c5.direction, g6 = X2.querySelector(":scope > ion-content"), k4 = X2.querySelectorAll(":scope > ion-header > *:not(ion-toolbar), :scope > ion-footer > *"), w5 = X2.querySelectorAll(":scope > ion-header > ion-toolbar"), v2 = r2(), T2 = r2();
          if (v2.addElement(X2).duration((c5.duration ?? 0) || 540).easing(c5.easing || f6).fill("both").beforeRemoveClass("ion-page-invisible"), x4 && null != a5) {
            const t9 = r2();
            t9.addElement(a5), v2.addAnimation(t9);
          }
          if (g6 || 0 !== w5.length || 0 !== k4.length ? (T2.addElement(g6), T2.addElement(k4)) : T2.addElement(X2.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs")), v2.addAnimation(T2), h6 ? T2.beforeClearStyles([p4]).fromTo("transform", `translateX(${y6})`, `translateX(${d6})`).fromTo(p4, m5, 1) : T2.beforeClearStyles([p4]).fromTo("transform", `translateX(${u5})`, `translateX(${d6})`), g6) {
            const t9 = s2(g6).querySelector(".transition-effect");
            if (t9) {
              const n6 = t9.querySelector(".transition-cover"), a6 = t9.querySelector(".transition-shadow"), s8 = r2(), e3 = r2(), r8 = r2();
              s8.addElement(t9).beforeStyles({ opacity: "1", display: "block" }).afterStyles({ opacity: "", display: "" }), e3.addElement(n6).beforeClearStyles([p4]).fromTo(p4, 0, 0.1), r8.addElement(a6).beforeClearStyles([p4]).fromTo(p4, 0.03, 0.7), s8.addAnimation([e3, r8]), T2.addAnimation([s8]);
            }
          }
          const A4 = X2.querySelector("ion-header.header-collapse-condense"), { forward: j4, backward: B3 } = ((t9, o5, n6, a6, c6) => {
            const f7 = r3(a6, n6), p5 = e2(c6), $5 = e2(a6), d7 = r3(c6, n6), m6 = null !== f7 && null !== p5 && !n6, b8 = null !== $5 && null !== d7 && n6;
            if (m6) {
              const a7 = p5.getBoundingClientRect(), e3 = f7.getBoundingClientRect(), r8 = s2(f7).querySelector(".button-text"), c7 = r8?.getBoundingClientRect(), $6 = s2(p5).querySelector(".toolbar-title").getBoundingClientRect();
              l2(t9, o5, n6, p5, a7, $6, e3, r8, c7), i2(t9, o5, n6, f7, e3, r8, c7, p5, $6);
            } else if (b8) {
              const a7 = $5.getBoundingClientRect(), e3 = d7.getBoundingClientRect(), r8 = s2(d7).querySelector(".button-text"), c7 = r8?.getBoundingClientRect(), f8 = s2($5).querySelector(".toolbar-title").getBoundingClientRect();
              l2(t9, o5, n6, $5, a7, f8, e3, r8, c7), i2(t9, o5, n6, d7, e3, r8, c7, $5, f8);
            }
            return { forward: m6, backward: b8 };
          })(v2, b7, h6, X2, x4);
          if (w5.forEach(((t9) => {
            const n6 = r2();
            n6.addElement(t9), v2.addAnimation(n6);
            const a6 = r2();
            a6.addElement(t9.querySelector("ion-title"));
            const e3 = r2(), r8 = Array.from(t9.querySelectorAll("ion-buttons,[menuToggle]")), i5 = t9.closest("ion-header"), l6 = i5?.classList.contains("header-collapse-condense-inactive");
            let c6;
            c6 = r8.filter(h6 ? (t10) => {
              const o5 = t10.classList.contains("buttons-collapse");
              return o5 && !l6 || !o5;
            } : (t10) => !t10.classList.contains("buttons-collapse")), e3.addElement(c6);
            const f7 = r2();
            f7.addElement(t9.querySelectorAll(":scope > *:not(ion-title):not(ion-buttons):not([menuToggle])"));
            const $5 = r2();
            $5.addElement(s2(t9).querySelector(".toolbar-background"));
            const m6 = r2(), X3 = t9.querySelector("ion-back-button");
            if (X3 && m6.addElement(X3), n6.addAnimation([a6, e3, f7, $5, m6]), e3.fromTo(p4, 0.01, 1), f7.fromTo(p4, 0.01, 1), h6) l6 || a6.fromTo("transform", `translateX(${y6})`, `translateX(${d6})`).fromTo(p4, 0.01, 1), f7.fromTo("transform", `translateX(${y6})`, `translateX(${d6})`), m6.fromTo(p4, 0.01, 1);
            else {
              A4 || a6.fromTo("transform", `translateX(${u5})`, `translateX(${d6})`).fromTo(p4, 0.01, 1), f7.fromTo("transform", `translateX(${u5})`, `translateX(${d6})`), $5.beforeClearStyles([p4, "transform"]);
              const t10 = i5?.translucent;
              if (t10 ? $5.fromTo("transform", b7 ? "translateX(-100%)" : "translateX(100%)", "translateX(0px)") : $5.fromTo(p4, 0.01, "var(--opacity)"), j4 || m6.fromTo(p4, 0.01, 1), X3 && !j4) {
                const t11 = r2();
                t11.addElement(s2(X3).querySelector(".button-text")).fromTo("transform", b7 ? "translateX(-100px)" : "translateX(100px)", "translateX(0px)"), n6.addAnimation(t11);
              }
            }
          })), x4) {
            const t9 = r2(), a6 = x4.querySelector(":scope > ion-content"), e3 = x4.querySelectorAll(":scope > ion-header > ion-toolbar"), r8 = x4.querySelectorAll(":scope > ion-header > *:not(ion-toolbar), :scope > ion-footer > *");
            if (a6 || 0 !== e3.length || 0 !== r8.length ? (t9.addElement(a6), t9.addElement(r8)) : t9.addElement(x4.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs")), v2.addAnimation(t9), h6) {
              t9.beforeClearStyles([p4]).fromTo("transform", `translateX(${d6})`, b7 ? "translateX(-100%)" : "translateX(100%)");
              const o5 = $2(x4);
              v2.afterAddWrite((() => {
                "normal" === v2.getDirection() && o5.style.setProperty("display", "none");
              }));
            } else t9.fromTo("transform", `translateX(${d6})`, `translateX(${y6})`).fromTo(p4, 1, m5);
            if (a6) {
              const n6 = s2(a6).querySelector(".transition-effect");
              if (n6) {
                const a7 = n6.querySelector(".transition-cover"), s8 = n6.querySelector(".transition-shadow"), e4 = r2(), r9 = r2(), i5 = r2();
                e4.addElement(n6).beforeStyles({ opacity: "1", display: "block" }).afterStyles({ opacity: "", display: "" }), r9.addElement(a7).beforeClearStyles([p4]).fromTo(p4, 0.1, 0), i5.addElement(s8).beforeClearStyles([p4]).fromTo(p4, 0.7, 0.03), e4.addAnimation([r9, i5]), t9.addAnimation([e4]);
              }
            }
            e3.forEach(((t10) => {
              const n6 = r2();
              n6.addElement(t10);
              const a7 = r2();
              a7.addElement(t10.querySelector("ion-title"));
              const e4 = r2(), r9 = t10.querySelectorAll("ion-buttons,[menuToggle]"), i5 = t10.closest("ion-header"), l6 = i5?.classList.contains("header-collapse-condense-inactive"), c6 = Array.from(r9).filter(((t11) => {
                const o5 = t11.classList.contains("buttons-collapse");
                return o5 && !l6 || !o5;
              }));
              e4.addElement(c6);
              const f7 = r2(), m6 = t10.querySelectorAll(":scope > *:not(ion-title):not(ion-buttons):not([menuToggle])");
              m6.length > 0 && f7.addElement(m6);
              const u6 = r2();
              u6.addElement(s2(t10).querySelector(".toolbar-background"));
              const X3 = r2(), x5 = t10.querySelector("ion-back-button");
              if (x5 && X3.addElement(x5), n6.addAnimation([a7, e4, f7, X3, u6]), v2.addAnimation(n6), X3.fromTo(p4, 0.99, 0), e4.fromTo(p4, 0.99, 0), f7.fromTo(p4, 0.99, 0), h6) {
                l6 || a7.fromTo("transform", `translateX(${d6})`, b7 ? "translateX(-100%)" : "translateX(100%)").fromTo(p4, 0.99, 0), f7.fromTo("transform", `translateX(${d6})`, b7 ? "translateX(-100%)" : "translateX(100%)"), u6.beforeClearStyles([p4, "transform"]);
                const t11 = i5?.translucent;
                if (t11 ? u6.fromTo("transform", "translateX(0px)", b7 ? "translateX(-100%)" : "translateX(100%)") : u6.fromTo(p4, "var(--opacity)", 0), x5 && !B3) {
                  const t12 = r2();
                  t12.addElement(s2(x5).querySelector(".button-text")).fromTo("transform", `translateX(${d6})`, `translateX(${(b7 ? -124 : 124) + "px"})`), n6.addAnimation(t12);
                }
              } else l6 || a7.fromTo("transform", `translateX(${d6})`, `translateX(${y6})`).fromTo(p4, 0.99, 0).afterClearStyles([$4, p4]), f7.fromTo("transform", `translateX(${d6})`, `translateX(${y6})`).afterClearStyles([$4, p4]), X3.afterClearStyles([p4]), a7.afterClearStyles([p4]), e4.afterClearStyles([p4]);
            }));
          }
          return v2;
        } catch (t9) {
          throw t9;
        }
      };
      f3 = 10;
    }
  });

  // node_modules/@ionic/core/components/p-DrgfyMDJ.js
  var p_DrgfyMDJ_exports = {};
  __export(p_DrgfyMDJ_exports, {
    mdTransitionAnimation: () => r4
  });
  var r4;
  var init_p_DrgfyMDJ = __esm({
    "node_modules/@ionic/core/components/p-DrgfyMDJ.js"() {
      init_p_Bg09nEQP();
      init_p_B00A59pk();
      r4 = (r8, a5) => {
        const i5 = "40px", n6 = "back" === a5.direction, s8 = a5.leavingEl, e3 = $2(a5.enteringEl), c5 = e3.querySelector("ion-toolbar"), p4 = r2();
        if (p4.addElement(e3).fill("both").beforeRemoveClass("ion-page-invisible"), n6 ? p4.duration((a5.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)") : p4.duration((a5.duration ?? 0) || 280).easing("cubic-bezier(0.36,0.66,0.04,1)").fromTo("transform", `translateY(${i5})`, "translateY(0px)").fromTo("opacity", 0.01, 1), c5) {
          const o5 = r2();
          o5.addElement(c5), p4.addAnimation(o5);
        }
        if (s8 && n6) {
          p4.duration((a5.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)");
          const r9 = r2();
          r9.addElement($2(s8)).onFinish(((t9) => {
            1 === t9 && r9.elements.length > 0 && r9.elements[0].style.setProperty("display", "none");
          })).fromTo("transform", "translateY(0px)", `translateY(${i5})`).fromTo("opacity", 1, 0), p4.addAnimation(r9);
        }
        return p4;
      };
    }
  });

  // node_modules/@ionic/core/components/p-B00A59pk.js
  var t5, r5, s3, c2, l3, u3, d3, f4, p2, w3, v, m2, g2, b2, y2, h3, P2, k2, C2, V2, D2, M3, j2, A2, L2, U2, W2, z2, $2, q2;
  var init_p_B00A59pk = __esm({
    "node_modules/@ionic/core/components/p-B00A59pk.js"() {
      init_p_D5PHz5l0();
      init_p_CAfEgd3V();
      t5 = "ionViewWillEnter";
      r5 = "ionViewDidEnter";
      s3 = "ionViewWillLeave";
      c2 = "ionViewDidLeave";
      l3 = "ionViewWillUnload";
      u3 = (n6) => {
        n6.tabIndex = -1, n6.focus();
      };
      d3 = (n6) => null !== n6.offsetParent;
      f4 = "ion-last-focus";
      p2 = (e3) => {
        if (e.get("focusManagerPriority", false)) {
          const n6 = document.activeElement;
          null !== n6 && e3?.contains(n6) && n6.setAttribute(f4, "true");
        }
      };
      w3 = (i5) => {
        const a5 = e.get("focusManagerPriority", false);
        if (Array.isArray(a5) && !i5.contains(document.activeElement)) {
          const n6 = i5.querySelector(`[${f4}]`);
          if (n6 && d3(n6)) return void u3(n6);
          for (const n7 of a5) switch (n7) {
            case "content":
              const a6 = i5.querySelector('main, [role="main"]');
              if (a6 && d3(a6)) return void u3(a6);
              break;
            case "heading":
              const o5 = i5.querySelector('h1, [role="heading"][aria-level="1"]');
              if (o5 && d3(o5)) return void u3(o5);
              break;
            case "banner":
              const t9 = i5.querySelector('header, [role="banner"]');
              if (t9 && d3(t9)) return void u3(t9);
              break;
            default:
              d(`Unrecognized focus manager priority value ${n7}`);
          }
          u3(i5);
        }
      };
      v = (n6) => new Promise(((e3, a5) => {
        Y((() => {
          const i5 = q2(n6);
          m2(n6, i5), g2(n6).then(((i6) => {
            i6.animation && i6.animation.destroy(), b2(n6), e3(i6);
          }), ((e4) => {
            b2(n6), a5(e4);
          })).finally((() => {
            z2(i5, false);
          }));
        }));
      }));
      m2 = (n6, e3) => {
        const i5 = n6.enteringEl, a5 = n6.leavingEl;
        p2(a5), W2(i5, a5, n6.direction), z2(e3, true), n6.showGoBack ? i5.classList.add("can-go-back") : i5.classList.remove("can-go-back"), L2(i5, false), i5.style.setProperty("pointer-events", "none"), a5 && (L2(a5, false), a5.style.setProperty("pointer-events", "none"));
      };
      g2 = async (n6) => {
        const e3 = await y2(n6);
        return e3 && p.isBrowser ? h3(e3, n6) : P2(n6);
      };
      b2 = (n6) => {
        const e3 = n6.enteringEl, i5 = n6.leavingEl;
        e3.classList.remove("ion-page-invisible"), e3.style.removeProperty("pointer-events"), void 0 !== i5 && (i5.classList.remove("ion-page-invisible"), i5.style.removeProperty("pointer-events")), w3(e3);
      };
      y2 = async (n6) => {
        if (n6.leavingEl && n6.animated && 0 !== n6.duration) return n6.animationBuilder ? n6.animationBuilder : "ios" === n6.mode ? (await Promise.resolve().then(() => (init_p_Cu01MUCq(), p_Cu01MUCq_exports))).iosTransitionAnimation : (await Promise.resolve().then(() => (init_p_DrgfyMDJ(), p_DrgfyMDJ_exports))).mdTransitionAnimation;
      };
      h3 = async (n6, e3) => {
        await k2(e3, true);
        const i5 = n6(e3.baseEl, e3);
        D2(e3.enteringEl, e3.leavingEl);
        const a5 = await V2(i5, e3);
        return e3.progressCallback && e3.progressCallback(void 0), a5 && M3(e3.enteringEl, e3.leavingEl), { hasCompleted: a5, animation: i5 };
      };
      P2 = async (e3) => {
        const i5 = e3.enteringEl, a5 = e3.leavingEl, o5 = e.get("focusManagerPriority", false);
        return await k2(e3, o5), D2(i5, a5), M3(i5, a5), { hasCompleted: true };
      };
      k2 = async (n6, e3) => {
        (void 0 !== n6.deepWait ? n6.deepWait : e3) && await Promise.all([A2(n6.enteringEl), A2(n6.leavingEl)]), await C2(n6.viewIsReady, n6.enteringEl);
      };
      C2 = async (n6, e3) => {
        n6 && await n6(e3);
      };
      V2 = (n6, e3) => {
        const i5 = e3.progressCallback, a5 = new Promise(((e4) => {
          n6.onFinish(((n7) => e4(1 === n7)));
        }));
        return i5 ? (n6.progressStart(true), i5(n6)) : n6.play(), a5;
      };
      D2 = (n6, e3) => {
        j2(e3, s3), j2(n6, t5);
      };
      M3 = (n6, e3) => {
        j2(n6, r5), j2(e3, c2);
      };
      j2 = (n6, e3) => {
        if (n6) {
          const i5 = new CustomEvent(e3, { bubbles: false, cancelable: false });
          n6.dispatchEvent(i5);
        }
      };
      A2 = async (n6) => {
        const e3 = n6;
        if (e3) {
          if (null != e3.componentOnReady) {
            if (null != await e3.componentOnReady()) return;
          } else if (null != e3.__registerHost) {
            const n7 = new Promise(((n8) => f2(n8)));
            return void await n7;
          }
          await Promise.all(Array.from(e3.children).map(A2));
        }
      };
      L2 = (n6, e3) => {
        e3 ? (n6.setAttribute("aria-hidden", "true"), n6.classList.add("ion-page-hidden")) : (n6.hidden = false, n6.removeAttribute("aria-hidden"), n6.classList.remove("ion-page-hidden"));
      };
      U2 = (n6) => (n6.style.setProperty("pointer-events", "none"), () => {
        setTimeout((() => n6.style.removeProperty("pointer-events")));
      });
      W2 = (n6, e3, i5) => {
        void 0 !== n6 && (n6.style.zIndex = "back" === i5 ? "99" : "101"), void 0 !== e3 && (e3.style.zIndex = "100");
      };
      z2 = (n6, e3) => {
        if (!n6) return;
        const i5 = "header-transitioning";
        e3 ? n6.classList.add(i5) : n6.classList.remove(i5);
      };
      $2 = (n6) => {
        if (n6.classList.contains("ion-page")) return n6;
        return n6.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs") || n6;
      };
      q2 = (n6) => {
        if ("ios" !== n6.mode) return null;
        const e3 = "back" === n6.direction ? n6.leavingEl : n6.enteringEl;
        return e3 ? e3.querySelector("ion-header") : null;
      };
    }
  });

  // node_modules/@ionic/core/components/p-B_gJaBk0.js
  var t7, s5, i3, h5;
  var init_p_B_gJaBk0 = __esm({
    "node_modules/@ionic/core/components/p-B_gJaBk0.js"() {
      t7 = class {
        constructor(t9, s8, i5, h6, e3) {
          this.id = s8, this.name = i5, this.disableScroll = e3, this.priority = 1e6 * h6 + s8, this.ctrl = t9;
        }
        canStart() {
          return !!this.ctrl && this.ctrl.canStart(this.name);
        }
        start() {
          return !!this.ctrl && this.ctrl.start(this.name, this.id, this.priority);
        }
        capture() {
          if (!this.ctrl) return false;
          const t9 = this.ctrl.capture(this.name, this.id, this.priority);
          return t9 && this.disableScroll && this.ctrl.disableScroll(this.id), t9;
        }
        release() {
          this.ctrl && (this.ctrl.release(this.id), this.disableScroll && this.ctrl.enableScroll(this.id));
        }
        destroy() {
          this.release(), this.ctrl = void 0;
        }
      };
      s5 = class {
        constructor(t9, s8, i5, h6) {
          this.id = s8, this.disable = i5, this.disableScroll = h6, this.ctrl = t9;
        }
        block() {
          if (this.ctrl) {
            if (this.disable) for (const t9 of this.disable) this.ctrl.disableGesture(t9, this.id);
            this.disableScroll && this.ctrl.disableScroll(this.id);
          }
        }
        unblock() {
          if (this.ctrl) {
            if (this.disable) for (const t9 of this.disable) this.ctrl.enableGesture(t9, this.id);
            this.disableScroll && this.ctrl.enableScroll(this.id);
          }
        }
        destroy() {
          this.unblock(), this.ctrl = void 0;
        }
      };
      i3 = "backdrop-no-scroll";
      h5 = new class {
        constructor() {
          this.gestureId = 0, this.requestedStart = /* @__PURE__ */ new Map(), this.disabledGestures = /* @__PURE__ */ new Map(), this.disabledScroll = /* @__PURE__ */ new Set();
        }
        createGesture(s8) {
          return new t7(this, this.newID(), s8.name, s8.priority ?? 0, !!s8.disableScroll);
        }
        createBlocker(t9 = {}) {
          return new s5(this, this.newID(), t9.disable, !!t9.disableScroll);
        }
        start(t9, s8, i5) {
          return this.canStart(t9) ? (this.requestedStart.set(s8, i5), true) : (this.requestedStart.delete(s8), false);
        }
        capture(t9, s8, i5) {
          if (!this.start(t9, s8, i5)) return false;
          const h6 = this.requestedStart;
          let e3 = -1e4;
          if (h6.forEach(((t10) => {
            e3 = Math.max(e3, t10);
          })), e3 === i5) {
            this.capturedId = s8, h6.clear();
            const i6 = new CustomEvent("ionGestureCaptured", { detail: { gestureName: t9 } });
            return document.dispatchEvent(i6), true;
          }
          return h6.delete(s8), false;
        }
        release(t9) {
          this.requestedStart.delete(t9), this.capturedId === t9 && (this.capturedId = void 0);
        }
        disableGesture(t9, s8) {
          let i5 = this.disabledGestures.get(t9);
          void 0 === i5 && (i5 = /* @__PURE__ */ new Set(), this.disabledGestures.set(t9, i5)), i5.add(s8);
        }
        enableGesture(t9, s8) {
          const i5 = this.disabledGestures.get(t9);
          void 0 !== i5 && i5.delete(s8);
        }
        disableScroll(t9) {
          this.disabledScroll.add(t9), 1 === this.disabledScroll.size && document.body.classList.add(i3);
        }
        enableScroll(t9) {
          this.disabledScroll.delete(t9), 0 === this.disabledScroll.size && document.body.classList.remove(i3);
        }
        canStart(t9) {
          return void 0 === this.capturedId && !this.isDisabled(t9);
        }
        isCaptured() {
          return void 0 !== this.capturedId;
        }
        isScrollDisabled() {
          return this.disabledScroll.size > 0;
        }
        isDisabled(t9) {
          const s8 = this.disabledGestures.get(t9);
          return !!(s8 && s8.size > 0);
        }
        newID() {
          return this.gestureId++, this.gestureId;
        }
      }();
    }
  });

  // node_modules/@ionic/core/components/p-D0YpjgON.js
  var t8, o3, n4, r6, s6, i4;
  var init_p_D0YpjgON = __esm({
    "node_modules/@ionic/core/components/p-D0YpjgON.js"() {
      init_p_B_gJaBk0();
      t8 = (e3, t9, o5, n6) => {
        const r8 = { capture: false, passive: !!n6.passive };
        let s8, i5;
        return e3.__zone_symbol__addEventListener ? (s8 = "__zone_symbol__addEventListener", i5 = "__zone_symbol__removeEventListener") : (s8 = "addEventListener", i5 = "removeEventListener"), e3[s8](t9, o5, r8), () => {
          e3[i5](t9, o5, r8);
        };
      };
      o3 = (e3) => e3 instanceof Document ? e3 : e3.ownerDocument;
      n4 = (n6) => {
        let c5 = false, a5 = false, d6 = true, u5 = false;
        const v2 = { direction: "x", passive: true, maxAngle: 40, threshold: 10, ...n6 }, l6 = v2.canStart, m5 = v2.onWillStart, p4 = v2.onStart, f6 = v2.onEnd, _2 = v2.notCaptured, h6 = v2.onMove, y6 = v2.threshold, b7 = v2.passive, D4 = v2.blurOnStart, x4 = { type: "pan", startX: 0, startY: 0, startTime: 0, currentX: 0, currentY: 0, velocityX: 0, velocityY: 0, deltaX: 0, deltaY: 0, currentTime: 0, event: void 0, data: void 0 }, E2 = ((e3, t9, o5) => {
          const n7 = o5 * (Math.PI / 180), r8 = "x" === e3, s8 = Math.cos(n7), i5 = t9 * t9;
          let c6 = 0, a6 = 0, d7 = false, u6 = 0;
          return { start(e4, t10) {
            c6 = e4, a6 = t10, u6 = 0, d7 = true;
          }, detect(e4, t10) {
            if (!d7) return false;
            const o6 = e4 - c6, n8 = t10 - a6, v3 = o6 * o6 + n8 * n8;
            if (v3 < i5) return false;
            const l7 = Math.sqrt(v3), m6 = (r8 ? o6 : n8) / l7;
            return u6 = m6 > s8 ? 1 : m6 < -s8 ? -1 : 0, d7 = false, true;
          }, isGesture: () => 0 !== u6, getDirection: () => u6 };
        })(v2.direction, v2.threshold, v2.maxAngle), L4 = h5.createGesture({ name: n6.gestureName, priority: n6.gesturePriority, disableScroll: n6.disableScroll }), X2 = () => {
          c5 && (u5 = false, h6 && h6(x4));
        }, Y2 = () => !!L4.capture() && (c5 = true, d6 = false, x4.startX = x4.currentX, x4.startY = x4.currentY, x4.startTime = x4.currentTime, m5 ? m5(x4).then(g6) : g6(), true), g6 = () => {
          D4 && (() => {
            if ("undefined" != typeof document) {
              const e3 = document.activeElement;
              e3?.blur && e3.blur();
            }
          })(), p4 && p4(x4), d6 = true;
        }, M6 = () => {
          c5 = false, a5 = false, u5 = false, d6 = true, L4.release();
        }, z3 = (e3) => {
          const t9 = c5, o5 = d6;
          M6(), o5 && (r6(x4, e3), t9 ? f6 && f6(x4) : _2 && _2(x4));
        }, A4 = /* @__PURE__ */ ((e3, n7, r8, s8, i5) => {
          let c6, a6, d7, u6, v3, l7, m6, p5 = 0;
          const f7 = (o5) => {
            p5 = Date.now() + 2e3, n7(o5) && (!a6 && r8 && (a6 = t8(e3, "touchmove", r8, i5)), d7 || (d7 = t8(o5.target, "touchend", h7, i5)), u6 || (u6 = t8(o5.target, "touchcancel", h7, i5)));
          }, _3 = (s9) => {
            p5 > Date.now() || n7(s9) && (!l7 && r8 && (l7 = t8(o3(e3), "mousemove", r8, i5)), m6 || (m6 = t8(o3(e3), "mouseup", y7, i5)));
          }, h7 = (e4) => {
            b8(), s8 && s8(e4);
          }, y7 = (e4) => {
            D5(), s8 && s8(e4);
          }, b8 = () => {
            a6 && a6(), d7 && d7(), u6 && u6(), a6 = d7 = u6 = void 0;
          }, D5 = () => {
            l7 && l7(), m6 && m6(), l7 = m6 = void 0;
          }, x5 = () => {
            b8(), D5();
          }, E3 = (o5 = true) => {
            o5 ? (c6 || (c6 = t8(e3, "touchstart", f7, i5)), v3 || (v3 = t8(e3, "mousedown", _3, i5))) : (c6 && c6(), v3 && v3(), c6 = v3 = void 0, x5());
          };
          return { enable: E3, stop: x5, destroy: () => {
            E3(false), s8 = r8 = n7 = void 0;
          } };
        })(v2.el, ((e3) => {
          const t9 = i4(e3);
          return !(a5 || !d6) && (s6(e3, x4), x4.startX = x4.currentX, x4.startY = x4.currentY, x4.startTime = x4.currentTime = t9, x4.velocityX = x4.velocityY = x4.deltaX = x4.deltaY = 0, x4.event = e3, (!l6 || false !== l6(x4)) && (L4.release(), !!L4.start() && (a5 = true, 0 === y6 ? Y2() : (E2.start(x4.startX, x4.startY), true))));
        }), ((e3) => {
          c5 ? !u5 && d6 && (u5 = true, r6(x4, e3), requestAnimationFrame(X2)) : (r6(x4, e3), E2.detect(x4.currentX, x4.currentY) && (E2.isGesture() && Y2() || B3()));
        }), z3, { passive: b7 }), B3 = () => {
          M6(), A4.stop(), _2 && _2(x4);
        };
        return { enable(e3 = true) {
          e3 || (c5 && z3(void 0), M6()), A4.enable(e3);
        }, destroy() {
          L4.destroy(), A4.destroy();
        } };
      };
      r6 = (e3, t9) => {
        if (!t9) return;
        const o5 = e3.currentX, n6 = e3.currentY, r8 = e3.currentTime;
        s6(t9, e3);
        const c5 = e3.currentX, a5 = e3.currentY, d6 = (e3.currentTime = i4(t9)) - r8;
        if (d6 > 0 && d6 < 100) {
          const t10 = (a5 - n6) / d6;
          e3.velocityX = (c5 - o5) / d6 * 0.7 + 0.3 * e3.velocityX, e3.velocityY = 0.7 * t10 + 0.3 * e3.velocityY;
        }
        e3.deltaX = c5 - e3.startX, e3.deltaY = a5 - e3.startY, e3.event = t9;
      };
      s6 = (e3, t9) => {
        let o5 = 0, n6 = 0;
        if (e3) {
          const t10 = e3.changedTouches;
          if (t10 && t10.length > 0) {
            const e4 = t10[0];
            o5 = e4.clientX, n6 = e4.clientY;
          } else void 0 !== e3.pageX && (o5 = e3.pageX, n6 = e3.pageY);
        }
        t9.currentX = o5, t9.currentY = n6;
      };
      i4 = (e3) => e3.timeStamp || Date.now();
    }
  });

  // node_modules/@ionic/core/components/p-CfLk71JL.js
  var p_CfLk71JL_exports = {};
  __export(p_CfLk71JL_exports, {
    createSwipeBackGesture: () => s7
  });
  var s7;
  var init_p_CfLk71JL = __esm({
    "node_modules/@ionic/core/components/p-CfLk71JL.js"() {
      init_p_CAfEgd3V();
      init_p_Dj4J3LkD();
      init_p_D0YpjgON();
      s7 = (s8, e3, n6, a5, c5) => {
        const p4 = s8.ownerDocument.defaultView;
        let i5 = r(s8);
        const m5 = (t9) => i5 ? -t9.deltaX : t9.deltaX;
        return n4({ el: s8, gestureName: "goback-swipe", gesturePriority: 101, threshold: 10, canStart: (t9) => (i5 = r(s8), ((t10) => {
          const { startX: o5 } = t10;
          return i5 ? o5 >= p4.innerWidth - 50 : o5 <= 50;
        })(t9) && e3()), onStart: n6, onMove: (t9) => {
          const o5 = m5(t9);
          a5(o5 / p4.innerWidth);
        }, onEnd: (o5) => {
          const r8 = m5(o5), s9 = p4.innerWidth, e4 = r8 / s9, n7 = ((t9) => i5 ? -t9.velocityX : t9.velocityX)(o5), a6 = n7 >= 0 && (n7 > 0.2 || r8 > s9 / 2), f6 = (a6 ? 1 - e4 : e4) * s9;
          let g6 = 0;
          if (f6 > 5) {
            const t9 = f6 / Math.abs(n7);
            g6 = Math.min(t9, 540);
          }
          c5(a6, e4 <= 0 ? 0.01 : w2(0, e4, 0.9999), g6);
        } });
      };
    }
  });

  // node_modules/@ionic/core/components/ion-nav.js
  init_p_D5PHz5l0();

  // node_modules/@ionic/core/components/p-hHmYLOfE.js
  var t3 = (t9, M6, r8, n6, e3) => h2(t9[1], M6[1], r8[1], n6[1], e3).map(((h6) => a2(t9[0], M6[0], r8[0], n6[0], h6)));
  var a2 = (t9, a5, h6, M6, r8) => r8 * (3 * a5 * Math.pow(r8 - 1, 2) + r8 * (-3 * h6 * r8 + 3 * h6 + M6 * r8)) - t9 * Math.pow(r8 - 1, 3);
  var h2 = (t9, a5, h6, r8, n6) => M2((r8 -= n6) - 3 * (h6 -= n6) + 3 * (a5 -= n6) - (t9 -= n6), 3 * h6 - 6 * a5 + 3 * t9, 3 * a5 - 3 * t9, t9).filter(((t10) => t10 >= 0 && t10 <= 1));
  var M2 = (t9, a5, h6, M6) => {
    if (0 === t9) return ((t10, a6, h7) => {
      const M7 = a6 * a6 - 4 * t10 * h7;
      return M7 < 0 ? [] : [(-a6 + Math.sqrt(M7)) / (2 * t10), (-a6 - Math.sqrt(M7)) / (2 * t10)];
    })(a5, h6, M6);
    const r8 = (3 * (h6 /= t9) - (a5 /= t9) * a5) / 3, n6 = (2 * a5 * a5 * a5 - 9 * a5 * h6 + 27 * (M6 /= t9)) / 27;
    if (0 === r8) return [Math.pow(-n6, 1 / 3)];
    if (0 === n6) return [Math.sqrt(-r8), -Math.sqrt(-r8)];
    const e3 = Math.pow(n6 / 2, 2) + Math.pow(r8 / 3, 3);
    if (0 === e3) return [Math.pow(n6 / 2, 0.5) - a5 / 3];
    if (e3 > 0) return [Math.pow(-n6 / 2 + Math.sqrt(e3), 1 / 3) - Math.pow(n6 / 2 + Math.sqrt(e3), 1 / 3) - a5 / 3];
    const u5 = Math.sqrt(Math.pow(-r8 / 3, 3)), o5 = Math.acos(-n6 / (2 * Math.sqrt(Math.pow(-r8 / 3, 3)))), s8 = 2 * Math.pow(u5, 1 / 3);
    return [s8 * Math.cos(o5 / 3) - a5 / 3, s8 * Math.cos((o5 + 2 * Math.PI) / 3) - a5 / 3, s8 * Math.cos((o5 + 4 * Math.PI) / 3) - a5 / 3];
  };

  // node_modules/@ionic/core/components/ion-nav.js
  init_p_CAfEgd3V();
  init_p_B00A59pk();

  // node_modules/@ionic/core/components/p-BIYVIrFx.js
  init_p_D5PHz5l0();
  var a4 = (o5) => c3(o5);
  var d4 = (o5, i5) => ("string" == typeof o5 && (i5 = o5, o5 = void 0), a4(o5).includes(i5));
  var c3 = (o5 = window) => {
    if (void 0 === o5) return [];
    o5.Ionic = o5.Ionic || {};
    let i5 = o5.Ionic.platforms;
    return null == i5 && (i5 = o5.Ionic.platforms = p3(o5), i5.forEach(((i6) => o5.document.documentElement.classList.add(`plt-${i6}`)))), i5;
  };
  var p3 = (i5) => {
    const t9 = e.get("platform");
    return Object.keys(g3).filter(((o5) => {
      const e3 = t9?.[o5];
      return "function" == typeof e3 ? e3(i5) : g3[o5](i5);
    }));
  };
  var l5 = (o5) => !!b3(o5, /iPad/i) || !(!b3(o5, /Macintosh/i) || !f5(o5));
  var m3 = (o5) => b3(o5, /android|sink/i);
  var f5 = (o5) => y3(o5, "(any-pointer:coarse)");
  var u4 = (o5) => h4(o5) || w4(o5);
  var h4 = (o5) => !!(o5.cordova || o5.phonegap || o5.PhoneGap);
  var w4 = (o5) => {
    const i5 = o5.Capacitor;
    return !!i5?.isNativePlatform?.();
  };
  var b3 = (o5, i5) => i5.test(o5.navigator.userAgent);
  var y3 = (o5, i5) => o5.matchMedia?.(i5).matches;
  var g3 = { ipad: l5, iphone: (o5) => b3(o5, /iPhone/i), ios: (o5) => b3(o5, /iPhone|iPod/i) || l5(o5), android: m3, phablet: (o5) => {
    const i5 = o5.innerWidth, t9 = o5.innerHeight, e3 = Math.min(i5, t9), n6 = Math.max(i5, t9);
    return e3 > 390 && e3 < 520 && n6 > 620 && n6 < 800;
  }, tablet: (o5) => {
    const i5 = o5.innerWidth, t9 = o5.innerHeight, e3 = Math.min(i5, t9), n6 = Math.max(i5, t9);
    return l5(o5) || ((o6) => m3(o6) && !b3(o6, /mobile/i))(o5) || e3 > 460 && e3 < 820 && n6 > 780 && n6 < 1400;
  }, cordova: h4, capacitor: w4, electron: (o5) => b3(o5, /electron/i), pwa: (o5) => !(!o5.matchMedia?.("(display-mode: standalone)").matches && !o5.navigator.standalone), mobile: f5, mobileweb: (o5) => f5(o5) && !u4(o5), desktop: (o5) => !f5(o5), hybrid: u4 };
  var M4;
  var P3 = (o5) => o5 && Yt(o5) || M4;

  // node_modules/@ionic/core/components/p-NL9pFJ99.js
  init_p_CAfEgd3V();
  var t6 = async (t9, o5, r8, n6, i5, s8) => {
    if (t9) return t9.attachViewToDom(o5, r8, i5, n6);
    if (!(s8 || "string" == typeof r8 || r8 instanceof HTMLElement)) throw new Error("framework delegate is missing");
    const a5 = "string" == typeof r8 ? o5.ownerDocument?.createElement(r8) : r8;
    return n6 && n6.forEach(((e3) => a5.classList.add(e3))), i5 && Object.assign(a5, i5), o5.appendChild(a5), await new Promise(((t10) => n2(a5, t10))), a5;
  };

  // node_modules/@ionic/core/components/ion-nav.js
  var g4 = class {
    constructor(t9, s8) {
      this.component = t9, this.params = s8, this.state = 1;
    }
    async init(t9) {
      if (this.state = 2, !this.element) {
        const s8 = this.component;
        this.element = await t6(this.delegate, t9, s8, ["ion-page", "ion-page-invisible"], this.params);
      }
    }
    _destroy() {
      x2(3 !== this.state, "view state must be ATTACHED");
      const t9 = this.element;
      t9 && (this.delegate ? this.delegate.removeViewFromDom(t9.parentElement, t9) : t9.remove()), this.nav = void 0, this.state = 3;
    }
  };
  var b4 = (t9, s8) => t9 ? t9 instanceof g4 ? t9 : new g4(t9, s8) : null;
  var y4 = Kn(class extends A {
    constructor(t9) {
      super(), false !== t9 && this.__registerHost(), this.__attachShadow(), this.ionNavWillLoad = nn(this, "ionNavWillLoad", 7), this.ionNavWillChange = nn(this, "ionNavWillChange", 3), this.ionNavDidChange = nn(this, "ionNavDidChange", 3), this.transInstr = [], this.gestureOrAnimationInProgress = false, this.isTransitioning = false, this.destroyed = false, this.views = [], this.didLoad = false, this.animated = true;
    }
    swipeGestureChanged() {
      this.gesture && this.gesture.enable(true === this.swipeGesture);
    }
    rootChanged() {
      void 0 !== this.root && false !== this.didLoad && this.setRoot(this.root, this.rootParams);
    }
    componentWillLoad() {
      if (void 0 === this.swipeGesture) {
        const t9 = P3(this);
        this.swipeGesture = e.getBoolean("swipeBackEnabled", "ios" === t9);
      }
      this.ionNavWillLoad.emit();
    }
    async componentDidLoad() {
      this.didLoad = true, this.rootChanged(), this.gesture = (await Promise.resolve().then(() => (init_p_CfLk71JL(), p_CfLk71JL_exports))).createSwipeBackGesture(this.el, this.canStart.bind(this), this.onStart.bind(this), this.onMove.bind(this), this.onEnd.bind(this)), this.swipeGestureChanged();
    }
    connectedCallback() {
      this.destroyed = false;
    }
    disconnectedCallback() {
      for (const t9 of this.views) j2(t9.element, l3), t9._destroy();
      this.gesture && (this.gesture.destroy(), this.gesture = void 0), this.unblockSwipeClicks && (this.unblockSwipeClicks(), this.unblockSwipeClicks = void 0, this.gestureOrAnimationInProgress = false), this.transInstr.length = 0, this.views.length = 0, this.destroyed = true;
    }
    push(t9, s8, i5, e3) {
      return this.insert(-1, t9, s8, i5, e3);
    }
    insert(t9, s8, i5, e3, o5) {
      return this.insertPages(t9, [{ component: s8, componentProps: i5 }], e3, o5);
    }
    insertPages(t9, s8, i5, e3) {
      return this.queueTrns({ insertStart: t9, insertViews: s8, opts: i5 }, e3);
    }
    pop(t9, s8) {
      return this.removeIndex(-1, 1, t9, s8);
    }
    popTo(t9, s8, i5) {
      const e3 = { removeStart: -1, removeCount: -1, opts: s8 };
      return "object" == typeof t9 && t9.component ? (e3.removeView = t9, e3.removeStart = 1) : "number" == typeof t9 && (e3.removeStart = t9 + 1), this.queueTrns(e3, i5);
    }
    popToRoot(t9, s8) {
      return this.removeIndex(1, -1, t9, s8);
    }
    removeIndex(t9, s8 = 1, i5, e3) {
      return this.queueTrns({ removeStart: t9, removeCount: s8, opts: i5 }, e3);
    }
    setRoot(t9, s8, i5, e3) {
      return this.setPages([{ component: t9, componentProps: s8 }], i5, e3);
    }
    setPages(t9, s8, i5) {
      return s8 ??= {}, true !== s8.animated && (s8.animated = false), this.queueTrns({ insertStart: 0, insertViews: t9, removeStart: 0, removeCount: -1, opts: s8 }, i5);
    }
    async getActive() {
      return this.getActiveSync();
    }
    async getByIndex(t9) {
      return this.views[t9];
    }
    async canGoBack(t9) {
      return this.canGoBackSync(t9);
    }
    async getPrevious(t9) {
      return this.getPreviousSync(t9);
    }
    async getLength() {
      return Promise.resolve(this.views.length);
    }
    getActiveSync() {
      return this.views[this.views.length - 1];
    }
    canGoBackSync(t9 = this.getActiveSync()) {
      return !(!t9 || !this.getPreviousSync(t9));
    }
    getPreviousSync(t9 = this.getActiveSync()) {
      if (!t9) return;
      const s8 = this.views, i5 = s8.indexOf(t9);
      return i5 > 0 ? s8[i5 - 1] : void 0;
    }
    async queueTrns(t9, s8) {
      if (this.isTransitioning && t9.opts?.skipIfBusy) return false;
      const i5 = new Promise(((s9, i6) => {
        t9.resolve = s9, t9.reject = i6;
      }));
      return t9.done = s8, 0 === t9.insertViews?.length && (t9.insertViews = void 0), this.transInstr.push(t9), this.nextTrns(), i5;
    }
    success(t9, s8) {
      this.destroyed ? this.fireError("nav controller was destroyed", s8) : (s8.done && s8.done(t9.hasCompleted, t9.requiresTransition, t9.enteringView, t9.leavingView, t9.direction), s8.resolve(t9.hasCompleted));
    }
    failed(t9, s8) {
      this.destroyed ? this.fireError("nav controller was destroyed", s8) : (this.transInstr.length = 0, this.fireError(t9, s8));
    }
    fireError(t9, s8) {
      s8.done && s8.done(false, false, t9), s8.reject && !this.destroyed ? s8.reject(t9) : s8.resolve(false);
    }
    nextTrns() {
      if (this.isTransitioning) return false;
      const t9 = this.transInstr.shift();
      return !!t9 && (this.runTransition(t9), true);
    }
    async runTransition(t9) {
      try {
        this.ionNavWillChange.emit(), this.isTransitioning = true, this.prepareTI(t9);
        const s8 = this.getActiveSync(), i5 = this.getEnteringView(t9, s8);
        if (!s8 && !i5) throw Error("no views in the stack to be removed");
        i5 && 1 === i5.state && await i5.init(this.el), this.postViewInit(i5, s8, t9);
        const e3 = (t9.enteringRequiresTransition || t9.leavingRequiresTransition) && i5 !== s8;
        let o5;
        e3 && t9.opts && s8 && ("back" === t9.opts.direction && (t9.opts.animationBuilder = t9.opts.animationBuilder || i5?.animationBuilder), s8.animationBuilder = t9.opts.animationBuilder), o5 = e3 ? await this.transition(i5, s8, t9) : { hasCompleted: true, requiresTransition: false }, this.success(o5, t9), this.ionNavDidChange.emit();
      } catch (s8) {
        this.failed(s8, t9);
      }
      this.isTransitioning = false, this.nextTrns();
    }
    prepareTI(t9) {
      const s8 = this.views.length;
      if (t9.opts ??= {}, t9.opts.delegate ??= this.delegate, void 0 !== t9.removeView) {
        x2(void 0 !== t9.removeStart, "removeView needs removeStart"), x2(void 0 !== t9.removeCount, "removeView needs removeCount");
        const s9 = this.views.indexOf(t9.removeView);
        if (s9 < 0) throw Error("removeView was not found");
        t9.removeStart += s9;
      }
      void 0 !== t9.removeStart && (t9.removeStart < 0 && (t9.removeStart = s8 - 1), t9.removeCount < 0 && (t9.removeCount = s8 - t9.removeStart), t9.leavingRequiresTransition = t9.removeCount > 0 && t9.removeStart + t9.removeCount === s8), t9.insertViews && ((t9.insertStart < 0 || t9.insertStart > s8) && (t9.insertStart = s8), t9.enteringRequiresTransition = t9.insertStart === s8);
      const i5 = t9.insertViews;
      if (!i5) return;
      x2(i5.length > 0, "length can not be zero");
      const e3 = ((t10) => t10.map(((t11) => t11 instanceof g4 ? t11 : "component" in t11 ? b4(t11.component, null === t11.componentProps ? void 0 : t11.componentProps) : b4(t11, void 0))).filter(((t11) => null !== t11)))(i5);
      if (0 === e3.length) throw Error("invalid views to insert");
      for (const s9 of e3) {
        s9.delegate = t9.opts.delegate;
        const i6 = s9.nav;
        if (i6 && i6 !== this) throw Error("inserted view was already inserted");
        if (3 === s9.state) throw Error("inserted view was already destroyed");
      }
      t9.insertViews = e3;
    }
    getEnteringView(t9, s8) {
      const i5 = t9.insertViews;
      if (void 0 !== i5) return i5[i5.length - 1];
      const e3 = t9.removeStart;
      if (void 0 !== e3) {
        const i6 = this.views, o5 = e3 + t9.removeCount;
        for (let t10 = i6.length - 1; t10 >= 0; t10--) {
          const n6 = i6[t10];
          if ((t10 < e3 || t10 >= o5) && n6 !== s8) return n6;
        }
      }
    }
    postViewInit(t9, s8, i5) {
      x2(s8 || t9, "Both leavingView and enteringView are null"), x2(i5.resolve, "resolve must be valid"), x2(i5.reject, "reject must be valid");
      const e3 = i5.opts, { insertViews: n6, removeStart: r8, removeCount: h6 } = i5;
      let d6;
      if (void 0 !== r8 && void 0 !== h6) {
        x2(r8 >= 0, "removeStart can not be negative"), x2(h6 >= 0, "removeCount can not be negative"), d6 = [];
        for (let i6 = r8; i6 < r8 + h6; i6++) {
          const e4 = this.views[i6];
          void 0 !== e4 && e4 !== t9 && e4 !== s8 && d6.push(e4);
        }
        e3.direction ??= "back";
      }
      const u5 = this.views.length + (n6?.length ?? 0) - (h6 ?? 0);
      if (x2(u5 >= 0, "final balance can not be negative"), 0 === u5) throw d("[ion-nav] - You can't remove all the pages in the navigation stack. nav.pop() is probably called too many times.", this, this.el), Error("navigation stack needs at least one root page");
      if (n6) {
        let t10 = i5.insertStart;
        for (const s9 of n6) this.insertViewAt(s9, t10), t10++;
        i5.enteringRequiresTransition && (e3.direction ??= "forward");
      }
      if (d6 && d6.length > 0) {
        for (const t10 of d6) j2(t10.element, s3), j2(t10.element, c2), j2(t10.element, l3);
        for (const t10 of d6) this.destroyView(t10);
      }
    }
    async transition(t9, s8, i5) {
      const o5 = i5.opts, n6 = o5.progressAnimation ? (t10) => {
        void 0 === t10 || this.gestureOrAnimationInProgress ? this.sbAni = t10 : (this.gestureOrAnimationInProgress = true, t10.onFinish((() => {
          this.gestureOrAnimationInProgress = false;
        }), { oneTimeCallback: true }), t10.progressEnd(0, 0, 0));
      } : void 0, r8 = P3(this), h6 = t9.element, a5 = s8 && s8.element, c5 = { mode: r8, showGoBack: this.canGoBackSync(t9), baseEl: this.el, progressCallback: n6, animated: this.animated && e.getBoolean("animated", true), enteringEl: h6, leavingEl: a5, ...o5, animationBuilder: o5.animationBuilder || this.animation || e.get("navAnimation") }, { hasCompleted: u5 } = await v(c5);
      return this.transitionFinish(u5, t9, s8, o5);
    }
    transitionFinish(t9, s8, i5, e3) {
      const o5 = t9 ? s8 : i5;
      return o5 && this.unmountInactiveViews(o5), { hasCompleted: t9, requiresTransition: true, enteringView: s8, leavingView: i5, direction: e3.direction };
    }
    insertViewAt(t9, s8) {
      const i5 = this.views, e3 = i5.indexOf(t9);
      e3 > -1 ? (x2(t9.nav === this, "view is not part of the nav"), i5.splice(e3, 1), i5.splice(s8, 0, t9)) : (x2(!t9.nav, "nav is used"), t9.nav = this, i5.splice(s8, 0, t9));
    }
    removeView(t9) {
      x2(2 === t9.state || 3 === t9.state, "view state should be loaded or destroyed");
      const s8 = this.views, i5 = s8.indexOf(t9);
      x2(i5 > -1, "view must be part of the stack"), i5 >= 0 && s8.splice(i5, 1);
    }
    destroyView(t9) {
      t9._destroy(), this.removeView(t9);
    }
    unmountInactiveViews(t9) {
      if (this.destroyed) return;
      const s8 = this.views, i5 = s8.indexOf(t9);
      for (let t10 = s8.length - 1; t10 >= 0; t10--) {
        const e3 = s8[t10], o5 = e3.element;
        o5 && (t10 > i5 ? (j2(o5, l3), this.destroyView(e3)) : t10 < i5 && L2(o5, true));
      }
    }
    canStart() {
      return !this.gestureOrAnimationInProgress && !!this.swipeGesture && !this.isTransitioning && 0 === this.transInstr.length && this.canGoBackSync();
    }
    onStart() {
      this.gestureOrAnimationInProgress = true, this.animated && e.getBoolean("animated", true) ? this.pop({ direction: "back", progressAnimation: true }) : this.unblockSwipeClicks = U2(this.el);
    }
    onMove(t9) {
      this.sbAni && this.sbAni.progressStep(t9);
    }
    onEnd(t9, s8, i5) {
      if (this.sbAni) {
        this.sbAni.onFinish((() => {
          this.gestureOrAnimationInProgress = false;
        }), { oneTimeCallback: true });
        let e3 = t9 ? -1e-3 : 1e-3;
        t9 ? e3 += t3([0, 0], [0.32, 0.72], [0, 1], [1, 1], s8)[0] : (this.sbAni.easing("cubic-bezier(1, 0, 0.68, 0.28)"), e3 += t3([0, 0], [1, 0], [0.68, 0.28], [1, 1], s8)[0]), this.sbAni.progressEnd(t9 ? 1 : 0, e3, i5);
      } else {
        this.gestureOrAnimationInProgress = false;
        const { unblockSwipeClicks: s9 } = this;
        s9 && (this.unblockSwipeClicks = void 0, t9 && this.pop({ direction: "back" }), s9());
      }
    }
    render() {
      return Rt("slot", { key: "c5cac2d78cd795c13ff99c81fe1aa4b1eb56a26e" });
    }
    get el() {
      return this;
    }
    static get watchers() {
      return { swipeGesture: [{ swipeGestureChanged: 0 }], root: [{ rootChanged: 0 }] };
    }
    static get style() {
      return ":host{left:0;right:0;top:0;bottom:0;position:absolute;contain:layout size style;z-index:0}";
    }
  }, [257, "ion-nav", { delegate: [16], swipeGesture: [1028, "swipe-gesture"], animated: [4], animation: [16], rootParams: [16], root: [1], push: [64], insert: [64], insertPages: [64], pop: [64], popTo: [64], popToRoot: [64], removeIndex: [64], setRoot: [64], setPages: [64], getActive: [64], getByIndex: [64], canGoBack: [64], getPrevious: [64], getLength: [64] }, void 0, { swipeGesture: [{ swipeGestureChanged: 0 }], root: [{ rootChanged: 0 }] }]);
  var k3 = function() {
    "undefined" != typeof customElements && ["ion-nav"].forEach(((t9) => {
      "ion-nav" === t9 && (customElements.get(re(t9)) || customElements.define(re(t9), y4));
    }));
  };

  // node_modules/@ionic/core/components/p-CHNTFpqw.js
  init_p_D5PHz5l0();
  init_p_CAfEgd3V();

  // node_modules/@ionic/core/components/p-Cmu4W7WJ.js
  init_p_CAfEgd3V();
  var j3 = (n6) => ({ create: (e3) => F2(n6, e3), dismiss: (e3, t9, o5) => L3(document, e3, t9, n6, o5), getTop: async () => $3(document, n6) });
  var B2 = j3("ion-alert");
  var C3 = j3("ion-action-sheet");
  var A3 = j3("ion-loading");
  var I2 = j3("ion-modal");
  var P4 = j3("ion-popover");
  var D3 = j3("ion-toast");
  var F2 = (n6, e3) => "undefined" != typeof window && void 0 !== window.customElements ? window.customElements.whenDefined(n6).then((() => {
    const o5 = document.createElement(n6);
    return o5.classList.add("overlay-hidden"), Object.assign(o5, { ...e3, hasController: true }), W3(document).appendChild(o5), new Promise(((n7) => n2(o5, n7)));
  })) : Promise.resolve();
  var L3 = (n6, e3, t9, o5, i5) => {
    const a5 = $3(n6, o5, i5);
    return a5 ? a5.dismiss(e3, t9) : Promise.reject("overlay does not exist");
  };
  var M5 = (n6, e3) => ((n7, e4) => (void 0 === e4 && (e4 = "ion-alert,ion-action-sheet,ion-loading,ion-modal,ion-popover,ion-toast"), Array.from(n7.querySelectorAll(e4)).filter(((n8) => n8.overlayIndex > 0))))(n6, e3).filter(((n7) => !n7.classList.contains("overlay-hidden")));
  var $3 = (n6, e3, t9) => {
    const o5 = M5(n6, e3);
    return (void 0 === t9 ? o5 : o5.filter(((n7) => n7.id === t9))).slice(-1)[0];
  };
  var W3 = (n6) => n6.querySelector("ion-app") || n6.body;
  var en2 = ["", "100%", "100vw", "100vh", "100dvw", "100dvh", "100svw", "100svh"];
  var tn2 = ["auto", "fit-content", "min-content", "max-content"];
  var on2 = (n6) => {
    const e3 = n6.trim().toLowerCase();
    return en2.includes(e3) ? "fullscreen" : tn2.some(((n7) => e3.endsWith(n7))) ? "content" : "definite";
  };

  // node_modules/@ionic/core/components/p-CHNTFpqw.js
  init_p_Dj4J3LkD();

  // node_modules/@ionic/core/components/p-byZM6qHV.js
  var n5 = (n6, o5) => null !== o5.closest(n6);
  var o4 = (n6, o5) => "string" == typeof n6 && n6.length > 0 ? { "ion-color": true, [`ion-color-${n6}`]: true, ...o5 } : o5;

  // node_modules/@ionic/core/components/p-CHNTFpqw.js
  var b6 = Kn(class extends A {
    constructor(t9) {
      super(), false !== t9 && this.__registerHost(), this.__attachShadow(), this.ionScrollStart = nn(this, "ionScrollStart", 7), this.ionScroll = nn(this, "ionScroll", 7), this.ionScrollEnd = nn(this, "ionScrollEnd", 7), this.watchDog = null, this.isScrolling = false, this.lastScroll = 0, this.queued = false, this.cTop = -1, this.cBottom = -1, this.isMainContent = true, this.resizeTimeout = null, this.inheritedAttributes = {}, this.tabsElement = null, this.detail = { scrollTop: 0, scrollLeft: 0, type: "scroll", event: void 0, startX: 0, startY: 0, startTime: 0, currentX: 0, currentY: 0, velocityX: 0, velocityY: 0, deltaX: 0, deltaY: 0, currentTime: 0, data: void 0, isScrolling: true }, this.sizeToContent = false, this.fullscreen = false, this.fixedSlotPlacement = "after", this.scrollX = false, this.scrollY = true, this.scrollEvents = false;
    }
    fullscreenChanged() {
      this.setupFullscreenResizeObserver();
    }
    componentWillLoad() {
      this.inheritedAttributes = u2(this.el), this.sizeToContent = this.readSizeToContent();
    }
    connectedCallback() {
      if (this.isMainContent = null === this.el.closest("ion-menu, ion-popover, ion-modal"), o(this.el)) {
        const t9 = this.tabsElement = this.el.closest("ion-tabs");
        null !== t9 && (this.tabsLoadCallback = () => this.resize(), t9.addEventListener("ionTabBarLoaded", this.tabsLoadCallback));
      }
      this.setupFullscreenResizeObserver(), this.updateSizeToContent();
    }
    componentDidLoad() {
      this.setupFullscreenResizeObserver();
    }
    disconnectedCallback() {
      if (this.onScrollEnd(), o(this.el)) {
        const { tabsElement: t9, tabsLoadCallback: o5 } = this;
        null !== t9 && void 0 !== o5 && t9.removeEventListener("ionTabBarLoaded", o5), this.tabsElement = null, this.tabsLoadCallback = void 0;
      }
      this.resizeTimeout && (clearTimeout(this.resizeTimeout), this.resizeTimeout = null), this.destroyFullscreenResizeObserver();
    }
    setupFullscreenResizeObserver() {
      "undefined" != typeof ResizeObserver && (this.fullscreen && !n5("ion-popover", this.el) ? void 0 === this.fullscreenResizeObserver && (this.fullscreenResizeObserver = new ResizeObserver((() => {
        null !== this.el.offsetParent && this.resize();
      })), this.fullscreenResizeObserver.observe(this.el)) : this.destroyFullscreenResizeObserver());
    }
    updateSizeToContent() {
      J((() => {
        this.sizeToContent = this.readSizeToContent();
      }));
    }
    destroyFullscreenResizeObserver() {
      void 0 !== this.fullscreenResizeObserver && (this.fullscreenResizeObserver.disconnect(), this.fullscreenResizeObserver = void 0);
    }
    onResize() {
      this.resizeTimeout && (clearTimeout(this.resizeTimeout), this.resizeTimeout = null), this.resizeTimeout = setTimeout((() => {
        null !== this.el.offsetParent && this.resize();
      }), 100);
    }
    shouldForceOverscroll() {
      const { forceOverscroll: t9 } = this, o5 = P3(this);
      return void 0 === t9 ? "ios" === o5 && d4("ios") : t9;
    }
    readSizeToContent() {
      if (n5("ion-popover", this.el)) return true;
      const t9 = this.el.closest("ion-modal");
      if (null === t9) return false;
      const o5 = getComputedStyle(t9).getPropertyValue("--height");
      return "content" === on2(o5);
    }
    resize() {
      this.updateSizeToContent(), this.fullscreen ? J((() => this.readDimensions())) : 0 === this.cTop && 0 === this.cBottom || (this.cTop = this.cBottom = 0, Vn(this));
    }
    async recalculateDimensions() {
      J((() => this.readDimensions())), this.updateSizeToContent();
    }
    readDimensions() {
      const t9 = g5(this.el), o5 = Math.max(this.el.offsetTop, 0), i5 = Math.max(t9.offsetHeight - o5 - this.el.offsetHeight, 0);
      (o5 !== this.cTop || i5 !== this.cBottom) && (this.cTop = o5, this.cBottom = i5, Vn(this));
    }
    onScroll(t9) {
      const o5 = Date.now(), i5 = !this.isScrolling;
      this.lastScroll = o5, i5 && this.onScrollStart(), !this.queued && this.scrollEvents && (this.queued = true, J(((o6) => {
        this.queued = false, this.detail.event = t9, x3(this.detail, this.scrollEl, o6, i5), this.ionScroll.emit(this.detail);
      })));
    }
    async getScrollElement() {
      return this.scrollEl || await new Promise(((t9) => n2(this.el, t9))), Promise.resolve(this.scrollEl);
    }
    async getBackgroundElement() {
      return this.backgroundContentEl || await new Promise(((t9) => n2(this.el, t9))), Promise.resolve(this.backgroundContentEl);
    }
    scrollToTop(t9 = 0) {
      return this.scrollToPoint(void 0, 0, t9);
    }
    async scrollToBottom(t9 = 0) {
      const o5 = await this.getScrollElement();
      return this.scrollToPoint(void 0, o5.scrollHeight - o5.clientHeight, t9);
    }
    async scrollByPoint(t9, o5, i5) {
      const s8 = await this.getScrollElement();
      return this.scrollToPoint(t9 + s8.scrollLeft, o5 + s8.scrollTop, i5);
    }
    async scrollToPoint(t9, o5, i5 = 0) {
      const s8 = await this.getScrollElement();
      if (i5 < 32) return null != o5 && (s8.scrollTop = o5), void (null != t9 && (s8.scrollLeft = t9));
      let e3, n6 = 0;
      const r8 = new Promise(((t10) => e3 = t10)), l6 = s8.scrollTop, a5 = s8.scrollLeft, c5 = null != o5 ? o5 - l6 : 0, h6 = null != t9 ? t9 - a5 : 0, d6 = (t10) => {
        const o6 = Math.min(1, (t10 - n6) / i5) - 1, r9 = Math.pow(o6, 3) + 1;
        0 !== c5 && (s8.scrollTop = Math.floor(r9 * c5 + l6)), 0 !== h6 && (s8.scrollLeft = Math.floor(r9 * h6 + a5)), r9 < 1 ? requestAnimationFrame(d6) : e3();
      };
      return requestAnimationFrame(((t10) => {
        n6 = t10, d6(t10);
      })), r8;
    }
    onScrollStart() {
      this.isScrolling = true, this.ionScrollStart.emit({ isScrolling: true }), this.watchDog && clearInterval(this.watchDog), this.watchDog = setInterval((() => {
        this.lastScroll < Date.now() - 120 && this.onScrollEnd();
      }), 100);
    }
    onScrollEnd() {
      this.watchDog && clearInterval(this.watchDog), this.watchDog = null, this.isScrolling && (this.isScrolling = false, this.ionScrollEnd.emit({ isScrolling: false }));
    }
    render() {
      const { fixedSlotPlacement: t9, inheritedAttributes: o5, isMainContent: i5, scrollX: s8, scrollY: e3, el: l6 } = this, a5 = r(l6) ? "rtl" : "ltr", c5 = P3(this), h6 = this.shouldForceOverscroll(), d6 = "ios" === c5;
      return this.resize(), Rt(_t, { key: "e1013621096729354ef92915af52dd823e69fdff", role: i5 ? "main" : void 0, class: o4(this.color, { [c5]: true, "content-fullscreen": this.fullscreen, "content-sizing": this.sizeToContent, overscroll: h6, [`content-${a5}`]: true }), style: { "--offset-top": `${this.cTop}px`, "--offset-bottom": `${this.cBottom}px` }, ...o5 }, Rt("div", { key: "3d8649b164d6324beaa1bc50e1d204ad06c2ec1a", ref: (t10) => this.backgroundContentEl = t10, id: "background-content", part: "background" }), "before" === t9 ? Rt("slot", { name: "fixed" }) : null, Rt("div", { key: "dd2d3bed8690b4f5027a43f5ec60e7e7df18106d", class: { "inner-scroll": true, "scroll-x": s8, "scroll-y": e3, overscroll: (s8 || e3) && h6 }, ref: (t10) => this.scrollEl = t10, onScroll: this.scrollEvents ? (t10) => this.onScroll(t10) : void 0, part: "scroll" }, Rt("slot", { key: "dc3d4584d9e9afd43699525a619b8e873078fbbf" })), d6 ? Rt("div", { class: "transition-effect" }, Rt("div", { class: "transition-cover" }), Rt("div", { class: "transition-shadow" })) : null, "after" === t9 ? Rt("slot", { name: "fixed" }) : null);
    }
    get el() {
      return this;
    }
    static get watchers() {
      return { fullscreen: [{ fullscreenChanged: 0 }] };
    }
    static get style() {
      return ':host{--background:var(--ion-background-color, #fff);--color:var(--ion-text-color, #000);--padding-top:0px;--padding-bottom:0px;--padding-start:0px;--padding-end:0px;--keyboard-offset:0px;--offset-top:0px;--offset-bottom:0px;--overflow:auto;display:block;position:relative;-ms-flex:1;flex:1;width:100%;height:100%;margin:0 !important;padding:0 !important;font-family:var(--ion-font-family, inherit);contain:size style}:host(.ion-color) .inner-scroll{background:var(--ion-color-base);color:var(--ion-color-contrast)}#background-content{left:0px;right:0px;top:calc(var(--offset-top) * -1);bottom:calc(var(--offset-bottom) * -1);position:absolute;background:var(--background)}.inner-scroll{left:0px;right:0px;top:calc(var(--offset-top) * -1);bottom:calc(var(--offset-bottom) * -1);-webkit-padding-start:var(--padding-start);padding-inline-start:var(--padding-start);-webkit-padding-end:var(--padding-end);padding-inline-end:var(--padding-end);padding-top:calc(var(--padding-top) + var(--offset-top));padding-bottom:calc(var(--padding-bottom) + var(--keyboard-offset) + var(--offset-bottom) + var(--internal-content-safe-area-padding-bottom, 0px));position:absolute;color:var(--color);-webkit-box-sizing:border-box;box-sizing:border-box;overflow:hidden;-ms-touch-action:pan-x pan-y pinch-zoom;touch-action:pan-x pan-y pinch-zoom}.scroll-y,.scroll-x{-webkit-overflow-scrolling:touch;z-index:0;will-change:scroll-position}.scroll-y{overflow-y:var(--overflow);overscroll-behavior-y:contain}.scroll-x{overflow-x:var(--overflow);overscroll-behavior-x:contain}.overscroll::before,.overscroll::after{position:absolute;width:1px;height:1px;content:""}.overscroll::before{bottom:-1px}.overscroll::after{top:-1px}:host(.content-sizing){display:-ms-flexbox;display:flex;-ms-flex-direction:column;flex-direction:column;min-height:0;contain:none}:host(.content-sizing) .inner-scroll{position:relative;top:0;bottom:0;margin-top:calc(var(--offset-top) * -1);margin-bottom:calc(var(--offset-bottom) * -1)}.transition-effect{display:none;position:absolute;width:100%;height:100vh;opacity:0;pointer-events:none}:host(.content-ltr) .transition-effect{left:-100%;}:host(.content-rtl) .transition-effect{right:-100%;}.transition-cover{position:absolute;right:0;width:100%;height:100%;background:black;opacity:0.1}.transition-shadow{display:block;position:absolute;width:100%;height:100%;-webkit-box-shadow:inset -9px 0 9px 0 rgba(0, 0, 100, 0.03);box-shadow:inset -9px 0 9px 0 rgba(0, 0, 100, 0.03)}:host(.content-ltr) .transition-shadow{right:0;}:host(.content-rtl) .transition-shadow{left:0;-webkit-transform:scaleX(-1);transform:scaleX(-1)}::slotted([slot=fixed]){position:absolute;-webkit-transform:translateZ(0);transform:translateZ(0)}';
    }
  }, [257, "ion-content", { color: [513], fullscreen: [4], fixedSlotPlacement: [1, "fixed-slot-placement"], forceOverscroll: [1028, "force-overscroll"], scrollX: [4, "scroll-x"], scrollY: [4, "scroll-y"], scrollEvents: [4, "scroll-events"], sizeToContent: [32], recalculateDimensions: [64], getScrollElement: [64], getBackgroundElement: [64], scrollToTop: [64], scrollToBottom: [64], scrollByPoint: [64], scrollToPoint: [64] }, [[9, "resize", "onResize"]], { fullscreen: [{ fullscreenChanged: 0 }] }]);
  var g5 = (t9) => {
    const o5 = t9.closest("ion-tabs");
    if (o5) return o5;
    return t9.closest("ion-app, ion-page, .ion-page, page-inner, .popover-content") || ((t10) => t10.parentElement ? t10.parentElement : t10.parentNode?.host ? t10.parentNode.host : null)(t9);
  };
  var x3 = (t9, o5, i5, s8) => {
    const e3 = t9.currentX, n6 = t9.currentY, r8 = o5.scrollLeft, l6 = o5.scrollTop, a5 = i5 - t9.currentTime;
    if (s8 && (t9.startTime = i5, t9.startX = r8, t9.startY = l6, t9.velocityX = t9.velocityY = 0), t9.currentTime = i5, t9.currentX = t9.scrollLeft = r8, t9.currentY = t9.scrollTop = l6, t9.deltaX = r8 - t9.startX, t9.deltaY = l6 - t9.startY, a5 > 0 && a5 < 100) {
      const o6 = (l6 - n6) / a5;
      t9.velocityX = (r8 - e3) / a5 * 0.7 + 0.3 * t9.velocityX, t9.velocityY = 0.7 * o6 + 0.3 * t9.velocityY;
    }
  };
  function y5() {
    "undefined" != typeof customElements && ["ion-content"].forEach(((t9) => {
      "ion-content" === t9 && (customElements.get(re(t9)) || customElements.define(re(t9), b6));
    }));
  }

  // node_modules/@ionic/core/components/ion-content.js
  var r7 = y5;

  // node_modules/@ionic/core/css/core.css
  var core_default = ':root{--ion-color-primary: #0054e9;--ion-color-primary-rgb: 0, 84, 233;--ion-color-primary-contrast: #fff;--ion-color-primary-contrast-rgb: 255, 255, 255;--ion-color-primary-shade: #004acd;--ion-color-primary-tint: #1a65eb;--ion-color-secondary: #0163aa;--ion-color-secondary-rgb: 1, 99, 170;--ion-color-secondary-contrast: #fff;--ion-color-secondary-contrast-rgb: 255, 255, 255;--ion-color-secondary-shade: #015796;--ion-color-secondary-tint: #1a73b3;--ion-color-tertiary: #6030ff;--ion-color-tertiary-rgb: 96, 48, 255;--ion-color-tertiary-contrast: #fff;--ion-color-tertiary-contrast-rgb: 255, 255, 255;--ion-color-tertiary-shade: #542ae0;--ion-color-tertiary-tint: #7045ff;--ion-color-success: #2dd55b;--ion-color-success-rgb: 45, 213, 91;--ion-color-success-contrast: #000;--ion-color-success-contrast-rgb: 0, 0, 0;--ion-color-success-shade: #28bb50;--ion-color-success-tint: #42d96b;--ion-color-warning: #ffc409;--ion-color-warning-rgb: 255, 196, 9;--ion-color-warning-contrast: #000;--ion-color-warning-contrast-rgb: 0, 0, 0;--ion-color-warning-shade: #e0ac08;--ion-color-warning-tint: #ffca22;--ion-color-danger: #c5000f;--ion-color-danger-rgb: 197, 0, 15;--ion-color-danger-contrast: #fff;--ion-color-danger-contrast-rgb: 255, 255, 255;--ion-color-danger-shade: #ad000d;--ion-color-danger-tint: #cb1a27;--ion-color-light: #f4f5f8;--ion-color-light-rgb: 244, 245, 248;--ion-color-light-contrast: #000;--ion-color-light-contrast-rgb: 0, 0, 0;--ion-color-light-shade: #d7d8da;--ion-color-light-tint: #f5f6f9;--ion-color-medium: #636469;--ion-color-medium-rgb: 99, 100, 105;--ion-color-medium-contrast: #fff;--ion-color-medium-contrast-rgb: 255, 255, 255;--ion-color-medium-shade: #57585c;--ion-color-medium-tint: #737478;--ion-color-dark: #222428;--ion-color-dark-rgb: 34, 36, 40;--ion-color-dark-contrast: #fff;--ion-color-dark-contrast-rgb: 255, 255, 255;--ion-color-dark-shade: #1e2023;--ion-color-dark-tint: #383a3e}html.ios{--ion-default-font: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Roboto", sans-serif}html.md{--ion-default-font: "Roboto", "Helvetica Neue", sans-serif}html{--ion-dynamic-font: -apple-system-body;--ion-font-family: var(--ion-default-font)}body{background:var(--ion-background-color);color:var(--ion-text-color)}body.backdrop-no-scroll{overflow:hidden}html.ios ion-modal.modal-card ion-header ion-toolbar:first-of-type,html.ios ion-modal.modal-sheet ion-header ion-toolbar:first-of-type,html.ios ion-modal ion-footer ion-toolbar:first-of-type,html.ios ion-footer.modal-footer-moving ion-toolbar:first-of-type{padding-top:6px}html.ios ion-modal.modal-card ion-header ion-toolbar:last-of-type,html.ios ion-modal.modal-sheet ion-header ion-toolbar:last-of-type{padding-bottom:6px}html.ios ion-modal ion-toolbar,html.ios .modal-footer-moving ion-toolbar{padding-right:calc(var(--ion-safe-area-right) + 8px);padding-left:calc(var(--ion-safe-area-left) + 8px)}@media screen and (min-width: 768px){html.ios ion-modal.modal-card:first-of-type{--backdrop-opacity: 0.18}}ion-modal.modal-default.show-modal~ion-modal.modal-default{--backdrop-opacity: 0;--box-shadow: none}html.ios ion-modal.modal-card .ion-page{border-top-left-radius:var(--border-radius)}.ion-color-primary{--ion-color-base: var(--ion-color-primary, #0054e9) !important;--ion-color-base-rgb: var(--ion-color-primary-rgb, 0, 84, 233) !important;--ion-color-contrast: var(--ion-color-primary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-primary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-primary-shade, #004acd) !important;--ion-color-tint: var(--ion-color-primary-tint, #1a65eb) !important}.ion-color-secondary{--ion-color-base: var(--ion-color-secondary, #0163aa) !important;--ion-color-base-rgb: var(--ion-color-secondary-rgb, 1, 99, 170) !important;--ion-color-contrast: var(--ion-color-secondary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-secondary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-secondary-shade, #015796) !important;--ion-color-tint: var(--ion-color-secondary-tint, #1a73b3) !important}.ion-color-tertiary{--ion-color-base: var(--ion-color-tertiary, #6030ff) !important;--ion-color-base-rgb: var(--ion-color-tertiary-rgb, 96, 48, 255) !important;--ion-color-contrast: var(--ion-color-tertiary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-tertiary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-tertiary-shade, #542ae0) !important;--ion-color-tint: var(--ion-color-tertiary-tint, #7045ff) !important}.ion-color-success{--ion-color-base: var(--ion-color-success, #2dd55b) !important;--ion-color-base-rgb: var(--ion-color-success-rgb, 45, 213, 91) !important;--ion-color-contrast: var(--ion-color-success-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-success-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-success-shade, #28bb50) !important;--ion-color-tint: var(--ion-color-success-tint, #42d96b) !important}.ion-color-warning{--ion-color-base: var(--ion-color-warning, #ffc409) !important;--ion-color-base-rgb: var(--ion-color-warning-rgb, 255, 196, 9) !important;--ion-color-contrast: var(--ion-color-warning-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-warning-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-warning-shade, #e0ac08) !important;--ion-color-tint: var(--ion-color-warning-tint, #ffca22) !important}.ion-color-danger{--ion-color-base: var(--ion-color-danger, #c5000f) !important;--ion-color-base-rgb: var(--ion-color-danger-rgb, 197, 0, 15) !important;--ion-color-contrast: var(--ion-color-danger-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-danger-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-danger-shade, #ad000d) !important;--ion-color-tint: var(--ion-color-danger-tint, #cb1a27) !important}.ion-color-light{--ion-color-base: var(--ion-color-light, #f4f5f8) !important;--ion-color-base-rgb: var(--ion-color-light-rgb, 244, 245, 248) !important;--ion-color-contrast: var(--ion-color-light-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-light-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-light-shade, #d7d8da) !important;--ion-color-tint: var(--ion-color-light-tint, #f5f6f9) !important}.ion-color-medium{--ion-color-base: var(--ion-color-medium, #636469) !important;--ion-color-base-rgb: var(--ion-color-medium-rgb, 99, 100, 105) !important;--ion-color-contrast: var(--ion-color-medium-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-medium-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-medium-shade, #57585c) !important;--ion-color-tint: var(--ion-color-medium-tint, #737478) !important}.ion-color-dark{--ion-color-base: var(--ion-color-dark, #222428) !important;--ion-color-base-rgb: var(--ion-color-dark-rgb, 34, 36, 40) !important;--ion-color-contrast: var(--ion-color-dark-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-dark-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-dark-shade, #1e2023) !important;--ion-color-tint: var(--ion-color-dark-tint, #383a3e) !important}.ion-page{left:0;right:0;top:0;bottom:0;display:flex;position:absolute;flex-direction:column;justify-content:space-between;contain:layout size style;z-index:0}.ion-page.ion-page-overlay-passthrough{pointer-events:none}ion-modal>.ion-page{position:relative;contain:layout style;min-height:0;height:100%}ion-modal ion-content.content-sizing ion-nav,ion-modal ion-content.content-sizing ion-nav>.ion-page{position:relative;contain:layout style;height:auto}ion-modal ion-content.content-sizing ion-nav{display:grid}ion-modal ion-content.content-sizing ion-nav>.ion-page{grid-row:1;grid-column:1}.split-pane-visible>.ion-page.split-pane-main{position:relative}ion-route,ion-route-redirect,ion-router,ion-select-option,ion-nav-controller,ion-menu-controller,ion-action-sheet-controller,ion-alert-controller,ion-loading-controller,ion-modal-controller,ion-picker-controller,ion-popover-controller,ion-toast-controller,.ion-page-hidden{display:none !important}.ion-page-invisible{opacity:0}.can-go-back>ion-header ion-back-button{display:block}html.plt-ios.plt-hybrid,html.plt-ios.plt-pwa{--ion-statusbar-padding: 20px}@supports(padding-top: 20px){html{--ion-safe-area-top: var(--ion-statusbar-padding)}}@supports(padding-top: env(safe-area-inset-top)){html{--ion-safe-area-top: var(--safe-area-inset-top, env(safe-area-inset-top));--ion-safe-area-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom));--ion-safe-area-left: var(--safe-area-inset-left, env(safe-area-inset-left));--ion-safe-area-right: var(--safe-area-inset-right, env(safe-area-inset-right))}}ion-card.ion-color .ion-inherit-color,ion-card-header.ion-color .ion-inherit-color{color:inherit}.menu-content{transform:translate3d(0,  0,  0)}.menu-content-open{cursor:pointer;touch-action:manipulation;pointer-events:none;overflow-y:hidden}.menu-content-open ion-content{--overflow: hidden}.menu-content-open .ion-content-scroll-host{overflow:hidden}.ios .menu-content-reveal{box-shadow:-8px 0 42px rgba(0,0,0,.08)}[dir=rtl].ios .menu-content-reveal{box-shadow:8px 0 42px rgba(0,0,0,.08)}.md .menu-content-reveal{box-shadow:4px 0px 16px rgba(0,0,0,.18)}.md .menu-content-push{box-shadow:4px 0px 16px rgba(0,0,0,.18)}ion-accordion-group.accordion-group-expand-inset>ion-accordion:first-of-type{border-top-left-radius:8px;border-top-right-radius:8px}ion-accordion-group.accordion-group-expand-inset>ion-accordion:last-of-type{border-bottom-left-radius:8px;border-bottom-right-radius:8px}ion-accordion-group>ion-accordion:last-of-type ion-item[slot=header]{--border-width: 0px}ion-accordion.accordion-animated>[slot=header] .ion-accordion-toggle-icon{transition:300ms transform cubic-bezier(0.25, 0.8, 0.5, 1)}@media(prefers-reduced-motion: reduce){ion-accordion .ion-accordion-toggle-icon{transition:none !important}}ion-accordion.accordion-expanding>[slot=header] .ion-accordion-toggle-icon,ion-accordion.accordion-expanded>[slot=header] .ion-accordion-toggle-icon{transform:rotate(180deg)}ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-previous ion-item[slot=header]{--border-width: 0px;--inner-border-width: 0px}ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-expanding:first-of-type,ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-expanded:first-of-type{margin-top:0}ion-input input::-webkit-date-and-time-value{text-align:start}.ion-datetime-button-overlay{--width: fit-content;--height: fit-content}.ion-datetime-button-overlay ion-datetime.datetime-grid{width:320px;min-height:320px}[ion-last-focus],header[tabindex="-1"]:focus,[role=banner][tabindex="-1"]:focus,main[tabindex="-1"]:focus,[role=main][tabindex="-1"]:focus,h1[tabindex="-1"]:focus,[role=heading][aria-level="1"][tabindex="-1"]:focus{outline:none}.popover-viewport:has(>ion-content){overflow:hidden}@supports not selector(:has(> ion-content)){.popover-viewport{overflow:hidden}}/*# sourceMappingURL=core.css.map */\n';

  // node_modules/@ionic/core/css/palettes/dark.always.css
  var dark_always_default = ":root{--ion-color-primary: #4d8dff;--ion-color-primary-rgb: 77, 141, 255;--ion-color-primary-contrast: #000;--ion-color-primary-contrast-rgb: 0, 0, 0;--ion-color-primary-shade: #447ce0;--ion-color-primary-tint: #5f98ff;--ion-color-secondary: #46b1ff;--ion-color-secondary-rgb: 70, 177, 255;--ion-color-secondary-contrast: #000;--ion-color-secondary-contrast-rgb: 0, 0, 0;--ion-color-secondary-shade: #3e9ce0;--ion-color-secondary-tint: #59b9ff;--ion-color-tertiary: #8482fb;--ion-color-tertiary-rgb: 132, 130, 251;--ion-color-tertiary-contrast: #000;--ion-color-tertiary-contrast-rgb: 0, 0, 0;--ion-color-tertiary-shade: #7472dd;--ion-color-tertiary-tint: #908ffb;--ion-color-success: #2dd55b;--ion-color-success-rgb: 45, 213, 91;--ion-color-success-contrast: #000;--ion-color-success-contrast-rgb: 0, 0, 0;--ion-color-success-shade: #28bb50;--ion-color-success-tint: #42d96b;--ion-color-warning: #ffce31;--ion-color-warning-rgb: 255, 206, 49;--ion-color-warning-contrast: #000;--ion-color-warning-contrast-rgb: 0, 0, 0;--ion-color-warning-shade: #e0b52b;--ion-color-warning-tint: #ffd346;--ion-color-danger: #f24c58;--ion-color-danger-rgb: 242, 76, 88;--ion-color-danger-contrast: #000;--ion-color-danger-contrast-rgb: 0, 0, 0;--ion-color-danger-shade: #d5434d;--ion-color-danger-tint: #f35e69;--ion-color-light: #222428;--ion-color-light-rgb: 34, 36, 40;--ion-color-light-contrast: #fff;--ion-color-light-contrast-rgb: 255, 255, 255;--ion-color-light-shade: #1e2023;--ion-color-light-tint: #383a3e;--ion-color-medium: #989aa2;--ion-color-medium-rgb: 152, 154, 162;--ion-color-medium-contrast: #000;--ion-color-medium-contrast-rgb: 0, 0, 0;--ion-color-medium-shade: #86888f;--ion-color-medium-tint: #a2a4ab;--ion-color-dark: #f4f5f8;--ion-color-dark-rgb: 244, 245, 248;--ion-color-dark-contrast: #000;--ion-color-dark-contrast-rgb: 0, 0, 0;--ion-color-dark-shade: #d7d8da;--ion-color-dark-tint: #f5f6f9}:root.ios{--ion-background-color: #000000;--ion-background-color-rgb: 0, 0, 0;--ion-text-color: #ffffff;--ion-text-color-rgb: 255, 255, 255;--ion-background-color-step-50: #0d0d0d;--ion-background-color-step-100: #1a1a1a;--ion-background-color-step-150: #262626;--ion-background-color-step-200: #333333;--ion-background-color-step-250: #404040;--ion-background-color-step-300: #4d4d4d;--ion-background-color-step-350: #595959;--ion-background-color-step-400: #666666;--ion-background-color-step-450: #737373;--ion-background-color-step-500: #808080;--ion-background-color-step-550: #8c8c8c;--ion-background-color-step-600: #999999;--ion-background-color-step-650: #a6a6a6;--ion-background-color-step-700: #b3b3b3;--ion-background-color-step-750: #bfbfbf;--ion-background-color-step-800: #cccccc;--ion-background-color-step-850: #d9d9d9;--ion-background-color-step-900: #e6e6e6;--ion-background-color-step-950: #f2f2f2;--ion-text-color-step-50: #f2f2f2;--ion-text-color-step-100: #e6e6e6;--ion-text-color-step-150: #d9d9d9;--ion-text-color-step-200: #cccccc;--ion-text-color-step-250: #bfbfbf;--ion-text-color-step-300: #b3b3b3;--ion-text-color-step-350: #a6a6a6;--ion-text-color-step-400: #999999;--ion-text-color-step-450: #8c8c8c;--ion-text-color-step-500: #808080;--ion-text-color-step-550: #737373;--ion-text-color-step-600: #666666;--ion-text-color-step-650: #595959;--ion-text-color-step-700: #4d4d4d;--ion-text-color-step-750: #404040;--ion-text-color-step-800: #333333;--ion-text-color-step-850: #262626;--ion-text-color-step-900: #1a1a1a;--ion-text-color-step-950: #0d0d0d;--ion-item-background: #000000;--ion-tab-bar-background-focused: #252525;--ion-card-background: #1c1c1d}:root.ios ion-modal{--ion-background-color: var(--ion-color-step-100, var(--ion-background-color-step-100));--ion-toolbar-background: var(--ion-color-step-150, var(--ion-background-color-step-150));--ion-toolbar-border-color: var(--ion-color-step-250, var(--ion-background-color-step-250))}:root.md{--ion-background-color: #121212;--ion-background-color-rgb: 18, 18, 18;--ion-text-color: #ffffff;--ion-text-color-rgb: 255, 255, 255;--ion-background-color-step-50: #1e1e1e;--ion-background-color-step-100: #2a2a2a;--ion-background-color-step-150: #363636;--ion-background-color-step-200: #414141;--ion-background-color-step-250: #4d4d4d;--ion-background-color-step-300: #595959;--ion-background-color-step-350: #656565;--ion-background-color-step-400: #717171;--ion-background-color-step-450: #7d7d7d;--ion-background-color-step-500: #898989;--ion-background-color-step-550: #949494;--ion-background-color-step-600: #a0a0a0;--ion-background-color-step-650: #acacac;--ion-background-color-step-700: #b8b8b8;--ion-background-color-step-750: #c4c4c4;--ion-background-color-step-800: #d0d0d0;--ion-background-color-step-850: #dbdbdb;--ion-background-color-step-900: #e7e7e7;--ion-background-color-step-950: #f3f3f3;--ion-text-color-step-50: #f3f3f3;--ion-text-color-step-100: #e7e7e7;--ion-text-color-step-150: #dbdbdb;--ion-text-color-step-200: #d0d0d0;--ion-text-color-step-250: #c4c4c4;--ion-text-color-step-300: #b8b8b8;--ion-text-color-step-350: #acacac;--ion-text-color-step-400: #a0a0a0;--ion-text-color-step-450: #949494;--ion-text-color-step-500: #898989;--ion-text-color-step-550: #7d7d7d;--ion-text-color-step-600: #717171;--ion-text-color-step-650: #656565;--ion-text-color-step-700: #595959;--ion-text-color-step-750: #4d4d4d;--ion-text-color-step-800: #414141;--ion-text-color-step-850: #363636;--ion-text-color-step-900: #2a2a2a;--ion-text-color-step-950: #1e1e1e;--ion-item-background: #1e1e1e;--ion-toolbar-background: #1f1f1f;--ion-tab-bar-background: #1f1f1f;--ion-tab-bar-background-focused: #353535;--ion-card-background: #1e1e1e}/*# sourceMappingURL=dark.always.css.map */\n";

  // node_modules/@ionic/core/css/utils.bundle.css
  var utils_bundle_default = ".ion-no-padding{--padding-start: 0;--padding-end: 0;--padding-top: 0;--padding-bottom: 0;padding-left:0;padding-right:0;padding-top:0;padding-bottom:0}.ion-padding{--padding-start: var(--ion-padding, 16px);--padding-end: var(--ion-padding, 16px);--padding-top: var(--ion-padding, 16px);--padding-bottom: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-top{--padding-top: var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px)}.ion-padding-start{--padding-start: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px)}.ion-padding-end{--padding-end: var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px)}.ion-padding-bottom{--padding-bottom: var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-vertical{--padding-top: var(--ion-padding, 16px);--padding-bottom: var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-horizontal{--padding-start: var(--ion-padding, 16px);--padding-end: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px)}.ion-no-margin{--margin-start: 0;--margin-end: 0;--margin-top: 0;--margin-bottom: 0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0}.ion-margin{--margin-start: var(--ion-margin, 16px);--margin-end: var(--ion-margin, 16px);--margin-top: var(--ion-margin, 16px);--margin-bottom: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-top{--margin-top: var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px)}.ion-margin-start{--margin-start: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px)}.ion-margin-end{--margin-end: var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px)}.ion-margin-bottom{--margin-bottom: var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-vertical{--margin-top: var(--ion-margin, 16px);--margin-bottom: var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-horizontal{--margin-start: var(--ion-margin, 16px);--margin-end: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px)}.ion-float-left{float:left !important}.ion-float-right{float:right !important}.ion-float-start{float:left !important}[dir=rtl] .ion-float-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-start:dir(rtl){float:right !important}}.ion-float-end{float:right !important}[dir=rtl] .ion-float-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-end:dir(rtl){float:left !important}}@media(min-width: 576px){.ion-float-sm-left{float:left !important}.ion-float-sm-right{float:right !important}.ion-float-sm-start{float:left !important}[dir=rtl] .ion-float-sm-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-sm-start:dir(rtl){float:right !important}}.ion-float-sm-end{float:right !important}[dir=rtl] .ion-float-sm-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-sm-end:dir(rtl){float:left !important}}}@media(min-width: 768px){.ion-float-md-left{float:left !important}.ion-float-md-right{float:right !important}.ion-float-md-start{float:left !important}[dir=rtl] .ion-float-md-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-md-start:dir(rtl){float:right !important}}.ion-float-md-end{float:right !important}[dir=rtl] .ion-float-md-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-md-end:dir(rtl){float:left !important}}}@media(min-width: 992px){.ion-float-lg-left{float:left !important}.ion-float-lg-right{float:right !important}.ion-float-lg-start{float:left !important}[dir=rtl] .ion-float-lg-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-lg-start:dir(rtl){float:right !important}}.ion-float-lg-end{float:right !important}[dir=rtl] .ion-float-lg-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-lg-end:dir(rtl){float:left !important}}}@media(min-width: 1200px){.ion-float-xl-left{float:left !important}.ion-float-xl-right{float:right !important}.ion-float-xl-start{float:left !important}[dir=rtl] .ion-float-xl-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-xl-start:dir(rtl){float:right !important}}.ion-float-xl-end{float:right !important}[dir=rtl] .ion-float-xl-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-xl-end:dir(rtl){float:left !important}}}.ion-text-center{text-align:center !important}.ion-text-justify{text-align:justify !important}.ion-text-start{text-align:start !important}.ion-text-end{text-align:end !important}.ion-text-left{text-align:left !important}.ion-text-right{text-align:right !important}.ion-text-nowrap{white-space:nowrap !important}.ion-text-wrap{white-space:normal !important}@media(min-width: 576px){.ion-text-sm-center{text-align:center !important}.ion-text-sm-justify{text-align:justify !important}.ion-text-sm-start{text-align:start !important}.ion-text-sm-end{text-align:end !important}.ion-text-sm-left{text-align:left !important}.ion-text-sm-right{text-align:right !important}.ion-text-sm-nowrap{white-space:nowrap !important}.ion-text-sm-wrap{white-space:normal !important}}@media(min-width: 768px){.ion-text-md-center{text-align:center !important}.ion-text-md-justify{text-align:justify !important}.ion-text-md-start{text-align:start !important}.ion-text-md-end{text-align:end !important}.ion-text-md-left{text-align:left !important}.ion-text-md-right{text-align:right !important}.ion-text-md-nowrap{white-space:nowrap !important}.ion-text-md-wrap{white-space:normal !important}}@media(min-width: 992px){.ion-text-lg-center{text-align:center !important}.ion-text-lg-justify{text-align:justify !important}.ion-text-lg-start{text-align:start !important}.ion-text-lg-end{text-align:end !important}.ion-text-lg-left{text-align:left !important}.ion-text-lg-right{text-align:right !important}.ion-text-lg-nowrap{white-space:nowrap !important}.ion-text-lg-wrap{white-space:normal !important}}@media(min-width: 1200px){.ion-text-xl-center{text-align:center !important}.ion-text-xl-justify{text-align:justify !important}.ion-text-xl-start{text-align:start !important}.ion-text-xl-end{text-align:end !important}.ion-text-xl-left{text-align:left !important}.ion-text-xl-right{text-align:right !important}.ion-text-xl-nowrap{white-space:nowrap !important}.ion-text-xl-wrap{white-space:normal !important}}.ion-text-uppercase{text-transform:uppercase !important}.ion-text-lowercase{text-transform:lowercase !important}.ion-text-capitalize{text-transform:capitalize !important}@media(min-width: 576px){.ion-text-sm-uppercase{text-transform:uppercase !important}.ion-text-sm-lowercase{text-transform:lowercase !important}.ion-text-sm-capitalize{text-transform:capitalize !important}}@media(min-width: 768px){.ion-text-md-uppercase{text-transform:uppercase !important}.ion-text-md-lowercase{text-transform:lowercase !important}.ion-text-md-capitalize{text-transform:capitalize !important}}@media(min-width: 992px){.ion-text-lg-uppercase{text-transform:uppercase !important}.ion-text-lg-lowercase{text-transform:lowercase !important}.ion-text-lg-capitalize{text-transform:capitalize !important}}@media(min-width: 1200px){.ion-text-xl-uppercase{text-transform:uppercase !important}.ion-text-xl-lowercase{text-transform:lowercase !important}.ion-text-xl-capitalize{text-transform:capitalize !important}}.ion-align-content-start{align-content:flex-start !important}.ion-align-content-end{align-content:flex-end !important}.ion-align-content-center{align-content:center !important}.ion-align-content-between{align-content:space-between !important}.ion-align-content-around{align-content:space-around !important}.ion-align-content-stretch{align-content:stretch !important}@media(min-width: 576px){.ion-align-content-sm-start{align-content:flex-start !important}.ion-align-content-sm-end{align-content:flex-end !important}.ion-align-content-sm-center{align-content:center !important}.ion-align-content-sm-between{align-content:space-between !important}.ion-align-content-sm-around{align-content:space-around !important}.ion-align-content-sm-stretch{align-content:stretch !important}}@media(min-width: 768px){.ion-align-content-md-start{align-content:flex-start !important}.ion-align-content-md-end{align-content:flex-end !important}.ion-align-content-md-center{align-content:center !important}.ion-align-content-md-between{align-content:space-between !important}.ion-align-content-md-around{align-content:space-around !important}.ion-align-content-md-stretch{align-content:stretch !important}}@media(min-width: 992px){.ion-align-content-lg-start{align-content:flex-start !important}.ion-align-content-lg-end{align-content:flex-end !important}.ion-align-content-lg-center{align-content:center !important}.ion-align-content-lg-between{align-content:space-between !important}.ion-align-content-lg-around{align-content:space-around !important}.ion-align-content-lg-stretch{align-content:stretch !important}}@media(min-width: 1200px){.ion-align-content-xl-start{align-content:flex-start !important}.ion-align-content-xl-end{align-content:flex-end !important}.ion-align-content-xl-center{align-content:center !important}.ion-align-content-xl-between{align-content:space-between !important}.ion-align-content-xl-around{align-content:space-around !important}.ion-align-content-xl-stretch{align-content:stretch !important}}.ion-align-items-start{align-items:start !important}.ion-align-items-end{align-items:end !important}.ion-align-items-center{align-items:center !important}.ion-align-items-stretch{align-items:stretch !important}.ion-align-items-baseline{align-items:baseline !important}@media(min-width: 576px){.ion-align-items-sm-start{align-items:start !important}.ion-align-items-sm-end{align-items:end !important}.ion-align-items-sm-center{align-items:center !important}.ion-align-items-sm-stretch{align-items:stretch !important}.ion-align-items-sm-baseline{align-items:baseline !important}}@media(min-width: 768px){.ion-align-items-md-start{align-items:start !important}.ion-align-items-md-end{align-items:end !important}.ion-align-items-md-center{align-items:center !important}.ion-align-items-md-stretch{align-items:stretch !important}.ion-align-items-md-baseline{align-items:baseline !important}}@media(min-width: 992px){.ion-align-items-lg-start{align-items:start !important}.ion-align-items-lg-end{align-items:end !important}.ion-align-items-lg-center{align-items:center !important}.ion-align-items-lg-stretch{align-items:stretch !important}.ion-align-items-lg-baseline{align-items:baseline !important}}@media(min-width: 1200px){.ion-align-items-xl-start{align-items:start !important}.ion-align-items-xl-end{align-items:end !important}.ion-align-items-xl-center{align-items:center !important}.ion-align-items-xl-stretch{align-items:stretch !important}.ion-align-items-xl-baseline{align-items:baseline !important}}.ion-align-self-start{align-self:start !important}.ion-align-self-end{align-self:end !important}.ion-align-self-center{align-self:center !important}.ion-align-self-stretch{align-self:stretch !important}.ion-align-self-baseline{align-self:baseline !important}.ion-align-self-auto{align-self:auto !important}@media(min-width: 576px){.ion-align-self-sm-start{align-self:start !important}.ion-align-self-sm-end{align-self:end !important}.ion-align-self-sm-center{align-self:center !important}.ion-align-self-sm-stretch{align-self:stretch !important}.ion-align-self-sm-baseline{align-self:baseline !important}.ion-align-self-sm-auto{align-self:auto !important}}@media(min-width: 768px){.ion-align-self-md-start{align-self:start !important}.ion-align-self-md-end{align-self:end !important}.ion-align-self-md-center{align-self:center !important}.ion-align-self-md-stretch{align-self:stretch !important}.ion-align-self-md-baseline{align-self:baseline !important}.ion-align-self-md-auto{align-self:auto !important}}@media(min-width: 992px){.ion-align-self-lg-start{align-self:start !important}.ion-align-self-lg-end{align-self:end !important}.ion-align-self-lg-center{align-self:center !important}.ion-align-self-lg-stretch{align-self:stretch !important}.ion-align-self-lg-baseline{align-self:baseline !important}.ion-align-self-lg-auto{align-self:auto !important}}@media(min-width: 1200px){.ion-align-self-xl-start{align-self:start !important}.ion-align-self-xl-end{align-self:end !important}.ion-align-self-xl-center{align-self:center !important}.ion-align-self-xl-stretch{align-self:stretch !important}.ion-align-self-xl-baseline{align-self:baseline !important}.ion-align-self-xl-auto{align-self:auto !important}}.ion-justify-content-start{justify-content:flex-start !important}.ion-justify-content-end{justify-content:flex-end !important}.ion-justify-content-center{justify-content:center !important}.ion-justify-content-between{justify-content:space-between !important}.ion-justify-content-around{justify-content:space-around !important}.ion-justify-content-evenly{justify-content:space-evenly !important}@media(min-width: 576px){.ion-justify-content-sm-start{justify-content:flex-start !important}.ion-justify-content-sm-end{justify-content:flex-end !important}.ion-justify-content-sm-center{justify-content:center !important}.ion-justify-content-sm-between{justify-content:space-between !important}.ion-justify-content-sm-around{justify-content:space-around !important}.ion-justify-content-sm-evenly{justify-content:space-evenly !important}}@media(min-width: 768px){.ion-justify-content-md-start{justify-content:flex-start !important}.ion-justify-content-md-end{justify-content:flex-end !important}.ion-justify-content-md-center{justify-content:center !important}.ion-justify-content-md-between{justify-content:space-between !important}.ion-justify-content-md-around{justify-content:space-around !important}.ion-justify-content-md-evenly{justify-content:space-evenly !important}}@media(min-width: 992px){.ion-justify-content-lg-start{justify-content:flex-start !important}.ion-justify-content-lg-end{justify-content:flex-end !important}.ion-justify-content-lg-center{justify-content:center !important}.ion-justify-content-lg-between{justify-content:space-between !important}.ion-justify-content-lg-around{justify-content:space-around !important}.ion-justify-content-lg-evenly{justify-content:space-evenly !important}}@media(min-width: 1200px){.ion-justify-content-xl-start{justify-content:flex-start !important}.ion-justify-content-xl-end{justify-content:flex-end !important}.ion-justify-content-xl-center{justify-content:center !important}.ion-justify-content-xl-between{justify-content:space-between !important}.ion-justify-content-xl-around{justify-content:space-around !important}.ion-justify-content-xl-evenly{justify-content:space-evenly !important}}.ion-flex-row{flex-direction:row !important}.ion-flex-row-reverse{flex-direction:row-reverse !important}.ion-flex-column{flex-direction:column !important}.ion-flex-column-reverse{flex-direction:column-reverse !important}@media(min-width: 576px){.ion-flex-sm-row{flex-direction:row !important}.ion-flex-sm-row-reverse{flex-direction:row-reverse !important}.ion-flex-sm-column{flex-direction:column !important}.ion-flex-sm-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 768px){.ion-flex-md-row{flex-direction:row !important}.ion-flex-md-row-reverse{flex-direction:row-reverse !important}.ion-flex-md-column{flex-direction:column !important}.ion-flex-md-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 992px){.ion-flex-lg-row{flex-direction:row !important}.ion-flex-lg-row-reverse{flex-direction:row-reverse !important}.ion-flex-lg-column{flex-direction:column !important}.ion-flex-lg-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 1200px){.ion-flex-xl-row{flex-direction:row !important}.ion-flex-xl-row-reverse{flex-direction:row-reverse !important}.ion-flex-xl-column{flex-direction:column !important}.ion-flex-xl-column-reverse{flex-direction:column-reverse !important}}.ion-wrap{flex-wrap:wrap !important}.ion-nowrap{flex-wrap:nowrap !important}.ion-wrap-reverse{flex-wrap:wrap-reverse !important}.ion-flex-wrap{flex-wrap:wrap !important}.ion-flex-nowrap{flex-wrap:nowrap !important}.ion-flex-wrap-reverse{flex-wrap:wrap-reverse !important}@media(min-width: 576px){.ion-flex-sm-wrap{flex-wrap:wrap !important}.ion-flex-sm-nowrap{flex-wrap:nowrap !important}.ion-flex-sm-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 768px){.ion-flex-md-wrap{flex-wrap:wrap !important}.ion-flex-md-nowrap{flex-wrap:nowrap !important}.ion-flex-md-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 992px){.ion-flex-lg-wrap{flex-wrap:wrap !important}.ion-flex-lg-nowrap{flex-wrap:nowrap !important}.ion-flex-lg-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 1200px){.ion-flex-xl-wrap{flex-wrap:wrap !important}.ion-flex-xl-nowrap{flex-wrap:nowrap !important}.ion-flex-xl-wrap-reverse{flex-wrap:wrap-reverse !important}}.ion-flex-1{flex:1 !important}.ion-flex-auto{flex:auto !important}.ion-flex-initial{flex:initial !important}.ion-flex-none{flex:none !important}@media(min-width: 576px){.ion-flex-sm-1{flex:1 !important}.ion-flex-sm-auto{flex:auto !important}.ion-flex-sm-initial{flex:initial !important}.ion-flex-sm-none{flex:none !important}}@media(min-width: 768px){.ion-flex-md-1{flex:1 !important}.ion-flex-md-auto{flex:auto !important}.ion-flex-md-initial{flex:initial !important}.ion-flex-md-none{flex:none !important}}@media(min-width: 992px){.ion-flex-lg-1{flex:1 !important}.ion-flex-lg-auto{flex:auto !important}.ion-flex-lg-initial{flex:initial !important}.ion-flex-lg-none{flex:none !important}}@media(min-width: 1200px){.ion-flex-xl-1{flex:1 !important}.ion-flex-xl-auto{flex:auto !important}.ion-flex-xl-initial{flex:initial !important}.ion-flex-xl-none{flex:none !important}}.ion-flex-grow-0{flex-grow:0 !important}.ion-flex-grow-1{flex-grow:1 !important}.ion-flex-shrink-0{flex-shrink:0 !important}.ion-flex-shrink-1{flex-shrink:1 !important}@media(min-width: 576px){.ion-flex-sm-grow-0{flex-grow:0 !important}.ion-flex-sm-grow-1{flex-grow:1 !important}.ion-flex-sm-shrink-0{flex-shrink:0 !important}.ion-flex-sm-shrink-1{flex-shrink:1 !important}}@media(min-width: 768px){.ion-flex-md-grow-0{flex-grow:0 !important}.ion-flex-md-grow-1{flex-grow:1 !important}.ion-flex-md-shrink-0{flex-shrink:0 !important}.ion-flex-md-shrink-1{flex-shrink:1 !important}}@media(min-width: 992px){.ion-flex-lg-grow-0{flex-grow:0 !important}.ion-flex-lg-grow-1{flex-grow:1 !important}.ion-flex-lg-shrink-0{flex-shrink:0 !important}.ion-flex-lg-shrink-1{flex-shrink:1 !important}}@media(min-width: 1200px){.ion-flex-xl-grow-0{flex-grow:0 !important}.ion-flex-xl-grow-1{flex-grow:1 !important}.ion-flex-xl-shrink-0{flex-shrink:0 !important}.ion-flex-xl-shrink-1{flex-shrink:1 !important}}.ion-order-first{order:-1 !important}.ion-order-0{order:0 !important}.ion-order-1{order:1 !important}.ion-order-2{order:2 !important}.ion-order-3{order:3 !important}.ion-order-4{order:4 !important}.ion-order-5{order:5 !important}.ion-order-6{order:6 !important}.ion-order-7{order:7 !important}.ion-order-8{order:8 !important}.ion-order-9{order:9 !important}.ion-order-10{order:10 !important}.ion-order-11{order:11 !important}.ion-order-12{order:12 !important}.ion-order-last{order:13 !important}@media(min-width: 576px){.ion-order-sm-first{order:-1 !important}.ion-order-sm-0{order:0 !important}.ion-order-sm-1{order:1 !important}.ion-order-sm-2{order:2 !important}.ion-order-sm-3{order:3 !important}.ion-order-sm-4{order:4 !important}.ion-order-sm-5{order:5 !important}.ion-order-sm-6{order:6 !important}.ion-order-sm-7{order:7 !important}.ion-order-sm-8{order:8 !important}.ion-order-sm-9{order:9 !important}.ion-order-sm-10{order:10 !important}.ion-order-sm-11{order:11 !important}.ion-order-sm-12{order:12 !important}.ion-order-sm-last{order:13 !important}}@media(min-width: 768px){.ion-order-md-first{order:-1 !important}.ion-order-md-0{order:0 !important}.ion-order-md-1{order:1 !important}.ion-order-md-2{order:2 !important}.ion-order-md-3{order:3 !important}.ion-order-md-4{order:4 !important}.ion-order-md-5{order:5 !important}.ion-order-md-6{order:6 !important}.ion-order-md-7{order:7 !important}.ion-order-md-8{order:8 !important}.ion-order-md-9{order:9 !important}.ion-order-md-10{order:10 !important}.ion-order-md-11{order:11 !important}.ion-order-md-12{order:12 !important}.ion-order-md-last{order:13 !important}}@media(min-width: 992px){.ion-order-lg-first{order:-1 !important}.ion-order-lg-0{order:0 !important}.ion-order-lg-1{order:1 !important}.ion-order-lg-2{order:2 !important}.ion-order-lg-3{order:3 !important}.ion-order-lg-4{order:4 !important}.ion-order-lg-5{order:5 !important}.ion-order-lg-6{order:6 !important}.ion-order-lg-7{order:7 !important}.ion-order-lg-8{order:8 !important}.ion-order-lg-9{order:9 !important}.ion-order-lg-10{order:10 !important}.ion-order-lg-11{order:11 !important}.ion-order-lg-12{order:12 !important}.ion-order-lg-last{order:13 !important}}@media(min-width: 1200px){.ion-order-xl-first{order:-1 !important}.ion-order-xl-0{order:0 !important}.ion-order-xl-1{order:1 !important}.ion-order-xl-2{order:2 !important}.ion-order-xl-3{order:3 !important}.ion-order-xl-4{order:4 !important}.ion-order-xl-5{order:5 !important}.ion-order-xl-6{order:6 !important}.ion-order-xl-7{order:7 !important}.ion-order-xl-8{order:8 !important}.ion-order-xl-9{order:9 !important}.ion-order-xl-10{order:10 !important}.ion-order-xl-11{order:11 !important}.ion-order-xl-12{order:12 !important}.ion-order-xl-last{order:13 !important}}.ion-hide{display:none !important}.ion-hide-up{display:none !important}.ion-hide-down{display:none !important}@media(min-width: 576px){.ion-hide-sm-up{display:none !important}}@media(max-width: 575.98px){.ion-hide-sm-down{display:none !important}}@media(min-width: 768px){.ion-hide-md-up{display:none !important}}@media(max-width: 767.98px){.ion-hide-md-down{display:none !important}}@media(min-width: 992px){.ion-hide-lg-up{display:none !important}}@media(max-width: 991.98px){.ion-hide-lg-down{display:none !important}}@media(min-width: 1200px){.ion-hide-xl-up{display:none !important}}@media(max-width: 1199.98px){.ion-hide-xl-down{display:none !important}}.ion-display-none{display:none !important}@media(min-width: 576px){.ion-display-sm-none{display:none !important}}@media(min-width: 768px){.ion-display-md-none{display:none !important}}@media(min-width: 992px){.ion-display-lg-none{display:none !important}}@media(min-width: 1200px){.ion-display-xl-none{display:none !important}}.ion-display-inline{display:inline !important}@media(min-width: 576px){.ion-display-sm-inline{display:inline !important}}@media(min-width: 768px){.ion-display-md-inline{display:inline !important}}@media(min-width: 992px){.ion-display-lg-inline{display:inline !important}}@media(min-width: 1200px){.ion-display-xl-inline{display:inline !important}}.ion-display-inline-block{display:inline-block !important}@media(min-width: 576px){.ion-display-sm-inline-block{display:inline-block !important}}@media(min-width: 768px){.ion-display-md-inline-block{display:inline-block !important}}@media(min-width: 992px){.ion-display-lg-inline-block{display:inline-block !important}}@media(min-width: 1200px){.ion-display-xl-inline-block{display:inline-block !important}}.ion-display-block{display:block !important}@media(min-width: 576px){.ion-display-sm-block{display:block !important}}@media(min-width: 768px){.ion-display-md-block{display:block !important}}@media(min-width: 992px){.ion-display-lg-block{display:block !important}}@media(min-width: 1200px){.ion-display-xl-block{display:block !important}}.ion-display-flex{display:flex !important}@media(min-width: 576px){.ion-display-sm-flex{display:flex !important}}@media(min-width: 768px){.ion-display-md-flex{display:flex !important}}@media(min-width: 992px){.ion-display-lg-flex{display:flex !important}}@media(min-width: 1200px){.ion-display-xl-flex{display:flex !important}}.ion-display-inline-flex{display:inline-flex !important}@media(min-width: 576px){.ion-display-sm-inline-flex{display:inline-flex !important}}@media(min-width: 768px){.ion-display-md-inline-flex{display:inline-flex !important}}@media(min-width: 992px){.ion-display-lg-inline-flex{display:inline-flex !important}}@media(min-width: 1200px){.ion-display-xl-inline-flex{display:inline-flex !important}}.ion-display-grid{display:grid !important}@media(min-width: 576px){.ion-display-sm-grid{display:grid !important}}@media(min-width: 768px){.ion-display-md-grid{display:grid !important}}@media(min-width: 992px){.ion-display-lg-grid{display:grid !important}}@media(min-width: 1200px){.ion-display-xl-grid{display:grid !important}}.ion-display-inline-grid{display:inline-grid !important}@media(min-width: 576px){.ion-display-sm-inline-grid{display:inline-grid !important}}@media(min-width: 768px){.ion-display-md-inline-grid{display:inline-grid !important}}@media(min-width: 992px){.ion-display-lg-inline-grid{display:inline-grid !important}}@media(min-width: 1200px){.ion-display-xl-inline-grid{display:inline-grid !important}}.ion-display-table{display:table !important}@media(min-width: 576px){.ion-display-sm-table{display:table !important}}@media(min-width: 768px){.ion-display-md-table{display:table !important}}@media(min-width: 992px){.ion-display-lg-table{display:table !important}}@media(min-width: 1200px){.ion-display-xl-table{display:table !important}}.ion-display-table-cell{display:table-cell !important}@media(min-width: 576px){.ion-display-sm-table-cell{display:table-cell !important}}@media(min-width: 768px){.ion-display-md-table-cell{display:table-cell !important}}@media(min-width: 992px){.ion-display-lg-table-cell{display:table-cell !important}}@media(min-width: 1200px){.ion-display-xl-table-cell{display:table-cell !important}}.ion-display-table-row{display:table-row !important}@media(min-width: 576px){.ion-display-sm-table-row{display:table-row !important}}@media(min-width: 768px){.ion-display-md-table-row{display:table-row !important}}@media(min-width: 992px){.ion-display-lg-table-row{display:table-row !important}}@media(min-width: 1200px){.ion-display-xl-table-row{display:table-row !important}}/*# sourceMappingURL=utils.bundle.css.map */\n";

  // src/ionic-shell.ts
  [k3, r7].forEach((f6) => f6());
  var style = document.createElement("style");
  style.id = "ionic-shell-css";
  style.textContent = core_default + dark_always_default + utils_bundle_default + `
  #ionic-shell{position:fixed;inset:0;z-index:1300;background:var(--bg,#07070c);display:none;direction:rtl}
  #ionic-shell.on{display:block}
  #ionic-shell ion-content{--background:var(--bg,#07070c);--color:var(--tx,#efeef8)}
  /* \u0647\u064A\u062F\u0631 \u0645\u0646 \u0639\u0646\u062F\u0646\u0627 \u0645\u0634 ion-toolbar: \u0635\u0641 \u0648\u0627\u062D\u062F\u060C RTL\u060C \u0648\u0628\u064A\u0639\u0645\u0644 stick \u0641\u0648\u0642 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 */
  #ionic-shell .ihead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;
    padding:calc(8px + env(safe-area-inset-top,0px)) 8px 8px;
    background:var(--bg,#07070c);border-bottom:1px solid var(--bd,#252437)}
  #ionic-shell .ititle{flex:1;min-width:0;font-weight:700;font-size:16px;white-space:nowrap;
    overflow:hidden;text-overflow:ellipsis;text-align:start;padding-inline:4px}
  #ionic-shell .iback{flex:none;background:none;border:0;color:var(--tx,#efeef8);font:inherit;
    font-size:15px;display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px}
  #ionic-shell .iback:active{background:rgba(255,255,255,.07)}
  #ionic-shell .iwarn{position:absolute;inset-inline:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));
    padding:12px 14px;border-radius:12px;background:#3a1220;border:1px solid #7d2b3f;color:#ffd9e2;
    font-size:13px;line-height:1.7;opacity:0;transform:translateY(8px);transition:opacity .18s,transform .18s;pointer-events:none;z-index:5}
  #ionic-shell .iwarn.on{opacity:1;transform:none}
  #ionic-shell .app-page{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px))}
  /* \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0645\u0643\u062A\u0648\u0628 \u0641\u064A \u0627\u0644\u0647\u064A\u062F\u0631\u060C \u0641\u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0644\u064A \u062C\u0648\u0647 \u0627\u0644\u0634\u0627\u0634\u0629 \u0628\u064A\u062A\u0634\u0627\u0644 \u0628\u062F\u0644 \u0645\u0627 \u064A\u062A\u0643\u0631\u0631 */
  #ionic-shell .app-page>.nm:first-child{display:none}
`;
  document.head.appendChild(style);
  var AppPage = class extends HTMLElement {
    static get observedAttributes() {
      return ["data-html", "data-title"];
    }
    attributeChangedCallback() {
      this.render();
    }
    connectedCallback() {
      if (!this.firstChild) this.render();
    }
    render() {
      const html = this.getAttribute("data-html") || "";
      const title = this.getAttribute("data-title") || "";
      this.innerHTML = `<div class="ihead">
        <button class="iback" type="button">\u0631\u062C\u0648\u0639</button>
        <div class="ititle">${title}</div>
      </div>
      <ion-content><div class="app-page">${html}</div></ion-content>`;
      const back = this.querySelector(".iback");
      if (back) back.onclick = () => window.__ionicPop();
    }
  };
  if (!customElements.get("app-page")) customElements.define("app-page", AppPage);
  var shell = document.createElement("div");
  shell.id = "ionic-shell";
  shell.innerHTML = "<ion-nav></ion-nav>";
  document.body.appendChild(shell);
  var nav = shell.querySelector("ion-nav");
  var stage = document.createElement("div");
  stage.id = "ionic-stage";
  stage.style.cssText = "position:absolute;inset:0;visibility:hidden;pointer-events:none";
  shell.appendChild(stage);
  var depth = 0;
  var titles = [];
  function show(on3) {
    shell.classList.toggle("on", on3);
  }
  window.__ionicPush = function(html, title) {
    if (depth && title && title === titles[depth - 1]) {
      const page = nav.getActiveSync ? nav.getActiveSync() : null;
      const el2 = page && page.element;
      if (el2 && el2.tagName === "APP-PAGE") {
        el2.setAttribute("data-html", html);
        return true;
      }
    }
    const el = document.createElement("app-page");
    el.setAttribute("data-html", html);
    el.setAttribute("data-title", title || "");
    titles[depth] = title || "";
    show(true);
    stage.appendChild(el);
    depth++;
    const moved = depth === 1 ? nav.setRoot(el, void 0, { animated: false }) : nav.push(el, void 0, { animated: false });
    if (moved && moved.catch) moved.catch(() => {
    });
    rise(el, false);
    return true;
  };
  var popping = false;
  window.__ionicPop = function() {
    if (depth <= 0) return false;
    if (popping) return true;
    const page = nav.getActiveSync ? nav.getActiveSync() : null;
    const el = page && page.element;
    depth--;
    titles.length = depth;
    popping = true;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      popping = false;
      if (depth === 0) show(false);
      else nav.pop({ animated: false });
    };
    if (!rise(el, true)) finish();
    else setTimeout(finish, 340);
    return true;
  };
  function rise(el, down) {
    if (!el || typeof el.animate !== "function") return false;
    const from = down ? "translate3d(0,0,0)" : "translate3d(0,100%,0)";
    const to = down ? "translate3d(0,100%,0)" : "translate3d(0,0,0)";
    try {
      const a5 = el.animate([{ transform: from }, { transform: to }], {
        duration: down ? 240 : 260,
        easing: down ? "cubic-bezier(.4,0,.7,.2)" : "cubic-bezier(.2,.9,.25,1)",
        fill: "both"
      });
      if (down && a5 && a5.finished && a5.finished.catch) a5.finished.catch(() => {
      });
      return true;
    } catch {
      return false;
    }
  }
  var warnTimer = 0;
  window.__ionicWarn = function(msg) {
    let bar = document.getElementById("ionic-warn");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "ionic-warn";
      bar.className = "iwarn";
      shell.appendChild(bar);
    }
    bar.textContent = msg;
    bar.classList.add("on");
    clearTimeout(warnTimer);
    warnTimer = setTimeout(() => bar && bar.classList.remove("on"), 5e3);
    return true;
  };
  window.__ionicDepth = function() {
    return depth;
  };
  window.__ionicReady = true;
})();
