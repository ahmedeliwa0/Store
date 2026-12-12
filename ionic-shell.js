(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn2, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
    } catch (e4) {
      throw err = [e4], e4;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@ionic/core/components/p-D5PHz5l0.js
  function w(t10, n7, e4) {
    const o5 = "undefined" != typeof HTMLElement ? HTMLElement.prototype : null;
    for (; t10 && t10 !== o5; ) {
      const o6 = Object.getOwnPropertyDescriptor(t10, n7);
      if (o6 && (!e4 || o6.get)) return o6;
      t10 = Object.getPrototypeOf(t10);
    }
  }
  function K(t10) {
    const n7 = { mode: "open" };
    n7.delegatesFocus = !!(16 & t10.i);
    const e4 = this.attachShadow(n7);
    void 0 === j && (j = null), j && (F ? e4.adoptedStyleSheets.push(j) : e4.adoptedStyleSheets = [...e4.adoptedStyleSheets, j]);
  }
  function tt(t10, n7, e4) {
    let o5, s8 = 0, l7 = [];
    for (; s8 < t10.length; s8++) {
      if (o5 = t10[s8], o5["s-sr"] && (!n7 || o5["s-hn"] === n7) && (void 0 === e4 || st(o5) === e4) && (l7.push(o5), void 0 !== e4)) return l7;
      if (l7 = [...l7, ...tt(Ct(o5, "childNodes"), n7, e4)], void 0 !== e4 && l7.length) return l7;
    }
    return l7;
  }
  function lt(t10) {
    if (t10.assignedElements || t10.assignedNodes || !t10["s-sr"]) return;
    const n7 = (n8) => function(t11) {
      const e4 = [], o5 = this["s-sn"];
      (null == t11 ? void 0 : t11.flatten) && console.error("\n          Flattening is not supported for Stencil non-shadow slots.\n          You can use `.childNodes` to nested slot fallback content.\n          If you have a particular use case, please open an issue on the Stencil repo.\n        ");
      const s8 = this["s-cr"].parentElement;
      return (s8.__childNodes ? s8.childNodes : X(s8.childNodes)).forEach(((t12) => {
        o5 === st(t12) && e4.push(t12);
      })), n8 ? e4.filter(((t12) => 1 === t12.nodeType)) : e4;
    }.bind(t10);
    t10.assignedElements = n7(true), t10.assignedNodes = n7(false);
  }
  function it(t10) {
    t10.dispatchEvent(new CustomEvent("slotchange", { bubbles: false, cancelable: false, composed: false }));
  }
  function rt(t10, n7) {
    var e4;
    if (!(n7 = n7 || (null == (e4 = t10["s-ol"]) ? void 0 : e4.parentElement))) return { slotNode: null, slotName: "" };
    const o5 = t10["s-sn"] = st(t10) || "";
    return { slotNode: tt(Ct(n7, "childNodes"), n7.tagName, o5)[0], slotName: o5 };
  }
  function kt(t10, n7) {
    if (!globalThis.Node || !globalThis.Element) return;
    let e4;
    xt.includes(t10) ? e4 = Object.getOwnPropertyDescriptor(Element.prototype, t10) : Et.includes(t10) && (e4 = Object.getOwnPropertyDescriptor(Node.prototype, t10)), e4 || (e4 = Object.getOwnPropertyDescriptor(n7, t10)), e4 && Object.defineProperty(n7, "__" + t10, e4);
  }
  function Ct(t10, n7) {
    if ("__" + n7 in t10) {
      const e4 = t10["__" + n7];
      return "function" != typeof e4 ? e4 : e4.bind(t10);
    }
    return "function" != typeof t10[n7] ? t10[n7] : t10[n7].bind(t10);
  }
  function Pt(t10, n7, e4, o5, s8, l7, i6, r12, c7) {
    o5["s-sr"] = true, e4.S = t10 || null, e4.N = "slot";
    const u6 = (null == s8 ? void 0 : s8.k) ? s8.k["s-id"] || s8.k.getAttribute("s-id") : "";
    if (r12 && L.document) {
      const l8 = e4.k = L.document.createElement(e4.N);
      e4.S && e4.k.setAttribute("name", t10), s8.k.shadowRoot && u6 && u6 !== e4.C ? Ct(s8.k, "insertBefore")(l8, Ct(s8.k, "children")[0]) : Ct(Ct(o5, "parentNode"), "insertBefore")(l8, o5), qt(c7, n7, t10, o5, e4.C), o5.remove(), "0" === e4.I && (r12[e4.T] = e4.k);
    } else {
      const l8 = e4.k, i7 = u6 && u6 !== e4.C && s8.k.shadowRoot;
      qt(c7, n7, t10, o5, i7 ? u6 : e4.C), lt(o5), i7 && s8.k.insertBefore(l8, s8.k.children[0]);
    }
    l7.push(e4), i6.push(e4), s8.j || (s8.j = []), s8.j[e4.T] = e4;
  }
  function hn(t10) {
    return t10.includes("ref") ? [...t10.filter(((t11) => "ref" !== t11)), "ref"] : t10;
  }
  function Ln(t10, n7, e4, o5) {
    var s8, l7;
    let i6;
    if (t10 && "string" == typeof n7["s-sn"] && n7["s-sr"] && t10.parentNode && t10.parentNode["s-sc"] && (i6 = n7["s-si"] || t10.parentNode["s-sc"])) {
      const t11 = n7["s-sn"], r12 = n7["s-hn"];
      if (null == (s8 = e4.classList) || s8.add(i6 + "-s"), o5 && (null == (l7 = o5.classList) ? void 0 : l7.contains(i6 + "-s"))) {
        let n8 = (o5.__childNodes || o5.childNodes)[0], e5 = false;
        for (; n8; ) {
          if (n8["s-sn"] !== t11 && n8["s-hn"] === r12 && n8["s-sr"]) {
            e5 = true;
            break;
          }
          n8 = n8.nextSibling;
        }
        e5 || o5.classList.remove(i6 + "-s");
      }
    }
  }
  function re(t10) {
    return t10;
  }
  var t, n, e, u, f, a, d, h, v, p, b, $, g, m, y, j, O, S, N, x, E, k, C, M, I, T, L, A, R, B, _, F, U, D, H, W, V, P, q, z, J, Y, Q, X, nt, et, ot, st, ct, ut, ft, at, dt, ht, vt, pt, bt, $t, gt, mt, yt, wt, jt, Ot, St, Nt, xt, Et, Mt, It, Tt, Lt, At, Rt, Bt, _t, Ft, Ut, Dt, Ht, Wt, Vt, qt, zt, Yt, Gt, Zt, Kt, Qt, Xt, tn, nn, en, on, sn, ln, rn, cn, un, fn, an, dn, vn, pn, bn, $n, gn, mn, yn, wn, jn, On, Sn, Nn, xn, En, kn, Cn, Mn, In, Tn, An, Rn, Bn, _n, Fn, Un, Dn, Hn, Wn, Vn, Pn, qn, zn, Jn, Yn, Gn, Zn, Kn, Xn, te, ne, ee;
  var init_p_D5PHz5l0 = __esm({
    "node_modules/@ionic/core/components/p-D5PHz5l0.js"() {
      t = "hydrated";
      n = class {
        constructor() {
          this.m = /* @__PURE__ */ new Map();
        }
        reset(t10) {
          this.m = new Map(Object.entries(t10));
        }
        get(t10, n7) {
          const e4 = this.m.get(t10);
          return void 0 !== e4 ? e4 : n7;
        }
        getBoolean(t10, n7 = false) {
          const e4 = this.m.get(t10);
          return void 0 === e4 ? n7 : "string" == typeof e4 ? "true" === e4 : !!e4;
        }
        getNumber(t10, n7) {
          const e4 = parseFloat(this.m.get(t10));
          return isNaN(e4) ? void 0 !== n7 ? n7 : NaN : e4;
        }
        set(t10, n7) {
          this.m.set(t10, n7);
        }
      };
      e = new n();
      !(function(t10) {
        t10.OFF = "OFF", t10.ERROR = "ERROR", t10.WARN = "WARN", t10.DEBUG = "DEBUG";
      })(u || (u = {}));
      f = { [u.OFF]: 0, [u.ERROR]: 1, [u.WARN]: 2, [u.DEBUG]: 3 };
      a = (t10) => {
        const n7 = String(e.get("logLevel", u.WARN)).toUpperCase();
        return f[n7] >= f[t10];
      };
      d = (t10, ...n7) => {
        if (a(u.WARN)) return console.warn(`[Ionic Warning]: ${t10}`, ...n7);
      };
      h = (t10, ...n7) => {
        if (a(u.ERROR)) return console.error(`[Ionic Error]: ${t10}`, ...n7);
      };
      v = (t10, ...n7) => console.error(`<${t10.tagName.toLowerCase()}> must be used inside ${n7.join(" or ")}.`);
      p = { isBrowser: true };
      b = ((t10) => (t10.Undefined = "undefined", t10.Null = "null", t10.String = "string", t10.Number = "number", t10.SpecialNumber = "number", t10.Boolean = "boolean", t10.BigInt = "bigint", t10))(b || {});
      $ = ((t10) => (t10.Array = "array", t10.Date = "date", t10.Map = "map", t10.Object = "object", t10.RegularExpression = "regexp", t10.Set = "set", t10.Channel = "channel", t10.Symbol = "symbol", t10))($ || {});
      g = "type";
      m = "value";
      y = "serialized:";
      O = (t10, n7) => {
        var e4;
        Object.entries(null != (e4 = n7.o.t) ? e4 : {}).map((([e5, [o5]]) => {
          if (31 & o5 || 32 & o5) {
            const o6 = t10[e5], s8 = w(Object.getPrototypeOf(t10), e5, true) || Object.getOwnPropertyDescriptor(t10, e5);
            s8 && Object.defineProperty(t10, e5, { get() {
              return s8.get.call(this);
            }, set(t11) {
              s8.set.call(this, t11);
            }, configurable: true, enumerable: true }), n7.l.has(e5) ? t10[e5] = n7.l.get(e5) : void 0 !== o6 && (t10[e5] = o6);
          }
        }));
      };
      S = (t10) => {
        if (t10.__stencil__getHostRef) return t10.__stencil__getHostRef();
      };
      N = (t10, n7) => n7 in t10;
      x = (t10, n7) => (0, console.error)(t10, n7);
      E = /* @__PURE__ */ new Map();
      k = [];
      C = "s-id";
      M = "sty-id";
      I = "c-id";
      T = "http://www.w3.org/1999/xlink";
      L = "undefined" != typeof window ? window : {};
      A = L.HTMLElement || class {
      };
      R = { i: 0, u: "", jmp: (t10) => t10(), raf: (t10) => requestAnimationFrame(t10), ael: (t10, n7, e4, o5) => t10.addEventListener(n7, e4, o5), rel: (t10, n7, e4, o5) => t10.removeEventListener(n7, e4, o5), ce: (t10, n7) => new CustomEvent(t10, n7) };
      B = (() => {
        var t10;
        let n7 = false;
        try {
          null == (t10 = L.document) || t10.addEventListener("e", null, Object.defineProperty({}, "passive", { get() {
            n7 = true;
          } }));
        } catch (t11) {
        }
        return n7;
      })();
      _ = (() => {
        try {
          return !!L.document.adoptedStyleSheets && (new CSSStyleSheet(), "function" == typeof new CSSStyleSheet().replaceSync);
        } catch (t10) {
        }
        return false;
      })();
      F = !!_ && (() => !!L.document && Object.getOwnPropertyDescriptor(L.document.adoptedStyleSheets, "length").writable)();
      U = false;
      D = [];
      H = [];
      W = () => {
        var t10;
        return (null == (t10 = L.document) ? void 0 : t10.hidden) ? setTimeout(q, 16) : R.raf(q);
      };
      V = (t10, n7) => (e4) => {
        t10.push(e4), U || (U = true, n7 && 4 & R.i ? z(q) : W());
      };
      P = (t10) => {
        for (let n7 = 0; n7 < t10.length; n7++) try {
          t10[n7](performance.now());
        } catch (t11) {
          x(t11);
        }
        t10.length = 0;
      };
      q = () => {
        P(D), P(H), (U = D.length > 0) && W();
      };
      z = (t10) => Promise.resolve(void 0).then(t10);
      J = V(D, false);
      Y = V(H, true);
      Q = (t10) => {
        const n7 = Ct(t10, "childNodes");
        t10.tagName && t10.tagName.includes("-") && t10["s-cr"] && "SLOT-FB" !== t10.tagName && tt(n7, t10.tagName).forEach(((t11) => {
          1 === t11.nodeType && "SLOT-FB" === t11.tagName && (t11.hidden = !!nt(t11, st(t11), false).length);
        }));
        let e4 = 0;
        for (e4 = 0; e4 < n7.length; e4++) {
          const t11 = n7[e4];
          1 === t11.nodeType && Ct(t11, "childNodes").length && Q(t11);
        }
      };
      X = (t10) => {
        const n7 = [];
        for (let e4 = 0; e4 < t10.length; e4++) {
          const o5 = t10[e4]["s-nr"] || void 0;
          o5 && o5.isConnected && n7.push(o5);
        }
        return n7;
      };
      nt = (t10, n7, e4 = true) => {
        const o5 = [];
        (e4 && t10["s-sr"] || !t10["s-sr"]) && o5.push(t10);
        let s8 = t10;
        for (; s8 = s8.nextSibling; ) st(s8) !== n7 || !e4 && s8["s-sr"] || o5.push(s8);
        return o5;
      };
      et = (t10, n7) => 1 === t10.nodeType ? null === t10.getAttribute("slot") && "" === n7 || t10.getAttribute("slot") === n7 : t10["s-sn"] === n7 || "" === n7;
      ot = (t10, n7, e4, o5) => {
        if (t10["s-ol"] && t10["s-ol"].isConnected) return;
        const s8 = document.createTextNode("");
        if (s8["s-nr"] = t10, !n7["s-cr"] || !n7["s-cr"].parentNode) return;
        const l7 = n7["s-cr"].parentNode, i6 = Ct(l7, e4 ? "prepend" : "appendChild");
        if (void 0 !== o5) {
          s8["s-oo"] = o5;
          const t11 = Ct(l7, "childNodes"), n8 = [s8];
          t11.forEach(((t12) => {
            t12["s-nr"] && n8.push(t12);
          })), n8.sort(((t12, n9) => !t12["s-oo"] || t12["s-oo"] < (n9["s-oo"] || 0) ? -1 : !n9["s-oo"] || n9["s-oo"] < t12["s-oo"] ? 1 : 0)), n8.forEach(((t12) => i6.call(l7, t12)));
        } else i6.call(l7, s8);
        t10["s-ol"] = s8, t10["s-sh"] = n7["s-hn"];
      };
      st = (t10) => "string" == typeof t10["s-sn"] ? t10["s-sn"] : 1 === t10.nodeType && t10.getAttribute("slot") || void 0;
      ct = (t10) => {
        if (t10.__cloneNode) return;
        const n7 = t10.__cloneNode = t10.cloneNode;
        t10.cloneNode = function(t11) {
          const e4 = this.shadowRoot && true, o5 = n7.call(this, !!e4 && t11);
          if (!e4 && t11) {
            let t12, n8, e5 = 0;
            const s8 = ["s-id", "s-cr", "s-lr", "s-rc", "s-sc", "s-p", "s-cn", "s-sr", "s-sn", "s-hn", "s-ol", "s-nr", "s-si", "s-rf", "s-scs"], l7 = this.__childNodes || this.childNodes;
            for (; e5 < l7.length; e5++) t12 = l7[e5]["s-nr"], n8 = s8.every(((t13) => !l7[e5][t13])), t12 && (o5.__appendChild ? o5.__appendChild(t12.cloneNode(true)) : o5.appendChild(t12.cloneNode(true))), n8 && o5.appendChild(l7[e5].cloneNode(true));
          }
          return o5;
        };
      };
      ut = (t10) => {
        t10.__appendChild || (t10.__appendChild = t10.appendChild, t10.appendChild = function(t11) {
          const { slotName: n7, slotNode: e4 } = rt(t11, this);
          if (e4) {
            ot(t11, e4);
            const o5 = nt(e4, n7), s8 = o5[o5.length - 1], l7 = o5.every(((t12) => t12["s-sr"])), i6 = Ct(s8, "parentNode"), r12 = Ct(i6, "insertBefore")(t11, s8.nextSibling);
            return it(e4), l7 && Q(this), r12;
          }
          return this.__appendChild(t11);
        });
      };
      ft = (t10) => {
        t10.__removeChild || (t10.__removeChild = t10.removeChild, t10.removeChild = function(t11) {
          return t11 && void 0 !== t11["s-sn"] && tt(this.__childNodes || this.childNodes, this.tagName, t11["s-sn"])[0] && t11.isConnected ? (t11.remove(), void Q(this)) : this.__removeChild(t11);
        });
      };
      at = (t10) => {
        t10.__prepend || (t10.__prepend = t10.prepend, t10.prepend = function(...n7) {
          n7.forEach(((n8) => {
            "string" == typeof n8 && (n8 = this.ownerDocument.createTextNode(n8));
            const e4 = (n8["s-sn"] = st(n8)) || "", o5 = tt(Ct(this, "childNodes"), this.tagName, e4)[0];
            if (o5) {
              ot(n8, o5, true);
              const t11 = nt(o5, e4)[0], s8 = Ct(t11, "parentNode"), l7 = Ct(s8, "insertBefore")(n8, Ct(t11, "nextSibling"));
              return it(o5), l7;
            }
            return 1 === n8.nodeType && n8.getAttribute("slot") && (n8.hidden = true), t10.__prepend.call(this, n8);
          }));
        });
      };
      dt = (t10) => {
        t10.__append || (t10.__append = t10.append, t10.append = function(...t11) {
          t11.forEach(((t12) => {
            "string" == typeof t12 && (t12 = this.ownerDocument.createTextNode(t12)), this.appendChild(t12);
          }));
        });
      };
      ht = (t10) => {
        if (t10.__insertAdjacentHTML) return;
        const n7 = t10.insertAdjacentHTML;
        t10.insertAdjacentHTML = function(t11, e4) {
          if ("afterbegin" !== t11 && "beforeend" !== t11) return n7.call(this, t11, e4);
          const o5 = this.ownerDocument.createElement("_");
          let s8;
          if (o5.innerHTML = e4, "afterbegin" === t11) for (; s8 = o5.firstChild; ) this.prepend(s8);
          else if ("beforeend" === t11) for (; s8 = o5.firstChild; ) this.append(s8);
        };
      };
      vt = (t10) => {
        if (t10.__insertAdjacentText) return;
        const n7 = t10.__insertAdjacentText = t10.insertAdjacentText;
        t10.insertAdjacentText = function(t11, e4) {
          "afterbegin" === t11 ? this.prepend(this.ownerDocument.createTextNode(String(e4))) : "beforeend" === t11 ? this.append(this.ownerDocument.createTextNode(String(e4))) : n7.call(this, t11, e4);
        };
      };
      pt = (t10) => {
        t10.__insertBefore || t10.__insertBefore || (t10.__insertBefore = t10.insertBefore, t10.insertBefore = function(t11, n7) {
          const { slotName: e4, slotNode: o5 } = rt(t11, this);
          if (o5) {
            if (null === n7) return this.appendChild(t11), t11;
            if ((this.__childNodes ? this.childNodes : X(this.childNodes)).includes(n7)) {
              if (e4 !== n7["s-sn"]) this.appendChild(t11);
              else {
                ot(t11, o5);
                const e5 = Ct(n7, "parentNode");
                Ct(e5, "insertBefore")(t11, n7), it(o5);
              }
              return t11;
            }
          }
          const s8 = null == n7 ? void 0 : n7.__parentNode;
          return s8 && !this.isSameNode(s8) ? this.appendChild(t11) : this.__insertBefore(t11, n7);
        });
      };
      bt = (t10) => {
        if (t10.__insertAdjacentElement) return;
        const n7 = t10.insertAdjacentElement;
        t10.insertAdjacentElement = function(t11, e4) {
          return "afterbegin" !== t11 && "beforeend" !== t11 ? n7.call(this, t11, e4) : "afterbegin" === t11 ? (this.prepend(e4), e4) : "beforeend" === t11 ? (this.append(e4), e4) : e4;
        };
      };
      $t = (t10) => {
        kt("textContent", t10), Object.defineProperty(t10, "textContent", { get: function() {
          let t11 = "";
          return (this.__childNodes ? this.childNodes : X(this.childNodes)).forEach(((n7) => t11 += n7.textContent || "")), t11;
        }, set: function(t11) {
          mt(this), null != t11 && "" !== t11 && this.append(this.ownerDocument.createTextNode(String(t11)));
        } });
      };
      gt = (t10) => {
        if (!globalThis.HTMLElement) return;
        const n7 = (n8, e4, o5) => {
          var s8;
          const l7 = null == (s8 = Object.getOwnPropertyDescriptor(n8, e4)) ? void 0 : s8.get;
          l7 && Object.defineProperty(t10, e4, { get: l7, set: function(t11) {
            mt(this), Array.from(Ct(this, "childNodes")).forEach(((t12) => {
              t12["s-cn"] || t12["s-nr"] || t12["s-hn"] === this.tagName || t12.remove();
            })), o5(this, null != t11 ? t11 : "");
          } });
        };
        n7(Element.prototype, "innerHTML", ((t11, n8) => t11.insertAdjacentHTML("beforeend", n8))), n7(HTMLElement.prototype, "innerText", ((t11, n8) => t11.append(n8)));
      };
      mt = (t10) => {
        (t10.__childNodes ? t10.childNodes : X(t10.childNodes)).forEach(((t11) => {
          t11["s-ol"] && t11["s-ol"].remove(), t11.remove();
        }));
      };
      yt = (t10) => {
        class n7 extends Array {
          item(t11) {
            return this[t11];
          }
        }
        kt("children", t10), Object.defineProperty(t10, "children", { get() {
          return this.childNodes.filter(((t11) => 1 === t11.nodeType));
        } }), Object.defineProperty(t10, "childElementCount", { get() {
          return this.children.length;
        } }), kt("firstChild", t10), Object.defineProperty(t10, "firstChild", { get() {
          return this.childNodes[0] || null;
        } }), kt("lastChild", t10), Object.defineProperty(t10, "lastChild", { get() {
          return this.childNodes[this.childNodes.length - 1] || null;
        } }), kt("childNodes", t10), Object.defineProperty(t10, "childNodes", { get() {
          const t11 = new n7();
          return t11.push(...X(this.__childNodes)), t11;
        } });
      };
      wt = (t10) => {
        t10 && !t10.__nextSibling && (kt("nextSibling", t10), Object.defineProperty(t10, "nextSibling", { get: function() {
          var t11;
          const n7 = null == (t11 = this["s-ol"]) ? void 0 : t11.parentNode.childNodes, e4 = null == n7 ? void 0 : n7.indexOf(this);
          return n7 && e4 > -1 ? n7[e4 + 1] || null : this.__nextSibling;
        } }));
      };
      jt = (t10) => {
        t10 && !t10.__nextElementSibling && (kt("nextElementSibling", t10), Object.defineProperty(t10, "nextElementSibling", { get: function() {
          var t11;
          const n7 = null == (t11 = this["s-ol"]) ? void 0 : t11.parentNode.children, e4 = null == n7 ? void 0 : n7.indexOf(this);
          return n7 && e4 > -1 ? n7[e4 + 1] || null : this.__nextElementSibling;
        } }));
      };
      Ot = (t10) => {
        t10 && !t10.__previousSibling && (kt("previousSibling", t10), Object.defineProperty(t10, "previousSibling", { get: function() {
          var t11;
          const n7 = null == (t11 = this["s-ol"]) ? void 0 : t11.parentNode.childNodes, e4 = null == n7 ? void 0 : n7.indexOf(this);
          return n7 && e4 > -1 ? n7[e4 - 1] || null : this.__previousSibling;
        } }));
      };
      St = (t10) => {
        t10 && !t10.__previousElementSibling && (kt("previousElementSibling", t10), Object.defineProperty(t10, "previousElementSibling", { get: function() {
          var t11;
          const n7 = null == (t11 = this["s-ol"]) ? void 0 : t11.parentNode.children, e4 = null == n7 ? void 0 : n7.indexOf(this);
          return n7 && e4 > -1 ? n7[e4 - 1] || null : this.__previousElementSibling;
        } }));
      };
      Nt = (t10) => {
        t10 && !t10.__parentNode && (kt("parentNode", t10), Object.defineProperty(t10, "parentNode", { get: function() {
          var t11;
          return (null == (t11 = this["s-ol"]) ? void 0 : t11.parentNode) || this.__parentNode;
        }, set: function(t11) {
          this.__parentNode = t11;
        } }));
      };
      xt = ["children", "nextElementSibling", "previousElementSibling"];
      Et = ["childNodes", "firstChild", "lastChild", "nextSibling", "previousSibling", "textContent", "parentNode"];
      Mt = /* @__PURE__ */ new WeakMap();
      It = (t10, n7, e4) => {
        let o5 = E.get(t10);
        _ && e4 ? (o5 = o5 || new CSSStyleSheet(), "string" == typeof o5 ? o5 = n7 : o5.replaceSync(n7)) : o5 = n7, E.set(t10, o5);
      };
      Tt = (t10, n7, e4) => {
        var o5, s8, l7;
        const i6 = Lt(n7, e4), r12 = E.get(i6);
        if (!L.document) return i6;
        if (t10 = 11 === t10.nodeType ? t10 : L.document, r12) if ("string" == typeof r12) {
          let e5, l8 = Mt.get(t10 = t10.head || t10);
          if (l8 || Mt.set(t10, l8 = /* @__PURE__ */ new Set()), t10.querySelector(`[${M}="${i6}"]`)) l8.add(i6);
          else if (!l8.has(i6)) {
            e5 = L.document.createElement("style"), e5.textContent = r12;
            const c7 = null != (o5 = R.h) ? o5 : (function() {
              var t11, n8, e6;
              return null != (e6 = null == (n8 = null == (t11 = L.document.head) ? void 0 : t11.querySelector('meta[name="csp-nonce"]')) ? void 0 : n8.getAttribute("content")) ? e6 : void 0;
            })();
            if (null != c7 && e5.setAttribute("nonce", c7), !(1 & n7.i)) if ("HEAD" === t10.nodeName) {
              const n8 = t10.querySelectorAll("link[rel=preconnect]"), o6 = n8.length > 0 ? n8[n8.length - 1].nextSibling : t10.querySelector("style");
              t10.insertBefore(e5, (null == o6 ? void 0 : o6.parentNode) === t10 ? o6 : null);
            } else if ("host" in t10) if (_) {
              const n8 = new (null != (s8 = t10.defaultView) ? s8 : t10.ownerDocument.defaultView).CSSStyleSheet();
              n8.replaceSync(r12), F ? t10.adoptedStyleSheets.unshift(n8) : t10.adoptedStyleSheets = [n8, ...t10.adoptedStyleSheets];
            } else {
              const n8 = t10.querySelector("style");
              n8 ? n8.textContent = r12 + n8.textContent : t10.prepend(e5);
            }
            else t10.append(e5);
            1 & n7.i && t10.insertBefore(e5, null), 4 & n7.i && (e5.textContent += "slot-fb{display:contents}slot-fb[hidden]{display:none}"), l8 && l8.add(i6);
          }
        } else {
          let n8 = Mt.get(t10);
          if (n8 || Mt.set(t10, n8 = /* @__PURE__ */ new Set()), !n8.has(i6)) {
            const e5 = null != (l7 = t10.defaultView) ? l7 : t10.ownerDocument.defaultView;
            let o6;
            if (r12.constructor === e5.CSSStyleSheet) o6 = r12;
            else {
              o6 = new e5.CSSStyleSheet();
              for (let t11 = 0; t11 < r12.cssRules.length; t11++) o6.insertRule(r12.cssRules[t11].cssText, t11);
            }
            if (F ? t10.adoptedStyleSheets.push(o6) : t10.adoptedStyleSheets = [...t10.adoptedStyleSheets, o6], n8.add(i6), "host" in t10) {
              const n9 = t10.querySelector(`[${M}="${i6}"]`);
              n9 && Y((() => n9.remove()));
            }
          }
        }
        return i6;
      };
      Lt = (t10, n7) => "sc-" + (n7 && 32 & t10.i ? t10.v + "-" + n7 : t10.v);
      At = (t10) => "object" == (t10 = typeof t10) || "function" === t10;
      Rt = (t10, n7, ...e4) => {
        let o5 = null, s8 = null, l7 = null, i6 = false, r12 = false;
        const c7 = [], u6 = (n8) => {
          for (let e5 = 0; e5 < n8.length; e5++) if (o5 = n8[e5], Array.isArray(o5)) u6(o5);
          else if (null != o5 && "boolean" != typeof o5) {
            if (i6 = "function" != typeof t10 && !At(o5)) o5 = String(o5);
            else if ("function" != typeof t10 && void 0 === o5.i) {
              x("Invalid vNode child");
              continue;
            }
            i6 && r12 ? c7[c7.length - 1].p += o5 : c7.push(i6 ? Bt(null, o5) : o5), r12 = i6;
          }
        };
        if (u6(e4), n7) {
          n7.key && (s8 = n7.key), n7.name && (l7 = n7.name);
          {
            const t11 = n7.className || n7.class;
            t11 && (n7.class = "object" != typeof t11 ? t11 : Object.keys(t11).filter(((n8) => t11[n8])).join(" "));
          }
        }
        if ("function" == typeof t10) return t10(null === n7 ? {} : n7, c7, Ft);
        const f7 = Bt(t10, null);
        return f7.$ = n7, c7.length > 0 && (f7.j = c7), f7.O = s8, f7.S = l7, f7;
      };
      Bt = (t10, n7) => ({ i: 0, N: t10, p: null != n7 ? n7 : null, k: null, j: null, $: null, O: null, S: null });
      _t = {};
      Ft = { forEach: (t10, n7) => t10.map(Ut).forEach(n7), map: (t10, n7) => t10.map(Ut).map(n7).map(Dt) };
      Ut = (t10) => ({ vattrs: t10.$, vchildren: t10.j, vkey: t10.O, vname: t10.S, vtag: t10.N, vtext: t10.p });
      Dt = (t10) => {
        if ("function" == typeof t10.vtag) {
          const n8 = { ...t10.vattrs };
          return t10.vkey && (n8.key = t10.vkey), t10.vname && (n8.name = t10.vname), Rt(t10.vtag, n8, ...t10.vchildren || []);
        }
        const n7 = Bt(t10.vtag, t10.vtext);
        return n7.$ = t10.vattrs, n7.j = t10.vchildren, n7.O = t10.vkey, n7.S = t10.vname, n7;
      };
      Ht = (t10, n7, e4, o5, s8, l7, i6, r12 = []) => {
        let c7, u6, f7, a7;
        const d7 = s8["s-sc"];
        if (1 === l7.nodeType) {
          if (c7 = l7.getAttribute(I), c7 && l7 !== s8 && (u6 = c7.split("."), u6[0] === i6 || "0" === u6[0])) {
            f7 = Vt({ i: 0, C: u6[0], M: u6[1], I: u6[2], T: u6[3], N: l7.tagName.toLowerCase(), k: l7, $: { class: l7.className || "" } }), n7.push(f7), l7.removeAttribute(I), t10.j || (t10.j = []), d7 && u6[0] === i6 && (l7["s-si"] = d7, f7.$.class += " " + d7);
            const s9 = f7.k.getAttribute("s-sn");
            "string" == typeof s9 && ("slot-fb" === f7.N && (Pt(s9, u6[2], f7, l7, t10, n7, e4, o5, r12), d7 && l7.classList.add(d7)), f7.k["s-sn"] = s9, f7.k.removeAttribute("s-sn")), void 0 !== f7.T && (t10.j[f7.T] = f7), t10 = f7, o5 && "0" === f7.I && (o5[f7.T] = f7.k);
          }
          if (l7.shadowRoot) for (a7 = l7.shadowRoot.childNodes.length - 1; a7 >= 0; a7--) Ht(t10, n7, e4, o5, s8, l7.shadowRoot.childNodes[a7], i6, r12);
          const h6 = l7.__childNodes || l7.childNodes;
          for (a7 = h6.length - 1; a7 >= 0; a7--) Ht(t10, n7, e4, o5, s8, h6[a7], i6, r12);
        } else if (8 === l7.nodeType) u6 = l7.nodeValue.split("."), (u6[1] === i6 || "0" === u6[1]) && (c7 = u6[0], f7 = Vt({ C: u6[1], M: u6[2], I: u6[3], T: u6[4] || "0", k: l7, $: null, j: null, O: null, S: null, N: null, p: null }), "t" === c7 ? (f7.k = zt(l7, 3), f7.k && 3 === f7.k.nodeType && (f7.p = f7.k.textContent, n7.push(f7), l7.remove(), i6 === f7.C && (t10.j || (t10.j = []), t10.j[f7.T] = f7), o5 && "0" === f7.I && (o5[f7.T] = f7.k))) : "c" === c7 ? (f7.k = zt(l7, 8), f7.k && 8 === f7.k.nodeType && (n7.push(f7), l7.remove())) : f7.C === i6 && ("s" === c7 ? Pt(l7["s-sn"] = u6[5] || "", u6[2], f7, l7, t10, n7, e4, o5, r12) : "r" === c7 && (o5 ? l7.remove() : (s8["s-cr"] = l7, l7["s-cn"] = true))));
        else if (t10 && "style" === t10.N) {
          const n8 = Bt(null, l7.textContent);
          n8.k = l7, n8.T = "0", t10.j = [n8];
        }
        return t10;
      };
      Wt = (t10, n7) => {
        if (1 === t10.nodeType) {
          const e4 = t10[C] || t10.getAttribute(C);
          e4 && n7.set(e4, t10);
          let o5 = 0;
          if (t10.shadowRoot) for (; o5 < t10.shadowRoot.childNodes.length; o5++) Wt(t10.shadowRoot.childNodes[o5], n7);
          const s8 = t10.__childNodes || t10.childNodes;
          for (o5 = 0; o5 < s8.length; o5++) Wt(s8[o5], n7);
        } else if (8 === t10.nodeType) {
          const e4 = t10.nodeValue.split(".");
          "o" === e4[0] && (n7.set(e4[1] + "." + e4[2], t10), t10.nodeValue = "", t10["s-en"] = e4[3]);
        }
      };
      Vt = (t10) => ({ i: 0, C: null, M: null, I: null, T: "0", k: null, $: null, j: null, O: null, S: null, N: null, p: null, ...t10 });
      qt = (t10, n7, e4, o5, s8) => {
        var l7, i6;
        let r12 = o5.nextSibling;
        if (t10[n7] = t10[n7] || [], r12 && !(null == (l7 = r12.nodeValue) ? void 0 : l7.startsWith("s."))) do {
          !r12 || (r12.getAttribute && r12.getAttribute("slot") || r12["s-sn"]) !== e4 && ("" !== e4 || r12["s-sn"] || r12.getAttribute && r12.getAttribute("slot") || 8 !== r12.nodeType && 3 !== r12.nodeType) || (r12["s-sn"] = e4, t10[n7].push({ slot: o5, node: r12, hostId: s8 })), r12 = null == r12 ? void 0 : r12.nextSibling;
        } while (r12 && !(null == (i6 = r12.nodeValue) ? void 0 : i6.startsWith("s.")));
      };
      zt = (t10, n7) => {
        let e4 = t10;
        do {
          e4 = e4.nextSibling;
        } while (e4 && (e4.nodeType !== n7 || !e4.nodeValue));
        return e4;
      };
      Yt = (t10) => {
        var n7;
        return null == (n7 = S(t10)) ? void 0 : n7.L;
      };
      Gt = (t10) => {
        if (!t10) return;
        const n7 = Object.keys(t10);
        if (0 === n7.length) return;
        let e4 = false;
        for (const o6 of n7) {
          if (e4) break;
          for (const n8 of t10[o6]) if ("string" == typeof n8) {
            e4 = true;
            break;
          }
        }
        if (!e4) return t10;
        const o5 = {};
        for (const e5 of n7) o5[e5] = t10[e5].map(((t11) => "string" == typeof t11 ? { [t11]: 0 } : t11));
        return o5;
      };
      Zt = class t2 {
        static fromLocalValue(n7) {
          const e4 = n7[g], o5 = m in n7 ? n7[m] : void 0;
          switch (e4) {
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
              return o5.map(((n9) => t2.fromLocalValue(n9)));
            case "date":
              return new Date(o5);
            case "map":
              const n8 = /* @__PURE__ */ new Map();
              for (const [e5, s9] of o5) {
                const o6 = "object" == typeof e5 && null !== e5 ? t2.fromLocalValue(e5) : e5, l8 = t2.fromLocalValue(s9);
                n8.set(o6, l8);
              }
              return n8;
            case "object":
              const s8 = {};
              for (const [n9, e5] of o5) s8[n9] = t2.fromLocalValue(e5);
              return s8;
            case "regexp":
              const { pattern: l7, flags: i6 } = o5;
              return new RegExp(l7, i6);
            case "set":
              const r12 = /* @__PURE__ */ new Set();
              for (const n9 of o5) r12.add(t2.fromLocalValue(n9));
              return r12;
            case "symbol":
              return Symbol(o5);
            default:
              throw new Error(`Unsupported type: ${e4}`);
          }
        }
        static fromLocalValueArray(n7) {
          return n7.map(((n8) => t2.fromLocalValue(n8)));
        }
        static isLocalValueObject(t10) {
          if ("object" != typeof t10 || null === t10) return false;
          if (!t10.hasOwnProperty(g)) return false;
          const n7 = t10[g];
          return !!Object.values({ ...b, ...$ }).includes(n7) && ("null" === n7 || "undefined" === n7 || t10.hasOwnProperty(m));
        }
      };
      tn = (t10, n7) => {
        return "string" == typeof t10 && t10.startsWith(y) ? t10 = "string" == typeof (e4 = t10) && e4.startsWith(y) ? Zt.fromLocalValue(JSON.parse((function(t11) {
          const n8 = atob(t11), e5 = new Uint8Array(n8.length);
          for (let t12 = 0; t12 < n8.length; t12++) e5[t12] = n8.charCodeAt(t12);
          return new TextDecoder().decode(e5);
        })(e4.slice(11)))) : e4 : null == t10 || At(t10) ? t10 : 4 & n7 ? "false" !== t10 && ("" === t10 || !!t10) : 2 & n7 ? "string" == typeof t10 ? parseFloat(t10) : "number" == typeof t10 ? t10 : NaN : 1 & n7 ? String(t10) : t10;
        var e4;
      };
      nn = (t10, n7, e4) => {
        const o5 = t10;
        return { emit: (t11) => en(o5, n7, { bubbles: !!(4 & e4), composed: !!(2 & e4), cancelable: !!(1 & e4), detail: t11 }) };
      };
      en = (t10, n7, e4) => {
        const o5 = R.ce(n7, e4);
        return t10.dispatchEvent(o5), o5;
      };
      on = (t10, n7, e4, o5, s8, l7, i6) => {
        if (e4 === o5) return;
        let r12 = N(t10, n7), c7 = n7.toLowerCase();
        if ("class" === n7) {
          const n8 = t10.classList, s9 = un(e4);
          let r13 = un(o5);
          if ((t10["s-si"] || t10["s-sc"]) && i6) {
            const e5 = t10["s-sc"] || t10["s-si"];
            r13.push(e5), s9.forEach(((t11) => {
              t11.startsWith(e5) && r13.push(t11);
            })), r13 = [...new Set(r13)].filter(((t11) => t11)), n8.add(...r13);
          } else {
            let e5 = s9.filter(((t11) => t11 && !r13.includes(t11)));
            if (i6 && !(4 & l7)) {
              const n9 = cn(t10);
              e5 = e5.filter(((t11) => !n9.includes(t11)));
            }
            n8.remove(...e5), n8.add(...r13.filter(((t11) => t11 && !s9.includes(t11))));
          }
        } else if ("style" === n7) {
          for (const n8 in e4) o5 && null != o5[n8] || (n8.includes("-") ? t10.style.removeProperty(n8) : t10.style[n8] = "");
          for (const n8 in o5) e4 && o5[n8] === e4[n8] || (n8.includes("-") ? t10.style.setProperty(n8, o5[n8]) : t10.style[n8] = o5[n8]);
        } else if ("key" === n7) ;
        else if ("ref" === n7) o5 && In(o5, t10);
        else if (t10.__lookupSetter__(n7) || "o" !== n7[0] || "n" !== n7[1]) {
          if ("a" === n7[0] && n7.startsWith("attr:")) {
            const e5 = n7.slice(5);
            let s9;
            {
              const n8 = S(t10);
              if (n8 && n8.o && n8.o.t) {
                const t11 = n8.o.t[e5];
                t11 && t11[1] && (s9 = t11[1]);
              }
            }
            return s9 || (s9 = e5.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()), void (null == o5 || false === o5 ? false === o5 && "" !== t10.getAttribute(s9) || t10.removeAttribute(s9) : t10.setAttribute(s9, true === o5 ? "" : o5));
          }
          if ("p" === n7[0] && n7.startsWith("prop:")) {
            const e5 = n7.slice(5);
            try {
              t10[e5] = o5;
            } catch (t11) {
            }
            return;
          }
          {
            const i7 = At(o5);
            if ((r12 || i7 && null !== o5) && !s8) try {
              if (t10.tagName.includes("-")) t10[n7] !== o5 && (t10[n7] = o5);
              else {
                const s9 = null == o5 ? "" : o5;
                "list" === n7 ? r12 = false : null != e4 && t10[n7] === s9 || ("function" == typeof t10.__lookupSetter__(n7) ? t10[n7] = s9 : t10.setAttribute(n7, s9));
              }
            } catch (t11) {
            }
            let u6 = false;
            c7 !== (c7 = c7.replace(/^xlink\:?/, "")) && (n7 = c7, u6 = true), null == o5 || false === o5 ? (false !== o5 || "" === t10.getAttribute(n7) || 4 & l7 && !ln(n7)) && (u6 ? t10.removeAttributeNS(T, n7) : t10.removeAttribute(n7)) : (!r12 || 4 & l7 || s8) && !i7 && 1 === t10.nodeType && (o5 = true === o5 ? "" : o5, u6 ? t10.setAttributeNS(T, n7, o5) : t10.setAttribute(n7, o5));
          }
        } else if (n7 = "-" === n7[2] ? n7.slice(3) : N(L, c7) ? c7.slice(2) : c7[2] + n7.slice(3), e4 || o5) {
          const s9 = n7.endsWith(fn);
          n7 = n7.replace(an, ""), e4 && R.rel(t10, n7, e4, s9), o5 && R.ael(t10, n7, o5, s9);
        }
      };
      sn = /* @__PURE__ */ new Set(["draggable", "contenteditable", "spellcheck"]);
      ln = (t10) => sn.has(t10) || t10.startsWith("aria-");
      rn = /\s/;
      cn = (n7) => {
        var e4, o5, s8;
        const l7 = S(n7);
        if (!(l7 && 2 & l7.i)) return [];
        const i6 = un(null == (o5 = null == (e4 = l7.A) ? void 0 : e4.$) ? void 0 : o5.class);
        return i6.push(null != (s8 = t) ? s8 : "hydrated"), i6;
      };
      un = (t10) => ("object" == typeof t10 && t10 && "baseVal" in t10 && (t10 = t10.baseVal), t10 && "string" == typeof t10 ? t10.split(rn) : []);
      fn = "Capture";
      an = new RegExp(fn + "$");
      dn = (t10, n7, e4, o5) => {
        const s8 = 11 === n7.k.nodeType && n7.k.host ? n7.k.host : n7.k, l7 = t10 && t10.$ || {}, i6 = n7.$ || {};
        for (const t11 of hn(Object.keys(l7))) t11 in i6 || on(s8, t11, l7[t11], void 0, e4, n7.i, o5);
        for (const t11 of hn(Object.keys(i6))) on(s8, t11, l7[t11], i6[t11], e4, n7.i, o5);
      };
      vn = false;
      pn = false;
      bn = false;
      $n = false;
      gn = [];
      mn = [];
      yn = (t10, n7, e4) => {
        var o5;
        const s8 = n7.j[e4];
        let l7, i6, r12, c7 = 0;
        if (vn || (bn = true, "slot" === s8.N && (s8.i |= s8.j ? 2 : 1)), null != s8.p) l7 = s8.k = L.document.createTextNode(s8.p);
        else if (1 & s8.i) l7 = s8.k = L.document.createTextNode(""), dn(null, s8, $n);
        else {
          if ($n || ($n = "svg" === s8.N), !L.document) throw new Error("You are trying to render a Stencil component in an environment that doesn't support the DOM.");
          if (l7 = s8.k = L.document.createElementNS($n ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml", !vn && 2 & s8.i ? "slot-fb" : s8.N), $n && "foreignObject" === s8.N && ($n = false), dn(null, s8, $n), null != (u6 = Kt) && void 0 !== u6 && l7["s-si"] !== Kt && l7.classList.add(l7["s-si"] = Kt), s8.j) {
            const n8 = "template" === s8.N ? l7.content : l7;
            for (c7 = 0; c7 < s8.j.length; ++c7) i6 = yn(t10, s8, c7), i6 && n8.appendChild(i6);
          }
          "svg" === s8.N ? $n = false : "foreignObject" === l7.tagName && ($n = true);
        }
        var u6;
        return l7["s-hn"] = Xt, 3 & s8.i && (l7["s-sr"] = true, l7["s-cr"] = Qt, l7["s-sn"] = s8.S || "", l7["s-rf"] = null == (o5 = s8.$) ? void 0 : o5.ref, lt(l7), r12 = t10 && t10.j && t10.j[e4], r12 && r12.N === s8.N && t10.k && wn(t10.k), Ln(Qt, l7, n7.k, null == t10 ? void 0 : t10.k)), l7;
      };
      wn = (t10) => {
        R.i |= 1;
        const n7 = t10.closest(Xt.toLowerCase());
        if (null != n7) {
          const e4 = Array.from(n7.__childNodes || n7.childNodes).find(((t11) => t11["s-cr"])), o5 = Array.from(t10.__childNodes || t10.childNodes);
          for (const t11 of e4 ? o5.reverse() : o5) null != t11["s-sh"] && (Tn(n7, t11, null != e4 ? e4 : null), t11["s-sh"] = void 0, bn = true);
        }
        R.i &= -2;
      };
      jn = (t10, n7) => {
        R.i |= 1;
        const e4 = Array.from(t10.__childNodes || t10.childNodes);
        if (t10["s-sr"]) {
          let n8 = t10;
          for (; n8 = n8.nextSibling; ) n8 && n8["s-sn"] === t10["s-sn"] && n8["s-sh"] === Xt && e4.push(n8);
        }
        for (let t11 = e4.length - 1; t11 >= 0; t11--) {
          const o5 = e4[t11];
          o5["s-hn"] !== Xt && o5["s-ol"] && (Tn(xn(o5).parentNode, o5, xn(o5)), o5["s-ol"].remove(), o5["s-ol"] = void 0, o5["s-sh"] = void 0, bn = true), n7 && jn(o5, n7);
        }
        R.i &= -2;
      };
      On = (t10, n7, e4, o5, s8, l7) => {
        let i6, r12 = t10["s-cr"] && t10["s-cr"].parentNode || t10;
        for (r12.shadowRoot && r12.tagName === Xt && (r12 = r12.shadowRoot), "template" === e4.N && (r12 = r12.content); s8 <= l7; ++s8) o5[s8] && (i6 = yn(null, e4, s8), i6 && (o5[s8].k = i6, Tn(r12, i6, xn(n7))));
      };
      Sn = (t10, n7, e4) => {
        for (let o5 = n7; o5 <= e4; ++o5) {
          const n8 = t10[o5];
          if (n8) {
            const t11 = n8.k;
            Mn(n8), t11 && (pn = true, t11["s-ol"] ? t11["s-ol"].remove() : jn(t11, true), t11.remove());
          }
        }
      };
      Nn = (t10, n7, e4 = false) => t10.N === n7.N && ("slot" === t10.N ? t10.S === n7.S : e4 ? (e4 && !t10.O && n7.O && (t10.O = n7.O), true) : t10.O === n7.O);
      xn = (t10) => t10 && t10["s-ol"] || t10;
      En = (t10, n7, e4 = false) => {
        const o5 = n7.k = t10.k, s8 = t10.j, l7 = n7.j, i6 = n7.N, r12 = n7.p;
        let c7;
        null == r12 ? ($n = "svg" === i6 || "foreignObject" !== i6 && $n, "slot" !== i6 || vn || t10.S !== n7.S && (n7.k["s-sn"] = n7.S || "", wn(n7.k.parentElement)), dn(t10, n7, $n, e4), null !== s8 && null !== l7 ? ((t11, n8, e5, o6, s9 = false) => {
          let l8, i7, r13 = 0, c8 = 0, u6 = 0, f7 = 0, a7 = n8.length - 1, d7 = n8[0], h6 = n8[a7], v4 = o6.length - 1, p6 = o6[0], b7 = o6[v4];
          const $4 = "template" === e5.N ? t11.content : t11;
          for (; r13 <= a7 && c8 <= v4; ) if (null == d7) d7 = n8[++r13];
          else if (null == h6) h6 = n8[--a7];
          else if (null == p6) p6 = o6[++c8];
          else if (null == b7) b7 = o6[--v4];
          else if (Nn(d7, p6, s9)) En(d7, p6, s9), d7 = n8[++r13], p6 = o6[++c8];
          else if (Nn(h6, b7, s9)) En(h6, b7, s9), h6 = n8[--a7], b7 = o6[--v4];
          else if (Nn(d7, b7, s9)) "slot" !== d7.N && "slot" !== b7.N || jn(d7.k.parentNode, false), En(d7, b7, s9), Tn($4, d7.k, h6.k.nextSibling), d7 = n8[++r13], b7 = o6[--v4];
          else if (Nn(h6, p6, s9)) "slot" !== d7.N && "slot" !== b7.N || jn(h6.k.parentNode, false), En(h6, p6, s9), Tn($4, h6.k, d7.k), h6 = n8[--a7], p6 = o6[++c8];
          else {
            for (u6 = -1, f7 = r13; f7 <= a7; ++f7) if (n8[f7] && null !== n8[f7].O && n8[f7].O === p6.O) {
              u6 = f7;
              break;
            }
            u6 >= 0 ? (i7 = n8[u6], i7.N !== p6.N ? l8 = yn(n8 && n8[c8], e5, c8) : (En(i7, p6, s9), n8[u6] = void 0, l8 = i7.k), p6 = o6[++c8]) : (l8 = yn(n8 && n8[c8], e5, c8), p6 = o6[++c8]), l8 && Tn(xn(d7.k).parentNode, l8, xn(d7.k));
          }
          r13 > a7 ? On(t11, null == o6[v4 + 1] ? null : o6[v4 + 1].k, e5, o6, c8, v4) : c8 > v4 && Sn(n8, r13, a7);
        })(o5, s8, n7, l7, e4) : null !== l7 ? (null !== t10.p && (o5.textContent = ""), On(o5, null, n7, l7, 0, l7.length - 1)) : e4 || null === s8 ? e4 && null !== s8 && null === l7 && (n7.j = s8) : Sn(s8, 0, s8.length - 1), $n && "svg" === i6 && ($n = false)) : (c7 = o5["s-cr"]) ? c7.parentNode.textContent = r12 : t10.p !== r12 && (o5.data = r12);
      };
      kn = [];
      Cn = (t10) => {
        let n7, e4, o5;
        const s8 = t10.__childNodes || t10.childNodes;
        for (const t11 of s8) {
          if (t11["s-sr"] && (n7 = t11["s-cr"]) && n7.parentNode) {
            e4 = n7.parentNode.__childNodes || n7.parentNode.childNodes;
            const s9 = t11["s-sn"];
            for (o5 = e4.length - 1; o5 >= 0; o5--) if (n7 = e4[o5], !n7["s-cn"] && !n7["s-nr"] && n7["s-hn"] !== t11["s-hn"] && (!n7["s-sh"] || n7["s-sh"] !== t11["s-hn"] || "" !== s9 && st(n7) === s9)) if (et(n7, s9)) {
              let e5 = kn.find(((t12) => t12.R === n7));
              pn = true, n7["s-sn"] = n7["s-sn"] || s9, e5 ? (e5.R["s-sh"] = t11["s-hn"], e5.B = t11) : (n7["s-sh"] = t11["s-hn"], kn.push({ B: t11, R: n7 })), n7["s-sr"] && kn.map(((t12) => {
                et(t12.R, n7["s-sn"]) && (e5 = kn.find(((t13) => t13.R === n7)), e5 && !t12.B && (t12.B = e5.B));
              }));
            } else kn.some(((t12) => t12.R === n7)) || kn.push({ R: n7 });
          }
          1 === t11.nodeType && Cn(t11);
        }
      };
      Mn = (t10) => {
        t10.$ && t10.$.ref && gn.push((() => t10.$.ref(null))), t10.j && t10.j.map(Mn);
      };
      In = (t10, n7) => {
        mn.push((() => t10(n7)));
      };
      Tn = (t10, n7, e4, o5) => {
        if ("string" == typeof n7["s-sn"] && n7["s-sr"] && n7["s-cr"]) Ln(n7["s-cr"], n7, t10, n7.parentElement);
        else if ("string" == typeof n7["s-sn"]) {
          11 !== t10.getRootNode().nodeType && Nt(n7), t10.insertBefore(n7, e4);
          const { slotNode: s8 } = rt(n7);
          return s8 && !o5 && it(s8), n7;
        }
        return (null == t10 ? void 0 : t10.__insertBefore) ? t10.__insertBefore(n7, e4) : null == t10 ? void 0 : t10.insertBefore(n7, e4);
      };
      An = (t10, n7, e4 = false) => {
        var o5, s8, l7, i6, r12;
        const c7 = t10.$hostElement$, u6 = t10.o, f7 = t10.A || Bt(null, null);
        var a7;
        const d7 = (a7 = n7) && a7.N === _t ? n7 : Rt(null, null, n7);
        if (Xt = c7.tagName, u6._ && (d7.$ = d7.$ || {}, u6._.forEach((([t11, n8]) => {
          d7.$[n8] = c7[t11];
        }))), e4 && d7.$) for (const t11 of Object.keys(d7.$)) c7.hasAttribute(t11) && !["key", "ref", "style", "class"].includes(t11) && (d7.$[t11] = c7[t11]);
        if (d7.N = null, d7.i |= 4, t10.A = d7, d7.k = f7.k = c7.shadowRoot || c7, Kt = c7["s-sc"], vn = !(!(1 & u6.i) || 128 & u6.i), Qt = c7["s-cr"], pn = false, En(f7, d7, e4), R.i |= 1, bn) {
          Cn(d7.k);
          for (const t11 of kn) {
            const n8 = t11.R;
            if (!n8["s-ol"] && L.document) {
              const t12 = L.document.createTextNode("");
              t12["s-nr"] = n8, Tn(n8.parentNode, n8["s-ol"] = t12, n8, e4);
            }
          }
          for (const t11 of kn) {
            const n8 = t11.R, r13 = t11.B;
            if (1 === n8.nodeType && e4 && (n8["s-ih"] = null != (o5 = n8.hidden) && o5), r13) {
              const t12 = r13.parentNode;
              let o6 = r13.nextSibling;
              if (o6 && 1 === o6.nodeType) {
                let e5 = null == (s8 = n8["s-ol"]) ? void 0 : s8.previousSibling;
                for (; e5; ) {
                  let s9 = null != (l7 = e5["s-nr"]) ? l7 : null;
                  if (s9 && s9["s-sn"] === n8["s-sn"] && t12 === (s9.__parentNode || s9.parentNode)) {
                    for (s9 = s9.nextSibling; s9 === n8 || (null == s9 ? void 0 : s9["s-sr"]); ) s9 = null == s9 ? void 0 : s9.nextSibling;
                    if (!s9 || !s9["s-nr"]) {
                      o6 = s9;
                      break;
                    }
                  }
                  e5 = e5.previousSibling;
                }
              }
              if ((!o6 && t12 !== (n8.__parentNode || n8.parentNode) || (n8.__nextSibling || n8.nextSibling) !== o6) && n8 !== o6) {
                if (Tn(t12, n8, o6, e4), 8 === n8.nodeType && n8.nodeValue.startsWith("s-nt-")) {
                  const t13 = L.document.createTextNode(n8.nodeValue.replace(/^s-nt-/, ""));
                  t13["s-hn"] = n8["s-hn"], t13["s-sn"] = n8["s-sn"], t13["s-sh"] = n8["s-sh"], t13["s-sr"] = n8["s-sr"], t13["s-ol"] = n8["s-ol"], t13["s-ol"]["s-nr"] = t13, Tn(n8.parentNode, t13, n8, e4), n8.parentNode.removeChild(n8);
                }
                1 === n8.nodeType && "SLOT-FB" !== n8.tagName && (n8.hidden = null != (i6 = n8["s-ih"]) && i6);
              }
              n8 && "function" == typeof r13["s-rf"] && r13["s-rf"](r13);
            } else 1 === n8.nodeType && (n8.hidden = true);
          }
        }
        if (pn && Q(d7.k), R.i &= -2, kn.length = 0, !vn && !(1 & u6.i) && c7["s-cr"]) {
          const t11 = d7.k.__childNodes || d7.k.childNodes;
          for (const n8 of t11) if (n8["s-hn"] !== Xt && !n8["s-sh"]) {
            if (e4 && null == n8["s-ih"] && (n8["s-ih"] = null != (r12 = n8.hidden) && r12), 1 === n8.nodeType) n8.hidden = true;
            else if (3 === n8.nodeType && n8.nodeValue.trim()) {
              const t12 = L.document.createComment("s-nt-" + n8.nodeValue);
              t12["s-sn"] = n8["s-sn"], Tn(n8.parentNode, t12, n8, e4), n8.parentNode.removeChild(n8);
            }
          }
        }
        Qt = void 0, gn.forEach(((t11) => t11())), gn.length = 0, mn.forEach(((t11) => t11())), mn.length = 0;
      };
      Rn = (t10, n7) => {
        if (n7 && !t10.F && n7["s-p"]) {
          const e4 = n7["s-p"].push(new Promise(((o5) => t10.F = () => {
            n7["s-p"].splice(e4 - 1, 1), o5();
          })));
        }
      };
      Bn = (t10, n7) => {
        if (t10.i |= 16, 4 & t10.i) return void (t10.i |= 512);
        Rn(t10, t10.U);
        const e4 = () => _n(t10, n7);
        if (!n7) return Y(e4);
        queueMicrotask((() => {
          e4();
        }));
      };
      _n = (t10, n7) => {
        const e4 = t10.$hostElement$, o5 = e4;
        if (!o5) throw new Error(`Can't render component <${e4.tagName.toLowerCase()} /> with invalid Stencil runtime! Make sure this imported component is compiled with a \`externalRuntime: true\` flag. For more information, please refer to https://stenciljs.com/docs/custom-elements#externalruntime`);
        let s8;
        return s8 = qn(o5, n7 ? "componentWillLoad" : "componentWillUpdate", void 0, e4), s8 = Fn(s8, (() => qn(o5, "componentWillRender", void 0, e4))), Fn(s8, (() => Dn(t10, o5, n7)));
      };
      Fn = (t10, n7) => Un(t10) ? t10.then(n7).catch(((t11) => {
        console.error(t11), n7();
      })) : n7();
      Un = (t10) => t10 instanceof Promise || t10 && t10.then && "function" == typeof t10.then;
      Dn = async (t10, n7, e4) => {
        var o5;
        const s8 = t10.$hostElement$, l7 = s8["s-rc"];
        e4 && ((t11) => {
          const n8 = t11.o, e5 = t11.$hostElement$, o6 = n8.i, s9 = Tt(e5.shadowRoot ? e5.shadowRoot : e5.getRootNode(), n8, t11.L);
          10 & o6 && (e5["s-sc"] = s9, e5.classList.add(s9 + "-h"));
        })(t10);
        Hn(t10, n7, s8, e4), l7 && (l7.map(((t11) => t11())), s8["s-rc"] = void 0);
        {
          const n8 = null != (o5 = s8["s-p"]) ? o5 : [], e5 = () => Wn(t10);
          0 === n8.length ? e5() : (Promise.all(n8).then(e5).catch(e5), t10.i |= 4, n8.length = 0);
        }
      };
      Hn = (t10, n7, e4, o5) => {
        try {
          n7 = n7.render && n7.render(), t10.i &= -17, t10.i |= 2, An(t10, n7, o5);
        } catch (n8) {
          x(n8, t10.$hostElement$);
        }
        return null;
      };
      Wn = (t10) => {
        const n7 = t10.$hostElement$, e4 = n7, o5 = t10.U;
        qn(e4, "componentDidRender", void 0, n7), 64 & t10.i ? qn(e4, "componentDidUpdate", void 0, n7) : (t10.i |= 64, zn(n7), qn(e4, "componentDidLoad", void 0, n7), t10.D(n7), o5 || Pn()), t10.F && (t10.F(), t10.F = void 0), 512 & t10.i && z((() => Bn(t10, false))), t10.i &= -517;
      };
      Vn = (t10) => {
        var n7;
        {
          const e4 = S(t10), o5 = null == (n7 = null == e4 ? void 0 : e4.$hostElement$) ? void 0 : n7.isConnected;
          return o5 && 2 == (18 & e4.i) && Bn(e4, false), o5;
        }
      };
      Pn = () => {
        var t10;
        z((() => en(L, "appload", { detail: { namespace: "ionic" } }))), (null == (t10 = R.H) ? void 0 : t10.size) && R.H.clear();
      };
      qn = (t10, n7, e4, o5) => {
        if (t10 && t10[n7]) try {
          return t10[n7](e4);
        } catch (t11) {
          x(t11, o5);
        }
      };
      zn = (n7) => {
        var e4;
        return n7.classList.add(null != (e4 = t) ? e4 : "hydrated");
      };
      Jn = (t10, n7, e4, o5) => {
        const s8 = S(t10);
        if (!s8) return;
        const l7 = t10, i6 = s8.l.get(n7), r12 = s8.i, c7 = l7;
        e4 = tn(e4, o5.t[n7][0]);
        const u6 = Number.isNaN(i6) && Number.isNaN(e4);
        if (e4 !== i6 && !u6) {
          if (s8.l.set(n7, e4), o5.W) {
            const t11 = o5.W[n7];
            t11 && t11.map(((t12) => {
              try {
                const [[o6, l8]] = Object.entries(t12);
                (128 & r12 || 1 & l8) && (c7 ? c7[o6](e4, i6, n7) : s8.V.push((() => {
                  s8.P[o6](e4, i6, n7);
                })));
              } catch (t13) {
                x(t13, l7);
              }
            }));
          }
          if (2 & r12) {
            if (c7.componentShouldUpdate && false === c7.componentShouldUpdate(e4, i6, n7) && !(16 & r12)) return;
            16 & r12 || Bn(s8, false);
          }
        }
      };
      Yn = (t10, n7) => {
        var e4, o5;
        const s8 = t10.prototype;
        {
          t10.watchers && !n7.W && (n7.W = Gt(t10.watchers)), t10.deserializers && !n7.q && (n7.q = t10.deserializers), t10.serializers && !n7.J && (n7.J = t10.serializers);
          const l7 = Object.entries(null != (e4 = n7.t) ? e4 : {});
          l7.map((([t11, [e5]]) => {
            if (31 & e5 || 32 & e5) {
              const { get: o6, set: l8 } = w(s8, t11) || {};
              o6 && (n7.t[t11][0] |= 2048), l8 && (n7.t[t11][0] |= 4096), Object.defineProperty(s8, t11, { get() {
                return o6 ? o6.apply(this) : (n8 = t11, S(this).l.get(n8));
                var n8;
              }, configurable: true, enumerable: true }), Object.defineProperty(s8, t11, { set(o7) {
                const s9 = S(this);
                if (s9) {
                  if (l8) return void 0 === (32 & e5 ? this[t11] : s9.$hostElement$[t11]) && s9.l.get(t11) && (o7 = s9.l.get(t11)), l8.apply(this, [tn(o7, e5)]), void Jn(this, t11, o7 = 32 & e5 ? this[t11] : s9.$hostElement$[t11], n7);
                  Jn(this, t11, o7, n7);
                }
              } });
            }
          }));
          {
            const e5 = /* @__PURE__ */ new Map();
            s8.attributeChangedCallback = function(t11, o6, i6) {
              R.jmp((() => {
                var r12;
                const c7 = e5.get(t11), u6 = S(this);
                if (this.hasOwnProperty(c7), s8.hasOwnProperty(c7) && "number" == typeof this[c7] && this[c7] == i6) return;
                if (null == c7) {
                  const e6 = null == u6 ? void 0 : u6.i;
                  if (u6 && e6 && !(8 & e6) && i6 !== o6) {
                    const s9 = this, l8 = null == (r12 = n7.W) ? void 0 : r12[t11];
                    null == l8 || l8.forEach(((n8) => {
                      const [[l9, r13]] = Object.entries(n8);
                      null != (null == s9 ? void 0 : s9[l9]) && (128 & e6 || 1 & r13) && s9[l9].call(s9, i6, o6, t11);
                    }));
                  }
                  return;
                }
                const f7 = l7.find((([t12]) => t12 === c7)), a7 = f7 ? f7[1][0] : 0, d7 = 4 & a7;
                if (512 & a7 && 8 & a7 && !At(this[c7]) && (null == (h6 = this[c7]) || false === h6 ? null : true === h6 ? "" : String(h6)) === i6) return;
                var h6;
                const v4 = d7 && null === i6 && void 0 === this[c7];
                d7 && (i6 = null !== i6 && "false" !== i6);
                const p6 = Object.getOwnPropertyDescriptor(s8, c7);
                v4 || i6 === this[c7] || null == i6 && null == this[c7] || p6.get && !p6.set || (this[c7] = i6);
              }));
            }, t10.observedAttributes = Array.from(/* @__PURE__ */ new Set([...Object.keys(null != (o5 = n7.W) ? o5 : {}), ...l7.filter((([t11, n8]) => 31 & n8[0])).map((([t11, o6]) => {
              var s9;
              const l8 = o6[1] || t11;
              return e5.set(l8, t11), 512 & o6[0] && (null == (s9 = n7._) || s9.push([t11, l8])), l8;
            }))]));
          }
        }
        return t10;
      };
      Gn = async (t10, n7, e4) => {
        let o5;
        try {
          if (!(32 & n7.i) && (n7.i |= 32, n7.i &= -1025, o5 = t10.constructor, customElements.whenDefined(t10.localName).then((() => n7.i |= 128)), o5 && o5.style)) {
            let s9;
            "string" == typeof o5.style ? s9 = o5.style : "string" != typeof o5.style && (n7.L = ((t11) => k.map(((n8) => n8(t11))).find(((t12) => !!t12)))(t10), n7.L && (s9 = o5.style[n7.L]));
            const l8 = Lt(e4, n7.L);
            if (!E.has(l8)) {
              const t11 = () => {
              };
              It(l8, s9, !!(1 & e4.i)), t11();
            }
          }
          const s8 = n7.U, l7 = () => Bn(n7, true);
          s8 && s8["s-rc"] ? s8["s-rc"].push(l7) : l7();
        } catch (e5) {
          x(e5, t10), n7.F && (n7.F(), n7.F = void 0), !n7.D || 1024 & n7.i || n7.D(t10);
        }
      };
      Zn = (t10) => {
        if (!L.document) return;
        const n7 = t10["s-cr"] = L.document.createComment("");
        n7["s-cn"] = true, Tn(t10, n7, t10.firstChild);
      };
      Kn = (t10, n7) => {
        const e4 = { i: n7[0], v: n7[1] };
        try {
          e4.t = n7[2], e4.Y = n7[3], e4.W = Gt(t10.W), e4.q = t10.q, e4.J = t10.J, e4._ = [], !(1 & e4.i) && 256 & e4.i ? (ct(o5 = t10.prototype), ut(o5), dt(o5), at(o5), bt(o5), ht(o5), vt(o5), pt(o5), $t(o5), gt(o5), yt(o5), ft(o5)) : ct(t10.prototype), ((t11) => {
            if (!L.document) return;
            const n8 = L.document.querySelectorAll(`[${M}]`);
            let e5 = 0;
            for (; e5 < n8.length; e5++) {
              const o6 = n8[e5].getAttribute(M);
              t11.some(((t12) => {
                const n9 = "sc-" + t12.v;
                return 1 & t12.i && (o6 === n9 || 32 & t12.i && o6.startsWith(n9 + "-"));
              })) && It(o6, n8[e5].innerHTML.replace(/\/\*!@([^\/]+)\*\/[^\{]+\{/g, "$1{"), true);
            }
          })([e4]);
          const s8 = t10.prototype.connectedCallback, l7 = t10.prototype.disconnectedCallback;
          return Object.assign(t10.prototype, { __hasHostListenerAttached: false, __registerHost() {
            ((t11, n8) => {
              const e5 = { i: 0, $hostElement$: t11, o: n8, l: /* @__PURE__ */ new Map(), G: /* @__PURE__ */ new Map() };
              e5.Z = new Promise(((t12) => e5.D = t12)), t11["s-p"] = [], t11["s-rc"] = [];
              const o6 = e5;
              t11.__stencil__getHostRef = () => o6, 512 & n8.i && O(t11, e5);
            })(this, e4);
          }, connectedCallback() {
            if (!this.__hasHostListenerAttached) {
              const t11 = S(this);
              if (!t11) return;
              Xn(this, t11, e4.Y), this.__hasHostListenerAttached = true;
            }
            ((t11) => {
              if (!(1 & R.i)) {
                const n8 = S(t11);
                if (!n8) return;
                const e5 = n8.o, o6 = () => {
                };
                if (1 & n8.i) Xn(t11, n8, e5.Y), (null == n8 ? void 0 : n8.P) || (1024 & n8.i ? setTimeout((() => Gn(t11, n8, e5)), 1e3) : (null == n8 ? void 0 : n8.Z) && n8.Z.then((() => {
                })));
                else {
                  let o7;
                  if (n8.i |= 1, o7 = t11.getAttribute(C), o7) {
                    if (1 & e5.i) {
                      const n9 = Tt(t11.shadowRoot, e5, t11.getAttribute("s-mode"));
                      t11.classList.remove(n9 + "-h", n9 + "-s");
                    } else if (2 & e5.i) {
                      const n9 = Lt(e5, t11.getAttribute("s-mode"));
                      t11["s-sc"] = n9;
                    }
                    ((t12, n9, e6, o8) => {
                      var s9, l8, i6, r12;
                      const c7 = t12.shadowRoot, u6 = [], f7 = [], a7 = [], d7 = c7 ? [] : null, h6 = Bt(n9, null);
                      let v4;
                      h6.k = t12;
                      {
                        const n10 = o8.o;
                        n10 && 10 & n10.i && t12["s-sc"] ? (v4 = t12["s-sc"], t12.classList.add(v4 + "-h")) : t12["s-sc"] && delete t12["s-sc"];
                      }
                      !L.document || R.H && R.H.size || Wt(L.document.body, R.H = /* @__PURE__ */ new Map()), t12[C] = e6, t12.removeAttribute(C), o8.A = Ht(h6, u6, f7, d7, t12, t12, e6, a7);
                      let p6 = 0;
                      const b7 = u6.length;
                      let $4;
                      for (; p6 < b7; p6++) {
                        $4 = u6[p6];
                        const e7 = $4.C + "." + $4.M, o9 = R.H.get(e7), l9 = $4.k;
                        if (c7) {
                          if ((null == (s9 = $4.N) ? void 0 : s9.toString().includes("-")) && "slot-fb" !== $4.N && !$4.k.shadowRoot) {
                            const t13 = S($4.k);
                            if (t13) {
                              const n10 = Lt(t13.o, $4.k.getAttribute("s-mode")), e8 = L.document.querySelector(`style[sty-id="${n10}"]`);
                              e8 && d7.unshift(e8.cloneNode(true));
                            }
                          }
                        } else l9["s-hn"] = n9.toUpperCase(), "slot" === $4.N && (l9["s-cr"] = t12["s-cr"]);
                        "slot" === $4.N && ($4.S = $4.k["s-sn"] || $4.k.name || null, $4.j ? ($4.i |= 2, $4.k.childNodes.length || $4.j.forEach(((t13) => {
                          $4.k.appendChild(t13.k);
                        }))) : $4.i |= 1), o9 && o9.isConnected && (o9.parentElement.shadowRoot && "" === o9["s-en"] && o9.parentNode.insertBefore(l9, o9.nextSibling), o9.parentNode.removeChild(o9), c7 || (l9["s-oo"] = parseInt($4.M))), o9 && !o9["s-id"] && R.H.delete(e7);
                      }
                      const g7 = [], m7 = a7.length;
                      let y7, w6, j4, O2, N2 = 0, x5 = 0;
                      for (; N2 < m7; N2++) if (y7 = a7[N2], y7 && y7.length) for (j4 = y7.length, w6 = 0; w6 < j4; w6++) {
                        if (O2 = y7[w6], g7[O2.hostId] || (g7[O2.hostId] = R.H.get(O2.hostId)), !g7[O2.hostId]) continue;
                        const t13 = g7[O2.hostId];
                        t13.shadowRoot && O2.node.parentElement !== t13 && t13.insertBefore(O2.node, null == (i6 = null == (l8 = y7[w6 - 1]) ? void 0 : l8.node) ? void 0 : i6.nextSibling), t13.shadowRoot && c7 || (O2.slot["s-cr"] || (O2.slot["s-cr"] = t13["s-cr"], O2.slot["s-cr"] = !O2.slot["s-cr"] && t13.shadowRoot ? t13 : (t13.__childNodes || t13.childNodes)[0]), ot(O2.node, O2.slot, false, O2.node["s-oo"] || x5), (null == (r12 = O2.node.parentElement) ? void 0 : r12.shadowRoot) && O2.node.getAttribute && O2.node.getAttribute("slot") && O2.node.removeAttribute("slot"), (E2 = O2.node) && void 0 === E2.__nextSibling && globalThis.Node && (wt(E2), Ot(E2), Nt(E2), E2.nodeType === Node.ELEMENT_NODE && (jt(E2), St(E2)))), x5 = (O2.node["s-oo"] || x5) + 1;
                      }
                      var E2;
                      if (v4 && f7.length && f7.forEach(((t13) => {
                        t13.k.parentElement.classList.add(v4 + "-s");
                      })), c7 && !c7.childNodes.length) {
                        let n10 = 0;
                        const e7 = d7.length;
                        if (e7) {
                          for (; n10 < e7; n10++) {
                            const t13 = d7[n10];
                            t13 && c7.appendChild(t13);
                          }
                          Array.from(t12.childNodes).forEach(((t13) => {
                            "string" != typeof t13["s-en"] && "string" != typeof t13["s-sn"] && (1 === t13.nodeType && t13.slot && t13.hidden ? t13.removeAttribute("hidden") : 8 !== t13.nodeType || t13.nodeValue || t13.parentNode.removeChild(t13));
                          }));
                        }
                      }
                      o8.$hostElement$ = t12;
                    })(t11, e5.v, o7, n8);
                  }
                  o7 || 12 & e5.i && Zn(t11);
                  {
                    let e6 = t11;
                    for (; e6 = e6.parentNode || e6.host; ) if (1 === e6.nodeType && e6.hasAttribute("s-id") && e6["s-p"] || e6["s-p"]) {
                      Rn(n8, n8.U = e6);
                      break;
                    }
                  }
                  e5.t && Object.entries(e5.t).map((([n9, [e6]]) => {
                    if (31 & e6 && Object.prototype.hasOwnProperty.call(t11, n9)) {
                      const e7 = t11[n9];
                      delete t11[n9], t11[n9] = e7;
                    }
                  })), Gn(t11, n8, e5);
                }
                o6();
              }
            })(this), s8 && s8.call(this);
          }, disconnectedCallback() {
            (async (t11) => {
              if (!(1 & R.i)) {
                const n8 = S(t11);
                (null == n8 ? void 0 : n8.K) && (n8.K.map(((t12) => t12())), n8.K = void 0);
              }
              Mt.has(t11) && Mt.delete(t11), t11.shadowRoot && Mt.has(t11.shadowRoot) && Mt.delete(t11.shadowRoot);
            })(this), l7 && l7.call(this);
          }, __attachShadow() {
            if (this.shadowRoot) {
              if ("open" !== this.shadowRoot.mode) throw new Error(`Unable to re-use existing shadow root for ${e4.v}! Mode is set to ${this.shadowRoot.mode} but Stencil only supports open shadow roots.`);
            } else K.call(this, e4);
          } }), Object.defineProperty(t10, "is", { value: e4.v, configurable: true }), Yn(t10, e4);
        } catch (n8) {
          return x(n8), t10;
        }
        var o5;
      };
      Xn = (t10, n7, e4) => {
        e4 && L.document && e4.map((([e5, o5, s8]) => {
          const l7 = ne(L.document, t10, e5), i6 = te(n7, s8), r12 = ee(e5);
          R.ael(l7, o5, i6, r12), (n7.K = n7.K || []).push((() => R.rel(l7, o5, i6, r12)));
        }));
      };
      te = (t10, n7) => (e4) => {
        try {
          t10.$hostElement$[n7](e4);
        } catch (n8) {
          x(n8, t10.$hostElement$);
        }
      };
      ne = (t10, n7, e4) => 4 & e4 ? t10 : 8 & e4 ? L : 16 & e4 ? t10.body : n7;
      ee = (t10) => B ? { passive: !!(1 & t10), capture: !!(2 & t10) } : !!(2 & t10);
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
      r = (r12) => {
        for (let t10 = r12; t10; t10 = t10.parentElement) {
          const r13 = t10.getAttribute("dir")?.toLowerCase();
          if ("rtl" === r13) return true;
          if ("ltr" === r13) return false;
        }
        return "rtl" === r12.ownerDocument?.dir?.toLowerCase();
      };
    }
  });

  // node_modules/@ionic/core/components/p-CAfEgd3V.js
  var n2, o, s, l, u2, f2, w2, x2;
  var init_p_CAfEgd3V = __esm({
    "node_modules/@ionic/core/components/p-CAfEgd3V.js"() {
      init_p_D5PHz5l0();
      n2 = (a7, i6) => {
        a7.componentOnReady ? a7.componentOnReady().then(((a8) => i6(a8))) : f2((() => i6(a7)));
      };
      o = (a7) => void 0 !== a7.componentOnReady;
      s = (a7, i6 = []) => {
        const e4 = {};
        return i6.forEach(((i7) => {
          a7.hasAttribute(i7) && (null !== a7.getAttribute(i7) && (e4[i7] = a7.getAttribute(i7)), a7.removeAttribute(i7));
        })), e4;
      };
      l = ["role", "aria-activedescendant", "aria-atomic", "aria-autocomplete", "aria-braillelabel", "aria-brailleroledescription", "aria-busy", "aria-checked", "aria-colcount", "aria-colindex", "aria-colindextext", "aria-colspan", "aria-controls", "aria-current", "aria-describedby", "aria-description", "aria-details", "aria-disabled", "aria-errormessage", "aria-expanded", "aria-flowto", "aria-haspopup", "aria-hidden", "aria-invalid", "aria-keyshortcuts", "aria-label", "aria-labelledby", "aria-level", "aria-live", "aria-multiline", "aria-multiselectable", "aria-orientation", "aria-owns", "aria-placeholder", "aria-posinset", "aria-pressed", "aria-readonly", "aria-relevant", "aria-required", "aria-roledescription", "aria-rowcount", "aria-rowindex", "aria-rowindextext", "aria-rowspan", "aria-selected", "aria-setsize", "aria-sort", "aria-valuemax", "aria-valuemin", "aria-valuenow", "aria-valuetext"];
      u2 = (a7) => s(a7, l);
      f2 = (a7) => "function" == typeof __zone_symbol__requestAnimationFrame ? __zone_symbol__requestAnimationFrame(a7) : "function" == typeof requestAnimationFrame ? requestAnimationFrame(a7) : setTimeout(a7);
      w2 = (a7, i6, e4) => Math.max(a7, Math.min(i6, e4));
      x2 = (a7, e4) => {
        if (!a7) {
          const a8 = "ASSERT: " + e4;
          throw h(a8), new Error(a8);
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
      i = (e4, o5, i6) => {
        const n7 = o5.startsWith("animation") ? (r12 = e4, void 0 === t4 && (t4 = void 0 === r12.style.animationName && void 0 !== r12.style.webkitAnimationName ? "-webkit-" : ""), t4) : "";
        var r12;
        e4.style.setProperty(n7 + o5, i6);
      };
      n3 = (e4 = [], o5) => {
        if (void 0 !== o5) {
          const t10 = Array.isArray(o5) ? o5 : [o5];
          return [...e4, ...t10];
        }
        return e4;
      };
      r2 = (t10) => {
        let r12, a7, s8, d7, f7, l7, c7, v4, m7, u6, p6, y7 = [], g7 = [], A4 = [], b7 = false, C4 = {}, E2 = [], h6 = [], S2 = {}, k5 = 0, R2 = false, j4 = false, w6 = true, D4 = false, T2 = true, F3 = false;
        const P5 = t10, W4 = [], I3 = [], K2 = [], M6 = [], Z = [], x5 = [], z3 = [], H2 = [], q3 = [], B3 = [], G = [], J2 = "function" == typeof AnimationEffect || void 0 !== d2 && "function" == typeof d2.AnimationEffect, L4 = "function" == typeof Element && "function" == typeof Element.prototype.animate && J2, N2 = () => G, O2 = (e4, o5) => {
          const t11 = o5.findIndex(((o6) => o6.c === e4));
          t11 > -1 && o5.splice(t11, 1);
        }, Q2 = (e4, o5) => ((o5?.oneTimeCallback ? I3 : W4).push({ c: e4, o: o5 }), p6), U3 = () => {
          L4 && (G.forEach(((e4) => {
            e4.cancel();
          })), G.length = 0);
        }, V3 = () => {
          x5.forEach(((e4) => {
            e4?.parentNode && e4.parentNode.removeChild(e4);
          })), x5.length = 0;
        }, X2 = () => void 0 !== f7 ? f7 : c7 ? c7.getFill() : "both", Y2 = () => void 0 !== v4 ? v4 : void 0 !== l7 ? l7 : c7 ? c7.getDirection() : "normal", $4 = () => R2 ? "linear" : void 0 !== s8 ? s8 : c7 ? c7.getEasing() : "linear", _2 = () => j4 ? 0 : void 0 !== m7 ? m7 : void 0 !== a7 ? a7 : c7 ? c7.getDuration() : 0, ee2 = () => void 0 !== d7 ? d7 : c7 ? c7.getIterations() : 1, oe = () => void 0 !== u6 ? u6 : void 0 !== r12 ? r12 : c7 ? c7.getDelay() : 0, te2 = () => {
          0 !== k5 && (k5--, 0 === k5 && ((() => {
            q3.forEach(((e5) => e5())), B3.forEach(((e5) => e5()));
            const e4 = w6 ? 1 : 0, o5 = E2, t11 = h6, n7 = S2;
            M6.forEach(((e5) => {
              const r13 = e5.classList;
              o5.forEach(((e6) => r13.add(e6))), t11.forEach(((e6) => r13.remove(e6)));
              for (const o6 in n7) n7.hasOwnProperty(o6) && i(e5, o6, n7[o6]);
            })), m7 = void 0, v4 = void 0, u6 = void 0, W4.forEach(((o6) => o6.c(e4, p6))), I3.forEach(((o6) => o6.c(e4, p6))), I3.length = 0, T2 = true, w6 && (D4 = true), w6 = true;
          })(), c7 && c7.animationFinish()));
        }, ie = () => {
          (() => {
            z3.forEach(((e5) => e5())), H2.forEach(((e5) => e5()));
            const e4 = g7, o5 = A4, t11 = C4;
            M6.forEach(((n7) => {
              const r13 = n7.classList;
              e4.forEach(((e5) => r13.add(e5))), o5.forEach(((e5) => r13.remove(e5)));
              for (const e5 in t11) t11.hasOwnProperty(e5) && i(n7, e5, t11[e5]);
            }));
          })(), y7.length > 0 && L4 && (M6.forEach(((e4) => {
            const o5 = e4.animate(y7, { id: P5, delay: oe(), duration: _2(), easing: $4(), iterations: ee2(), fill: X2(), direction: Y2() });
            o5.pause(), G.push(o5);
          })), G.length > 0 && (G[0].onfinish = () => {
            te2();
          })), b7 = true;
        }, ne2 = (e4) => {
          e4 = Math.min(Math.max(e4, 0), 0.9999), L4 && G.forEach(((o5) => {
            o5.currentTime = o5.effect.getComputedTiming().delay + _2() * e4, o5.pause();
          }));
        }, re2 = (e4) => {
          G.forEach(((e5) => {
            e5.effect.updateTiming({ delay: oe(), duration: _2(), easing: $4(), iterations: ee2(), fill: X2(), direction: Y2() });
          })), void 0 !== e4 && ne2(e4);
        }, ae = (e4 = false, o5 = true, t11) => (e4 && Z.forEach(((i6) => {
          i6.update(e4, o5, t11);
        })), L4 && re2(t11), p6), se = () => {
          b7 && (L4 ? G.forEach(((e4) => {
            e4.pause();
          })) : M6.forEach(((e4) => {
            i(e4, "animation-play-state", "paused");
          })), F3 = true);
        }, de = (e4) => new Promise(((o5) => {
          e4?.sync && (j4 = true, Q2((() => j4 = false), { oneTimeCallback: true })), b7 || ie(), D4 && (L4 && (ne2(0), re2()), D4 = false), T2 && (k5 = Z.length + 1, T2 = false);
          const t11 = () => {
            O2(i6, I3), o5();
          }, i6 = () => {
            O2(t11, K2), o5();
          };
          Q2(i6, { oneTimeCallback: true }), K2.push({ c: t11, o: { oneTimeCallback: true } }), Z.forEach(((e5) => {
            e5.play();
          })), L4 ? (G.forEach(((e5) => {
            e5.play();
          })), 0 !== y7.length && 0 !== M6.length || te2()) : te2(), F3 = false;
        })), fe = (e4, o5) => {
          const t11 = y7[0];
          return void 0 === t11 || void 0 !== t11.offset && 0 !== t11.offset ? y7 = [{ offset: 0, [e4]: o5 }, ...y7] : t11[e4] = o5, p6;
        };
        return p6 = { parentAnimation: c7, elements: M6, childAnimations: Z, id: P5, animationFinish: te2, from: fe, to: (e4, o5) => {
          const t11 = y7[y7.length - 1];
          return void 0 === t11 || void 0 !== t11.offset && 1 !== t11.offset ? y7 = [...y7, { offset: 1, [e4]: o5 }] : t11[e4] = o5, p6;
        }, fromTo: (e4, o5, t11) => fe(e4, o5).to(e4, t11), parent: (e4) => (c7 = e4, p6), play: de, pause: () => (Z.forEach(((e4) => {
          e4.pause();
        })), se(), p6), stop: () => {
          Z.forEach(((e4) => {
            e4.stop();
          })), b7 && (U3(), b7 = false), R2 = false, j4 = false, T2 = true, v4 = void 0, m7 = void 0, u6 = void 0, k5 = 0, D4 = false, w6 = true, F3 = false, K2.forEach(((e4) => e4.c(0, p6))), K2.length = 0;
        }, destroy: (e4) => (Z.forEach(((o5) => {
          o5.destroy(e4);
        })), ((e5) => {
          U3(), e5 && V3();
        })(e4), M6.length = 0, Z.length = 0, y7.length = 0, W4.length = 0, I3.length = 0, b7 = false, T2 = true, p6), keyframes: (e4) => {
          const o5 = y7 !== e4;
          return y7 = e4, o5 && ((e5) => {
            L4 && N2().forEach(((o6) => {
              const t11 = o6.effect;
              if (t11.setKeyframes) t11.setKeyframes(e5);
              else {
                const i6 = new KeyframeEffect(t11.target, e5, t11.getTiming());
                o6.effect = i6;
              }
            }));
          })(y7), p6;
        }, addAnimation: (e4) => {
          if (null != e4) if (Array.isArray(e4)) for (const o5 of e4) o5.parent(p6), Z.push(o5);
          else e4.parent(p6), Z.push(e4);
          return p6;
        }, addElement: (o5) => {
          if (null != o5) if (1 === o5.nodeType) M6.push(o5);
          else if (o5.length >= 0) for (let e4 = 0; e4 < o5.length; e4++) M6.push(o5[e4]);
          else h("createAnimation - Invalid addElement value.");
          return p6;
        }, update: ae, fill: (e4) => (f7 = e4, ae(true), p6), direction: (e4) => (l7 = e4, ae(true), p6), iterations: (e4) => (d7 = e4, ae(true), p6), duration: (e4) => (L4 || 0 !== e4 || (e4 = 1), a7 = e4, ae(true), p6), easing: (e4) => (s8 = e4, ae(true), p6), delay: (e4) => (r12 = e4, ae(true), p6), getWebAnimations: N2, getKeyframes: () => y7, getFill: X2, getDirection: Y2, getDelay: oe, getIterations: ee2, getEasing: $4, getDuration: _2, afterAddRead: (e4) => (q3.push(e4), p6), afterAddWrite: (e4) => (B3.push(e4), p6), afterClearStyles: (e4 = []) => {
          for (const o5 of e4) S2[o5] = "";
          return p6;
        }, afterStyles: (e4 = {}) => (S2 = e4, p6), afterRemoveClass: (e4) => (h6 = n3(h6, e4), p6), afterAddClass: (e4) => (E2 = n3(E2, e4), p6), beforeAddRead: (e4) => (z3.push(e4), p6), beforeAddWrite: (e4) => (H2.push(e4), p6), beforeClearStyles: (e4 = []) => {
          for (const o5 of e4) C4[o5] = "";
          return p6;
        }, beforeStyles: (e4 = {}) => (C4 = e4, p6), beforeRemoveClass: (e4) => (A4 = n3(A4, e4), p6), beforeAddClass: (e4) => (g7 = n3(g7, e4), p6), onFinish: Q2, isRunning: () => 0 !== k5 && !F3, progressStart: (e4 = false, o5) => (Z.forEach(((t11) => {
          t11.progressStart(e4, o5);
        })), se(), R2 = e4, b7 || ie(), ae(false, true, o5), p6), progressStep: (e4) => (Z.forEach(((o5) => {
          o5.progressStep(e4);
        })), ne2(e4), p6), progressEnd: (e4, o5, t11) => (R2 = false, Z.forEach(((i6) => {
          i6.progressEnd(e4, o5, t11);
        })), void 0 !== t11 && (m7 = t11), D4 = false, w6 = true, 0 === e4 ? (v4 = "reverse" === Y2() ? "normal" : "reverse", "reverse" === v4 && (w6 = false), L4 ? (ae(), ne2(1 - o5)) : (u6 = (1 - o5) * _2() * -1, ae(false, false))) : 1 === e4 && (L4 ? (ae(), ne2(o5)) : (u6 = o5 * _2() * -1, ae(false, false))), void 0 === e4 || c7 || de(), p6) };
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
      a3 = (t10) => document.querySelector(`${t10}.ion-cloned-element`);
      s2 = (t10) => t10.shadowRoot || t10;
      e2 = (t10) => {
        const o5 = "ION-TABS" === t10.tagName ? t10 : t10.querySelector("ion-tabs"), n7 = "ion-content ion-header:not(.header-collapse-condense-inactive) ion-title.title-large";
        if (null != o5) {
          const t11 = o5.querySelector("ion-tab:not(.tab-hidden), .ion-page:not(.ion-page-hidden)");
          return null != t11 ? t11.querySelector(n7) : null;
        }
        return t10.querySelector(n7);
      };
      r3 = (t10, o5) => {
        const n7 = "ION-TABS" === t10.tagName ? t10 : t10.querySelector("ion-tabs");
        let a7 = [];
        if (null != n7) {
          const t11 = n7.querySelector("ion-tab:not(.tab-hidden), .ion-page:not(.ion-page-hidden)");
          null != t11 && (a7 = t11.querySelectorAll("ion-buttons"));
        } else a7 = t10.querySelectorAll("ion-buttons");
        for (const t11 of a7) {
          const n8 = t11.closest("ion-header"), a8 = n8 && !n8.classList.contains("header-collapse-condense-inactive"), s8 = t11.querySelector("ion-back-button"), e4 = t11.classList.contains("buttons-collapse");
          if (null !== s8 && ("start" === t11.slot || "" === t11.slot) && (e4 && a8 && o5 || !e4)) return s8;
        }
        return null;
      };
      i2 = (t10, n7, e4, r12, i6, l7, c7, p6, $4) => {
        const d7 = n7 ? `calc(100% - ${i6.right + 4}px)` : i6.left - 4 + "px", m7 = n7 ? "right" : "left", b7 = n7 ? "left" : "right", u6 = n7 ? "right" : "left";
        let y7 = 1, X2 = 1, x5 = `scale(${X2})`;
        const h6 = "scale(1)";
        if (l7 && c7) {
          const t11 = l7.textContent?.trim() === p6.textContent?.trim();
          y7 = $4.width / c7.width, X2 = ($4.height - f3) / c7.height, x5 = t11 ? `scale(${y7}, ${X2})` : `scale(${X2})`;
        }
        const g7 = s2(r12).querySelector("ion-icon").getBoundingClientRect(), k5 = n7 ? g7.width / 2 - (g7.right - i6.right) + "px" : i6.left - g7.width / 2 + "px", w6 = n7 ? `-${window.innerWidth - i6.right}px` : `${i6.left}px`, v4 = `${$4.top}px`, T2 = `${i6.top}px`, A4 = e4 ? [{ offset: 0, transform: `translate3d(${w6}, ${T2}, 0)` }, { offset: 1, transform: `translate3d(${k5}, ${v4}, 0)` }] : [{ offset: 0, transform: `translate3d(${k5}, ${v4}, 0)` }, { offset: 1, transform: `translate3d(${w6}, ${T2}, 0)` }], j4 = e4 ? [{ offset: 0, opacity: 1, transform: h6 }, { offset: 1, opacity: 0, transform: x5 }] : [{ offset: 0, opacity: 0, transform: x5 }, { offset: 1, opacity: 1, transform: h6 }], B3 = e4 ? [{ offset: 0, opacity: 1, transform: "scale(1)" }, { offset: 0.2, opacity: 0, transform: "scale(0.6)" }, { offset: 1, opacity: 0, transform: "scale(0.6)" }] : [{ offset: 0, opacity: 0, transform: "scale(0.6)" }, { offset: 0.6, opacity: 0, transform: "scale(0.6)" }, { offset: 1, opacity: 1, transform: "scale(1)" }], D4 = r2(), I3 = r2(), N2 = r2(), O2 = a3("ion-back-button"), S2 = s2(O2).querySelector(".button-text"), z3 = s2(O2).querySelector("ion-icon");
        O2.text = r12.text, O2.mode = r12.mode, O2.icon = r12.icon, O2.color = r12.color, O2.disabled = r12.disabled, O2.style.setProperty("display", "block"), O2.style.setProperty("position", "fixed"), I3.addElement(z3), D4.addElement(S2), N2.addElement(O2), N2.beforeStyles({ position: "absolute", top: "0px", [u6]: "0px" }).beforeAddWrite((() => {
          r12.style.setProperty("display", "none"), O2.style.setProperty(m7, d7);
        })).afterAddWrite((() => {
          r12.style.setProperty("display", ""), O2.style.setProperty("display", "none"), O2.style.removeProperty(m7);
        })).keyframes(A4), D4.beforeStyles({ "transform-origin": `${m7} top` }).keyframes(j4), I3.beforeStyles({ "transform-origin": `${b7} center` }).keyframes(B3), t10.addAnimation([D4, I3, N2]);
      };
      l2 = (t10, n7, s8, e4, r12, i6, l7, c7, p6) => {
        const $4 = n7 ? "right" : "left", d7 = n7 ? `calc(100% - ${r12.right}px)` : `${r12.left}px`, m7 = `${r12.top}px`;
        let b7 = n7 ? `-${window.innerWidth - l7.right - 8}px` : `${l7.x + 8}px`, u6 = 0.5;
        const y7 = "scale(1)";
        let X2 = `scale(${u6})`;
        if (c7 && p6) {
          b7 = n7 ? `-${window.innerWidth - p6.right - 8}px` : p6.x - 8 + "px";
          const t11 = c7.textContent?.trim() === e4.textContent?.trim();
          u6 = p6.height / (i6.height - f3), X2 = t11 ? `scale(${p6.width / i6.width}, ${u6})` : `scale(${u6})`;
        }
        const x5 = l7.top + l7.height / 2 - r12.height * u6 / 2 + "px", h6 = s8 ? [{ offset: 0, opacity: 0, transform: `translate3d(${b7}, ${x5}, 0) ${X2}` }, { offset: 0.1, opacity: 0 }, { offset: 1, opacity: 1, transform: `translate3d(0px, ${m7}, 0) ${y7}` }] : [{ offset: 0, opacity: 0.99, transform: `translate3d(0px, ${m7}, 0) ${y7}` }, { offset: 0.6, opacity: 0 }, { offset: 1, opacity: 0, transform: `translate3d(${b7}, ${x5}, 0) ${X2}` }], g7 = a3("ion-title"), k5 = r2();
        g7.innerText = e4.innerText, g7.size = e4.size, g7.color = e4.color, k5.addElement(g7), k5.beforeStyles({ "transform-origin": `${$4} top`, height: `${r12.height}px`, display: "", position: "relative", [$4]: d7 }).beforeAddWrite((() => {
          e4.style.setProperty("opacity", "0");
        })).afterAddWrite((() => {
          e4.style.setProperty("opacity", ""), g7.style.setProperty("display", "none");
        })).keyframes(h6), t10.addAnimation(k5);
      };
      c = (a7, c7) => {
        try {
          const f7 = "cubic-bezier(0.32,0.72,0,1)", p6 = "opacity", $4 = "transform", d7 = "0%", m7 = 0.8, b7 = r(a7), u6 = b7 ? "-99.5%" : "99.5%", y7 = b7 ? "33%" : "-33%", X2 = c7.enteringEl, x5 = c7.leavingEl, h6 = "back" === c7.direction, g7 = X2.querySelector(":scope > ion-content"), k5 = X2.querySelectorAll(":scope > ion-header > *:not(ion-toolbar), :scope > ion-footer > *"), w6 = X2.querySelectorAll(":scope > ion-header > ion-toolbar"), v4 = r2(), T2 = r2();
          if (v4.addElement(X2).duration((c7.duration ?? 0) || 540).easing(c7.easing || f7).fill("both").beforeRemoveClass("ion-page-invisible"), x5 && null != a7) {
            const t10 = r2();
            t10.addElement(a7), v4.addAnimation(t10);
          }
          if (g7 || 0 !== w6.length || 0 !== k5.length ? (T2.addElement(g7), T2.addElement(k5)) : T2.addElement(X2.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs")), v4.addAnimation(T2), h6 ? T2.beforeClearStyles([p6]).fromTo("transform", `translateX(${y7})`, `translateX(${d7})`).fromTo(p6, m7, 1) : T2.beforeClearStyles([p6]).fromTo("transform", `translateX(${u6})`, `translateX(${d7})`), g7) {
            const t10 = s2(g7).querySelector(".transition-effect");
            if (t10) {
              const n7 = t10.querySelector(".transition-cover"), a8 = t10.querySelector(".transition-shadow"), s8 = r2(), e4 = r2(), r12 = r2();
              s8.addElement(t10).beforeStyles({ opacity: "1", display: "block" }).afterStyles({ opacity: "", display: "" }), e4.addElement(n7).beforeClearStyles([p6]).fromTo(p6, 0, 0.1), r12.addElement(a8).beforeClearStyles([p6]).fromTo(p6, 0.03, 0.7), s8.addAnimation([e4, r12]), T2.addAnimation([s8]);
            }
          }
          const A4 = X2.querySelector("ion-header.header-collapse-condense"), { forward: j4, backward: B3 } = ((t10, o5, n7, a8, c8) => {
            const f8 = r3(a8, n7), p7 = e2(c8), $5 = e2(a8), d8 = r3(c8, n7), m8 = null !== f8 && null !== p7 && !n7, b8 = null !== $5 && null !== d8 && n7;
            if (m8) {
              const a9 = p7.getBoundingClientRect(), e4 = f8.getBoundingClientRect(), r12 = s2(f8).querySelector(".button-text"), c9 = r12?.getBoundingClientRect(), $6 = s2(p7).querySelector(".toolbar-title").getBoundingClientRect();
              l2(t10, o5, n7, p7, a9, $6, e4, r12, c9), i2(t10, o5, n7, f8, e4, r12, c9, p7, $6);
            } else if (b8) {
              const a9 = $5.getBoundingClientRect(), e4 = d8.getBoundingClientRect(), r12 = s2(d8).querySelector(".button-text"), c9 = r12?.getBoundingClientRect(), f9 = s2($5).querySelector(".toolbar-title").getBoundingClientRect();
              l2(t10, o5, n7, $5, a9, f9, e4, r12, c9), i2(t10, o5, n7, d8, e4, r12, c9, $5, f9);
            }
            return { forward: m8, backward: b8 };
          })(v4, b7, h6, X2, x5);
          if (w6.forEach(((t10) => {
            const n7 = r2();
            n7.addElement(t10), v4.addAnimation(n7);
            const a8 = r2();
            a8.addElement(t10.querySelector("ion-title"));
            const e4 = r2(), r12 = Array.from(t10.querySelectorAll("ion-buttons,[menuToggle]")), i6 = t10.closest("ion-header"), l7 = i6?.classList.contains("header-collapse-condense-inactive");
            let c8;
            c8 = r12.filter(h6 ? (t11) => {
              const o5 = t11.classList.contains("buttons-collapse");
              return o5 && !l7 || !o5;
            } : (t11) => !t11.classList.contains("buttons-collapse")), e4.addElement(c8);
            const f8 = r2();
            f8.addElement(t10.querySelectorAll(":scope > *:not(ion-title):not(ion-buttons):not([menuToggle])"));
            const $5 = r2();
            $5.addElement(s2(t10).querySelector(".toolbar-background"));
            const m8 = r2(), X3 = t10.querySelector("ion-back-button");
            if (X3 && m8.addElement(X3), n7.addAnimation([a8, e4, f8, $5, m8]), e4.fromTo(p6, 0.01, 1), f8.fromTo(p6, 0.01, 1), h6) l7 || a8.fromTo("transform", `translateX(${y7})`, `translateX(${d7})`).fromTo(p6, 0.01, 1), f8.fromTo("transform", `translateX(${y7})`, `translateX(${d7})`), m8.fromTo(p6, 0.01, 1);
            else {
              A4 || a8.fromTo("transform", `translateX(${u6})`, `translateX(${d7})`).fromTo(p6, 0.01, 1), f8.fromTo("transform", `translateX(${u6})`, `translateX(${d7})`), $5.beforeClearStyles([p6, "transform"]);
              const t11 = i6?.translucent;
              if (t11 ? $5.fromTo("transform", b7 ? "translateX(-100%)" : "translateX(100%)", "translateX(0px)") : $5.fromTo(p6, 0.01, "var(--opacity)"), j4 || m8.fromTo(p6, 0.01, 1), X3 && !j4) {
                const t12 = r2();
                t12.addElement(s2(X3).querySelector(".button-text")).fromTo("transform", b7 ? "translateX(-100px)" : "translateX(100px)", "translateX(0px)"), n7.addAnimation(t12);
              }
            }
          })), x5) {
            const t10 = r2(), a8 = x5.querySelector(":scope > ion-content"), e4 = x5.querySelectorAll(":scope > ion-header > ion-toolbar"), r12 = x5.querySelectorAll(":scope > ion-header > *:not(ion-toolbar), :scope > ion-footer > *");
            if (a8 || 0 !== e4.length || 0 !== r12.length ? (t10.addElement(a8), t10.addElement(r12)) : t10.addElement(x5.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs")), v4.addAnimation(t10), h6) {
              t10.beforeClearStyles([p6]).fromTo("transform", `translateX(${d7})`, b7 ? "translateX(-100%)" : "translateX(100%)");
              const o5 = $2(x5);
              v4.afterAddWrite((() => {
                "normal" === v4.getDirection() && o5.style.setProperty("display", "none");
              }));
            } else t10.fromTo("transform", `translateX(${d7})`, `translateX(${y7})`).fromTo(p6, 1, m7);
            if (a8) {
              const n7 = s2(a8).querySelector(".transition-effect");
              if (n7) {
                const a9 = n7.querySelector(".transition-cover"), s8 = n7.querySelector(".transition-shadow"), e5 = r2(), r13 = r2(), i6 = r2();
                e5.addElement(n7).beforeStyles({ opacity: "1", display: "block" }).afterStyles({ opacity: "", display: "" }), r13.addElement(a9).beforeClearStyles([p6]).fromTo(p6, 0.1, 0), i6.addElement(s8).beforeClearStyles([p6]).fromTo(p6, 0.7, 0.03), e5.addAnimation([r13, i6]), t10.addAnimation([e5]);
              }
            }
            e4.forEach(((t11) => {
              const n7 = r2();
              n7.addElement(t11);
              const a9 = r2();
              a9.addElement(t11.querySelector("ion-title"));
              const e5 = r2(), r13 = t11.querySelectorAll("ion-buttons,[menuToggle]"), i6 = t11.closest("ion-header"), l7 = i6?.classList.contains("header-collapse-condense-inactive"), c8 = Array.from(r13).filter(((t12) => {
                const o5 = t12.classList.contains("buttons-collapse");
                return o5 && !l7 || !o5;
              }));
              e5.addElement(c8);
              const f8 = r2(), m8 = t11.querySelectorAll(":scope > *:not(ion-title):not(ion-buttons):not([menuToggle])");
              m8.length > 0 && f8.addElement(m8);
              const u7 = r2();
              u7.addElement(s2(t11).querySelector(".toolbar-background"));
              const X3 = r2(), x6 = t11.querySelector("ion-back-button");
              if (x6 && X3.addElement(x6), n7.addAnimation([a9, e5, f8, X3, u7]), v4.addAnimation(n7), X3.fromTo(p6, 0.99, 0), e5.fromTo(p6, 0.99, 0), f8.fromTo(p6, 0.99, 0), h6) {
                l7 || a9.fromTo("transform", `translateX(${d7})`, b7 ? "translateX(-100%)" : "translateX(100%)").fromTo(p6, 0.99, 0), f8.fromTo("transform", `translateX(${d7})`, b7 ? "translateX(-100%)" : "translateX(100%)"), u7.beforeClearStyles([p6, "transform"]);
                const t12 = i6?.translucent;
                if (t12 ? u7.fromTo("transform", "translateX(0px)", b7 ? "translateX(-100%)" : "translateX(100%)") : u7.fromTo(p6, "var(--opacity)", 0), x6 && !B3) {
                  const t13 = r2();
                  t13.addElement(s2(x6).querySelector(".button-text")).fromTo("transform", `translateX(${d7})`, `translateX(${(b7 ? -124 : 124) + "px"})`), n7.addAnimation(t13);
                }
              } else l7 || a9.fromTo("transform", `translateX(${d7})`, `translateX(${y7})`).fromTo(p6, 0.99, 0).afterClearStyles([$4, p6]), f8.fromTo("transform", `translateX(${d7})`, `translateX(${y7})`).afterClearStyles([$4, p6]), X3.afterClearStyles([p6]), a9.afterClearStyles([p6]), e5.afterClearStyles([p6]);
            }));
          }
          return v4;
        } catch (t10) {
          throw t10;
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
      r4 = (r12, a7) => {
        const i6 = "40px", n7 = "back" === a7.direction, s8 = a7.leavingEl, e4 = $2(a7.enteringEl), c7 = e4.querySelector("ion-toolbar"), p6 = r2();
        if (p6.addElement(e4).fill("both").beforeRemoveClass("ion-page-invisible"), n7 ? p6.duration((a7.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)") : p6.duration((a7.duration ?? 0) || 280).easing("cubic-bezier(0.36,0.66,0.04,1)").fromTo("transform", `translateY(${i6})`, "translateY(0px)").fromTo("opacity", 0.01, 1), c7) {
          const o5 = r2();
          o5.addElement(c7), p6.addAnimation(o5);
        }
        if (s8 && n7) {
          p6.duration((a7.duration ?? 0) || 200).easing("cubic-bezier(0.47,0,0.745,0.715)");
          const r13 = r2();
          r13.addElement($2(s8)).onFinish(((t10) => {
            1 === t10 && r13.elements.length > 0 && r13.elements[0].style.setProperty("display", "none");
          })).fromTo("transform", "translateY(0px)", `translateY(${i6})`).fromTo("opacity", 1, 0), p6.addAnimation(r13);
        }
        return p6;
      };
    }
  });

  // node_modules/@ionic/core/components/p-B00A59pk.js
  var t5, r5, s3, c2, l3, u3, d3, f4, p2, w3, v2, m2, g2, b2, y2, h3, P2, k2, C2, V2, D2, M3, j2, A2, L2, U2, W2, z2, $2, q2;
  var init_p_B00A59pk = __esm({
    "node_modules/@ionic/core/components/p-B00A59pk.js"() {
      init_p_D5PHz5l0();
      init_p_CAfEgd3V();
      t5 = "ionViewWillEnter";
      r5 = "ionViewDidEnter";
      s3 = "ionViewWillLeave";
      c2 = "ionViewDidLeave";
      l3 = "ionViewWillUnload";
      u3 = (n7) => {
        n7.tabIndex = -1, n7.focus();
      };
      d3 = (n7) => null !== n7.offsetParent;
      f4 = "ion-last-focus";
      p2 = (e4) => {
        if (e.get("focusManagerPriority", false)) {
          const n7 = document.activeElement;
          null !== n7 && e4?.contains(n7) && n7.setAttribute(f4, "true");
        }
      };
      w3 = (i6) => {
        const a7 = e.get("focusManagerPriority", false);
        if (Array.isArray(a7) && !i6.contains(document.activeElement)) {
          const n7 = i6.querySelector(`[${f4}]`);
          if (n7 && d3(n7)) return void u3(n7);
          for (const n8 of a7) switch (n8) {
            case "content":
              const a8 = i6.querySelector('main, [role="main"]');
              if (a8 && d3(a8)) return void u3(a8);
              break;
            case "heading":
              const o5 = i6.querySelector('h1, [role="heading"][aria-level="1"]');
              if (o5 && d3(o5)) return void u3(o5);
              break;
            case "banner":
              const t10 = i6.querySelector('header, [role="banner"]');
              if (t10 && d3(t10)) return void u3(t10);
              break;
            default:
              d(`Unrecognized focus manager priority value ${n8}`);
          }
          u3(i6);
        }
      };
      v2 = (n7) => new Promise(((e4, a7) => {
        Y((() => {
          const i6 = q2(n7);
          m2(n7, i6), g2(n7).then(((i7) => {
            i7.animation && i7.animation.destroy(), b2(n7), e4(i7);
          }), ((e5) => {
            b2(n7), a7(e5);
          })).finally((() => {
            z2(i6, false);
          }));
        }));
      }));
      m2 = (n7, e4) => {
        const i6 = n7.enteringEl, a7 = n7.leavingEl;
        p2(a7), W2(i6, a7, n7.direction), z2(e4, true), n7.showGoBack ? i6.classList.add("can-go-back") : i6.classList.remove("can-go-back"), L2(i6, false), i6.style.setProperty("pointer-events", "none"), a7 && (L2(a7, false), a7.style.setProperty("pointer-events", "none"));
      };
      g2 = async (n7) => {
        const e4 = await y2(n7);
        return e4 && p.isBrowser ? h3(e4, n7) : P2(n7);
      };
      b2 = (n7) => {
        const e4 = n7.enteringEl, i6 = n7.leavingEl;
        e4.classList.remove("ion-page-invisible"), e4.style.removeProperty("pointer-events"), void 0 !== i6 && (i6.classList.remove("ion-page-invisible"), i6.style.removeProperty("pointer-events")), w3(e4);
      };
      y2 = async (n7) => {
        if (n7.leavingEl && n7.animated && 0 !== n7.duration) return n7.animationBuilder ? n7.animationBuilder : "ios" === n7.mode ? (await Promise.resolve().then(() => (init_p_Cu01MUCq(), p_Cu01MUCq_exports))).iosTransitionAnimation : (await Promise.resolve().then(() => (init_p_DrgfyMDJ(), p_DrgfyMDJ_exports))).mdTransitionAnimation;
      };
      h3 = async (n7, e4) => {
        await k2(e4, true);
        const i6 = n7(e4.baseEl, e4);
        D2(e4.enteringEl, e4.leavingEl);
        const a7 = await V2(i6, e4);
        return e4.progressCallback && e4.progressCallback(void 0), a7 && M3(e4.enteringEl, e4.leavingEl), { hasCompleted: a7, animation: i6 };
      };
      P2 = async (e4) => {
        const i6 = e4.enteringEl, a7 = e4.leavingEl, o5 = e.get("focusManagerPriority", false);
        return await k2(e4, o5), D2(i6, a7), M3(i6, a7), { hasCompleted: true };
      };
      k2 = async (n7, e4) => {
        (void 0 !== n7.deepWait ? n7.deepWait : e4) && await Promise.all([A2(n7.enteringEl), A2(n7.leavingEl)]), await C2(n7.viewIsReady, n7.enteringEl);
      };
      C2 = async (n7, e4) => {
        n7 && await n7(e4);
      };
      V2 = (n7, e4) => {
        const i6 = e4.progressCallback, a7 = new Promise(((e5) => {
          n7.onFinish(((n8) => e5(1 === n8)));
        }));
        return i6 ? (n7.progressStart(true), i6(n7)) : n7.play(), a7;
      };
      D2 = (n7, e4) => {
        j2(e4, s3), j2(n7, t5);
      };
      M3 = (n7, e4) => {
        j2(n7, r5), j2(e4, c2);
      };
      j2 = (n7, e4) => {
        if (n7) {
          const i6 = new CustomEvent(e4, { bubbles: false, cancelable: false });
          n7.dispatchEvent(i6);
        }
      };
      A2 = async (n7) => {
        const e4 = n7;
        if (e4) {
          if (null != e4.componentOnReady) {
            if (null != await e4.componentOnReady()) return;
          } else if (null != e4.__registerHost) {
            const n8 = new Promise(((n9) => f2(n9)));
            return void await n8;
          }
          await Promise.all(Array.from(e4.children).map(A2));
        }
      };
      L2 = (n7, e4) => {
        e4 ? (n7.setAttribute("aria-hidden", "true"), n7.classList.add("ion-page-hidden")) : (n7.hidden = false, n7.removeAttribute("aria-hidden"), n7.classList.remove("ion-page-hidden"));
      };
      U2 = (n7) => (n7.style.setProperty("pointer-events", "none"), () => {
        setTimeout((() => n7.style.removeProperty("pointer-events")));
      });
      W2 = (n7, e4, i6) => {
        void 0 !== n7 && (n7.style.zIndex = "back" === i6 ? "99" : "101"), void 0 !== e4 && (e4.style.zIndex = "100");
      };
      z2 = (n7, e4) => {
        if (!n7) return;
        const i6 = "header-transitioning";
        e4 ? n7.classList.add(i6) : n7.classList.remove(i6);
      };
      $2 = (n7) => {
        if (n7.classList.contains("ion-page")) return n7;
        return n7.querySelector(":scope > .ion-page, :scope > ion-nav, :scope > ion-tabs") || n7;
      };
      q2 = (n7) => {
        if ("ios" !== n7.mode) return null;
        const e4 = "back" === n7.direction ? n7.leavingEl : n7.enteringEl;
        return e4 ? e4.querySelector("ion-header") : null;
      };
    }
  });

  // node_modules/@ionic/core/components/p-B_gJaBk0.js
  var t7, s5, i3, h5;
  var init_p_B_gJaBk0 = __esm({
    "node_modules/@ionic/core/components/p-B_gJaBk0.js"() {
      t7 = class {
        constructor(t10, s8, i6, h6, e4) {
          this.id = s8, this.name = i6, this.disableScroll = e4, this.priority = 1e6 * h6 + s8, this.ctrl = t10;
        }
        canStart() {
          return !!this.ctrl && this.ctrl.canStart(this.name);
        }
        start() {
          return !!this.ctrl && this.ctrl.start(this.name, this.id, this.priority);
        }
        capture() {
          if (!this.ctrl) return false;
          const t10 = this.ctrl.capture(this.name, this.id, this.priority);
          return t10 && this.disableScroll && this.ctrl.disableScroll(this.id), t10;
        }
        release() {
          this.ctrl && (this.ctrl.release(this.id), this.disableScroll && this.ctrl.enableScroll(this.id));
        }
        destroy() {
          this.release(), this.ctrl = void 0;
        }
      };
      s5 = class {
        constructor(t10, s8, i6, h6) {
          this.id = s8, this.disable = i6, this.disableScroll = h6, this.ctrl = t10;
        }
        block() {
          if (this.ctrl) {
            if (this.disable) for (const t10 of this.disable) this.ctrl.disableGesture(t10, this.id);
            this.disableScroll && this.ctrl.disableScroll(this.id);
          }
        }
        unblock() {
          if (this.ctrl) {
            if (this.disable) for (const t10 of this.disable) this.ctrl.enableGesture(t10, this.id);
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
        createBlocker(t10 = {}) {
          return new s5(this, this.newID(), t10.disable, !!t10.disableScroll);
        }
        start(t10, s8, i6) {
          return this.canStart(t10) ? (this.requestedStart.set(s8, i6), true) : (this.requestedStart.delete(s8), false);
        }
        capture(t10, s8, i6) {
          if (!this.start(t10, s8, i6)) return false;
          const h6 = this.requestedStart;
          let e4 = -1e4;
          if (h6.forEach(((t11) => {
            e4 = Math.max(e4, t11);
          })), e4 === i6) {
            this.capturedId = s8, h6.clear();
            const i7 = new CustomEvent("ionGestureCaptured", { detail: { gestureName: t10 } });
            return document.dispatchEvent(i7), true;
          }
          return h6.delete(s8), false;
        }
        release(t10) {
          this.requestedStart.delete(t10), this.capturedId === t10 && (this.capturedId = void 0);
        }
        disableGesture(t10, s8) {
          let i6 = this.disabledGestures.get(t10);
          void 0 === i6 && (i6 = /* @__PURE__ */ new Set(), this.disabledGestures.set(t10, i6)), i6.add(s8);
        }
        enableGesture(t10, s8) {
          const i6 = this.disabledGestures.get(t10);
          void 0 !== i6 && i6.delete(s8);
        }
        disableScroll(t10) {
          this.disabledScroll.add(t10), 1 === this.disabledScroll.size && document.body.classList.add(i3);
        }
        enableScroll(t10) {
          this.disabledScroll.delete(t10), 0 === this.disabledScroll.size && document.body.classList.remove(i3);
        }
        canStart(t10) {
          return void 0 === this.capturedId && !this.isDisabled(t10);
        }
        isCaptured() {
          return void 0 !== this.capturedId;
        }
        isScrollDisabled() {
          return this.disabledScroll.size > 0;
        }
        isDisabled(t10) {
          const s8 = this.disabledGestures.get(t10);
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
      t8 = (e4, t10, o5, n7) => {
        const r12 = { capture: false, passive: !!n7.passive };
        let s8, i6;
        return e4.__zone_symbol__addEventListener ? (s8 = "__zone_symbol__addEventListener", i6 = "__zone_symbol__removeEventListener") : (s8 = "addEventListener", i6 = "removeEventListener"), e4[s8](t10, o5, r12), () => {
          e4[i6](t10, o5, r12);
        };
      };
      o3 = (e4) => e4 instanceof Document ? e4 : e4.ownerDocument;
      n4 = (n7) => {
        let c7 = false, a7 = false, d7 = true, u6 = false;
        const v4 = { direction: "x", passive: true, maxAngle: 40, threshold: 10, ...n7 }, l7 = v4.canStart, m7 = v4.onWillStart, p6 = v4.onStart, f7 = v4.onEnd, _2 = v4.notCaptured, h6 = v4.onMove, y7 = v4.threshold, b7 = v4.passive, D4 = v4.blurOnStart, x5 = { type: "pan", startX: 0, startY: 0, startTime: 0, currentX: 0, currentY: 0, velocityX: 0, velocityY: 0, deltaX: 0, deltaY: 0, currentTime: 0, event: void 0, data: void 0 }, E2 = ((e4, t10, o5) => {
          const n8 = o5 * (Math.PI / 180), r12 = "x" === e4, s8 = Math.cos(n8), i6 = t10 * t10;
          let c8 = 0, a8 = 0, d8 = false, u7 = 0;
          return { start(e5, t11) {
            c8 = e5, a8 = t11, u7 = 0, d8 = true;
          }, detect(e5, t11) {
            if (!d8) return false;
            const o6 = e5 - c8, n9 = t11 - a8, v5 = o6 * o6 + n9 * n9;
            if (v5 < i6) return false;
            const l8 = Math.sqrt(v5), m8 = (r12 ? o6 : n9) / l8;
            return u7 = m8 > s8 ? 1 : m8 < -s8 ? -1 : 0, d8 = false, true;
          }, isGesture: () => 0 !== u7, getDirection: () => u7 };
        })(v4.direction, v4.threshold, v4.maxAngle), L4 = h5.createGesture({ name: n7.gestureName, priority: n7.gesturePriority, disableScroll: n7.disableScroll }), X2 = () => {
          c7 && (u6 = false, h6 && h6(x5));
        }, Y2 = () => !!L4.capture() && (c7 = true, d7 = false, x5.startX = x5.currentX, x5.startY = x5.currentY, x5.startTime = x5.currentTime, m7 ? m7(x5).then(g7) : g7(), true), g7 = () => {
          D4 && (() => {
            if ("undefined" != typeof document) {
              const e4 = document.activeElement;
              e4?.blur && e4.blur();
            }
          })(), p6 && p6(x5), d7 = true;
        }, M6 = () => {
          c7 = false, a7 = false, u6 = false, d7 = true, L4.release();
        }, z3 = (e4) => {
          const t10 = c7, o5 = d7;
          M6(), o5 && (r6(x5, e4), t10 ? f7 && f7(x5) : _2 && _2(x5));
        }, A4 = /* @__PURE__ */ ((e4, n8, r12, s8, i6) => {
          let c8, a8, d8, u7, v5, l8, m8, p7 = 0;
          const f8 = (o5) => {
            p7 = Date.now() + 2e3, n8(o5) && (!a8 && r12 && (a8 = t8(e4, "touchmove", r12, i6)), d8 || (d8 = t8(o5.target, "touchend", h7, i6)), u7 || (u7 = t8(o5.target, "touchcancel", h7, i6)));
          }, _3 = (s9) => {
            p7 > Date.now() || n8(s9) && (!l8 && r12 && (l8 = t8(o3(e4), "mousemove", r12, i6)), m8 || (m8 = t8(o3(e4), "mouseup", y8, i6)));
          }, h7 = (e5) => {
            b8(), s8 && s8(e5);
          }, y8 = (e5) => {
            D5(), s8 && s8(e5);
          }, b8 = () => {
            a8 && a8(), d8 && d8(), u7 && u7(), a8 = d8 = u7 = void 0;
          }, D5 = () => {
            l8 && l8(), m8 && m8(), l8 = m8 = void 0;
          }, x6 = () => {
            b8(), D5();
          }, E3 = (o5 = true) => {
            o5 ? (c8 || (c8 = t8(e4, "touchstart", f8, i6)), v5 || (v5 = t8(e4, "mousedown", _3, i6))) : (c8 && c8(), v5 && v5(), c8 = v5 = void 0, x6());
          };
          return { enable: E3, stop: x6, destroy: () => {
            E3(false), s8 = r12 = n8 = void 0;
          } };
        })(v4.el, ((e4) => {
          const t10 = i4(e4);
          return !(a7 || !d7) && (s6(e4, x5), x5.startX = x5.currentX, x5.startY = x5.currentY, x5.startTime = x5.currentTime = t10, x5.velocityX = x5.velocityY = x5.deltaX = x5.deltaY = 0, x5.event = e4, (!l7 || false !== l7(x5)) && (L4.release(), !!L4.start() && (a7 = true, 0 === y7 ? Y2() : (E2.start(x5.startX, x5.startY), true))));
        }), ((e4) => {
          c7 ? !u6 && d7 && (u6 = true, r6(x5, e4), requestAnimationFrame(X2)) : (r6(x5, e4), E2.detect(x5.currentX, x5.currentY) && (E2.isGesture() && Y2() || B3()));
        }), z3, { passive: b7 }), B3 = () => {
          M6(), A4.stop(), _2 && _2(x5);
        };
        return { enable(e4 = true) {
          e4 || (c7 && z3(void 0), M6()), A4.enable(e4);
        }, destroy() {
          L4.destroy(), A4.destroy();
        } };
      };
      r6 = (e4, t10) => {
        if (!t10) return;
        const o5 = e4.currentX, n7 = e4.currentY, r12 = e4.currentTime;
        s6(t10, e4);
        const c7 = e4.currentX, a7 = e4.currentY, d7 = (e4.currentTime = i4(t10)) - r12;
        if (d7 > 0 && d7 < 100) {
          const t11 = (a7 - n7) / d7;
          e4.velocityX = (c7 - o5) / d7 * 0.7 + 0.3 * e4.velocityX, e4.velocityY = 0.7 * t11 + 0.3 * e4.velocityY;
        }
        e4.deltaX = c7 - e4.startX, e4.deltaY = a7 - e4.startY, e4.event = t10;
      };
      s6 = (e4, t10) => {
        let o5 = 0, n7 = 0;
        if (e4) {
          const t11 = e4.changedTouches;
          if (t11 && t11.length > 0) {
            const e5 = t11[0];
            o5 = e5.clientX, n7 = e5.clientY;
          } else void 0 !== e4.pageX && (o5 = e4.pageX, n7 = e4.pageY);
        }
        t10.currentX = o5, t10.currentY = n7;
      };
      i4 = (e4) => e4.timeStamp || Date.now();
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
      s7 = (s8, e4, n7, a7, c7) => {
        const p6 = s8.ownerDocument.defaultView;
        let i6 = r(s8);
        const m7 = (t10) => i6 ? -t10.deltaX : t10.deltaX;
        return n4({ el: s8, gestureName: "goback-swipe", gesturePriority: 101, threshold: 10, canStart: (t10) => (i6 = r(s8), ((t11) => {
          const { startX: o5 } = t11;
          return i6 ? o5 >= p6.innerWidth - 50 : o5 <= 50;
        })(t10) && e4()), onStart: n7, onMove: (t10) => {
          const o5 = m7(t10);
          a7(o5 / p6.innerWidth);
        }, onEnd: (o5) => {
          const r12 = m7(o5), s9 = p6.innerWidth, e5 = r12 / s9, n8 = ((t10) => i6 ? -t10.velocityX : t10.velocityX)(o5), a8 = n8 >= 0 && (n8 > 0.2 || r12 > s9 / 2), f7 = (a8 ? 1 - e5 : e5) * s9;
          let g7 = 0;
          if (f7 > 5) {
            const t10 = f7 / Math.abs(n8);
            g7 = Math.min(t10, 540);
          }
          c7(a8, e5 <= 0 ? 0.01 : w2(0, e5, 0.9999), g7);
        } });
      };
    }
  });

  // node_modules/@ionic/core/components/ion-nav.js
  init_p_D5PHz5l0();

  // node_modules/@ionic/core/components/p-hHmYLOfE.js
  var t3 = (t10, M6, r12, n7, e4) => h2(t10[1], M6[1], r12[1], n7[1], e4).map(((h6) => a2(t10[0], M6[0], r12[0], n7[0], h6)));
  var a2 = (t10, a7, h6, M6, r12) => r12 * (3 * a7 * Math.pow(r12 - 1, 2) + r12 * (-3 * h6 * r12 + 3 * h6 + M6 * r12)) - t10 * Math.pow(r12 - 1, 3);
  var h2 = (t10, a7, h6, r12, n7) => M2((r12 -= n7) - 3 * (h6 -= n7) + 3 * (a7 -= n7) - (t10 -= n7), 3 * h6 - 6 * a7 + 3 * t10, 3 * a7 - 3 * t10, t10).filter(((t11) => t11 >= 0 && t11 <= 1));
  var M2 = (t10, a7, h6, M6) => {
    if (0 === t10) return ((t11, a8, h7) => {
      const M7 = a8 * a8 - 4 * t11 * h7;
      return M7 < 0 ? [] : [(-a8 + Math.sqrt(M7)) / (2 * t11), (-a8 - Math.sqrt(M7)) / (2 * t11)];
    })(a7, h6, M6);
    const r12 = (3 * (h6 /= t10) - (a7 /= t10) * a7) / 3, n7 = (2 * a7 * a7 * a7 - 9 * a7 * h6 + 27 * (M6 /= t10)) / 27;
    if (0 === r12) return [Math.pow(-n7, 1 / 3)];
    if (0 === n7) return [Math.sqrt(-r12), -Math.sqrt(-r12)];
    const e4 = Math.pow(n7 / 2, 2) + Math.pow(r12 / 3, 3);
    if (0 === e4) return [Math.pow(n7 / 2, 0.5) - a7 / 3];
    if (e4 > 0) return [Math.pow(-n7 / 2 + Math.sqrt(e4), 1 / 3) - Math.pow(n7 / 2 + Math.sqrt(e4), 1 / 3) - a7 / 3];
    const u6 = Math.sqrt(Math.pow(-r12 / 3, 3)), o5 = Math.acos(-n7 / (2 * Math.sqrt(Math.pow(-r12 / 3, 3)))), s8 = 2 * Math.pow(u6, 1 / 3);
    return [s8 * Math.cos(o5 / 3) - a7 / 3, s8 * Math.cos((o5 + 2 * Math.PI) / 3) - a7 / 3, s8 * Math.cos((o5 + 4 * Math.PI) / 3) - a7 / 3];
  };

  // node_modules/@ionic/core/components/ion-nav.js
  init_p_CAfEgd3V();
  init_p_B00A59pk();

  // node_modules/@ionic/core/components/p-BIYVIrFx.js
  init_p_D5PHz5l0();
  var a4 = (o5) => c3(o5);
  var d4 = (o5, i6) => ("string" == typeof o5 && (i6 = o5, o5 = void 0), a4(o5).includes(i6));
  var c3 = (o5 = window) => {
    if (void 0 === o5) return [];
    o5.Ionic = o5.Ionic || {};
    let i6 = o5.Ionic.platforms;
    return null == i6 && (i6 = o5.Ionic.platforms = p3(o5), i6.forEach(((i7) => o5.document.documentElement.classList.add(`plt-${i7}`)))), i6;
  };
  var p3 = (i6) => {
    const t10 = e.get("platform");
    return Object.keys(g3).filter(((o5) => {
      const e4 = t10?.[o5];
      return "function" == typeof e4 ? e4(i6) : g3[o5](i6);
    }));
  };
  var l5 = (o5) => !!b3(o5, /iPad/i) || !(!b3(o5, /Macintosh/i) || !f5(o5));
  var m3 = (o5) => b3(o5, /android|sink/i);
  var f5 = (o5) => y3(o5, "(any-pointer:coarse)");
  var u4 = (o5) => h4(o5) || w4(o5);
  var h4 = (o5) => !!(o5.cordova || o5.phonegap || o5.PhoneGap);
  var w4 = (o5) => {
    const i6 = o5.Capacitor;
    return !!i6?.isNativePlatform?.();
  };
  var b3 = (o5, i6) => i6.test(o5.navigator.userAgent);
  var y3 = (o5, i6) => o5.matchMedia?.(i6).matches;
  var g3 = { ipad: l5, iphone: (o5) => b3(o5, /iPhone/i), ios: (o5) => b3(o5, /iPhone|iPod/i) || l5(o5), android: m3, phablet: (o5) => {
    const i6 = o5.innerWidth, t10 = o5.innerHeight, e4 = Math.min(i6, t10), n7 = Math.max(i6, t10);
    return e4 > 390 && e4 < 520 && n7 > 620 && n7 < 800;
  }, tablet: (o5) => {
    const i6 = o5.innerWidth, t10 = o5.innerHeight, e4 = Math.min(i6, t10), n7 = Math.max(i6, t10);
    return l5(o5) || ((o6) => m3(o6) && !b3(o6, /mobile/i))(o5) || e4 > 460 && e4 < 820 && n7 > 780 && n7 < 1400;
  }, cordova: h4, capacitor: w4, electron: (o5) => b3(o5, /electron/i), pwa: (o5) => !(!o5.matchMedia?.("(display-mode: standalone)").matches && !o5.navigator.standalone), mobile: f5, mobileweb: (o5) => f5(o5) && !u4(o5), desktop: (o5) => !f5(o5), hybrid: u4 };
  var M4;
  var P3 = (o5) => o5 && Yt(o5) || M4;

  // node_modules/@ionic/core/components/p-NL9pFJ99.js
  init_p_CAfEgd3V();
  var t6 = async (t10, o5, r12, n7, i6, s8) => {
    if (t10) return t10.attachViewToDom(o5, r12, i6, n7);
    if (!(s8 || "string" == typeof r12 || r12 instanceof HTMLElement)) throw new Error("framework delegate is missing");
    const a7 = "string" == typeof r12 ? o5.ownerDocument?.createElement(r12) : r12;
    return n7 && n7.forEach(((e4) => a7.classList.add(e4))), i6 && Object.assign(a7, i6), o5.appendChild(a7), await new Promise(((t11) => n2(a7, t11))), a7;
  };

  // node_modules/@ionic/core/components/ion-nav.js
  var g4 = class {
    constructor(t10, s8) {
      this.component = t10, this.params = s8, this.state = 1;
    }
    async init(t10) {
      if (this.state = 2, !this.element) {
        const s8 = this.component;
        this.element = await t6(this.delegate, t10, s8, ["ion-page", "ion-page-invisible"], this.params);
      }
    }
    _destroy() {
      x2(3 !== this.state, "view state must be ATTACHED");
      const t10 = this.element;
      t10 && (this.delegate ? this.delegate.removeViewFromDom(t10.parentElement, t10) : t10.remove()), this.nav = void 0, this.state = 3;
    }
  };
  var b4 = (t10, s8) => t10 ? t10 instanceof g4 ? t10 : new g4(t10, s8) : null;
  var y4 = Kn(class extends A {
    constructor(t10) {
      super(), false !== t10 && this.__registerHost(), this.__attachShadow(), this.ionNavWillLoad = nn(this, "ionNavWillLoad", 7), this.ionNavWillChange = nn(this, "ionNavWillChange", 3), this.ionNavDidChange = nn(this, "ionNavDidChange", 3), this.transInstr = [], this.gestureOrAnimationInProgress = false, this.isTransitioning = false, this.destroyed = false, this.views = [], this.didLoad = false, this.animated = true;
    }
    swipeGestureChanged() {
      this.gesture && this.gesture.enable(true === this.swipeGesture);
    }
    rootChanged() {
      void 0 !== this.root && false !== this.didLoad && this.setRoot(this.root, this.rootParams);
    }
    componentWillLoad() {
      if (void 0 === this.swipeGesture) {
        const t10 = P3(this);
        this.swipeGesture = e.getBoolean("swipeBackEnabled", "ios" === t10);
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
      for (const t10 of this.views) j2(t10.element, l3), t10._destroy();
      this.gesture && (this.gesture.destroy(), this.gesture = void 0), this.unblockSwipeClicks && (this.unblockSwipeClicks(), this.unblockSwipeClicks = void 0, this.gestureOrAnimationInProgress = false), this.transInstr.length = 0, this.views.length = 0, this.destroyed = true;
    }
    push(t10, s8, i6, e4) {
      return this.insert(-1, t10, s8, i6, e4);
    }
    insert(t10, s8, i6, e4, o5) {
      return this.insertPages(t10, [{ component: s8, componentProps: i6 }], e4, o5);
    }
    insertPages(t10, s8, i6, e4) {
      return this.queueTrns({ insertStart: t10, insertViews: s8, opts: i6 }, e4);
    }
    pop(t10, s8) {
      return this.removeIndex(-1, 1, t10, s8);
    }
    popTo(t10, s8, i6) {
      const e4 = { removeStart: -1, removeCount: -1, opts: s8 };
      return "object" == typeof t10 && t10.component ? (e4.removeView = t10, e4.removeStart = 1) : "number" == typeof t10 && (e4.removeStart = t10 + 1), this.queueTrns(e4, i6);
    }
    popToRoot(t10, s8) {
      return this.removeIndex(1, -1, t10, s8);
    }
    removeIndex(t10, s8 = 1, i6, e4) {
      return this.queueTrns({ removeStart: t10, removeCount: s8, opts: i6 }, e4);
    }
    setRoot(t10, s8, i6, e4) {
      return this.setPages([{ component: t10, componentProps: s8 }], i6, e4);
    }
    setPages(t10, s8, i6) {
      return s8 ??= {}, true !== s8.animated && (s8.animated = false), this.queueTrns({ insertStart: 0, insertViews: t10, removeStart: 0, removeCount: -1, opts: s8 }, i6);
    }
    async getActive() {
      return this.getActiveSync();
    }
    async getByIndex(t10) {
      return this.views[t10];
    }
    async canGoBack(t10) {
      return this.canGoBackSync(t10);
    }
    async getPrevious(t10) {
      return this.getPreviousSync(t10);
    }
    async getLength() {
      return Promise.resolve(this.views.length);
    }
    getActiveSync() {
      return this.views[this.views.length - 1];
    }
    canGoBackSync(t10 = this.getActiveSync()) {
      return !(!t10 || !this.getPreviousSync(t10));
    }
    getPreviousSync(t10 = this.getActiveSync()) {
      if (!t10) return;
      const s8 = this.views, i6 = s8.indexOf(t10);
      return i6 > 0 ? s8[i6 - 1] : void 0;
    }
    async queueTrns(t10, s8) {
      if (this.isTransitioning && t10.opts?.skipIfBusy) return false;
      const i6 = new Promise(((s9, i7) => {
        t10.resolve = s9, t10.reject = i7;
      }));
      return t10.done = s8, 0 === t10.insertViews?.length && (t10.insertViews = void 0), this.transInstr.push(t10), this.nextTrns(), i6;
    }
    success(t10, s8) {
      this.destroyed ? this.fireError("nav controller was destroyed", s8) : (s8.done && s8.done(t10.hasCompleted, t10.requiresTransition, t10.enteringView, t10.leavingView, t10.direction), s8.resolve(t10.hasCompleted));
    }
    failed(t10, s8) {
      this.destroyed ? this.fireError("nav controller was destroyed", s8) : (this.transInstr.length = 0, this.fireError(t10, s8));
    }
    fireError(t10, s8) {
      s8.done && s8.done(false, false, t10), s8.reject && !this.destroyed ? s8.reject(t10) : s8.resolve(false);
    }
    nextTrns() {
      if (this.isTransitioning) return false;
      const t10 = this.transInstr.shift();
      return !!t10 && (this.runTransition(t10), true);
    }
    async runTransition(t10) {
      try {
        this.ionNavWillChange.emit(), this.isTransitioning = true, this.prepareTI(t10);
        const s8 = this.getActiveSync(), i6 = this.getEnteringView(t10, s8);
        if (!s8 && !i6) throw Error("no views in the stack to be removed");
        i6 && 1 === i6.state && await i6.init(this.el), this.postViewInit(i6, s8, t10);
        const e4 = (t10.enteringRequiresTransition || t10.leavingRequiresTransition) && i6 !== s8;
        let o5;
        e4 && t10.opts && s8 && ("back" === t10.opts.direction && (t10.opts.animationBuilder = t10.opts.animationBuilder || i6?.animationBuilder), s8.animationBuilder = t10.opts.animationBuilder), o5 = e4 ? await this.transition(i6, s8, t10) : { hasCompleted: true, requiresTransition: false }, this.success(o5, t10), this.ionNavDidChange.emit();
      } catch (s8) {
        this.failed(s8, t10);
      }
      this.isTransitioning = false, this.nextTrns();
    }
    prepareTI(t10) {
      const s8 = this.views.length;
      if (t10.opts ??= {}, t10.opts.delegate ??= this.delegate, void 0 !== t10.removeView) {
        x2(void 0 !== t10.removeStart, "removeView needs removeStart"), x2(void 0 !== t10.removeCount, "removeView needs removeCount");
        const s9 = this.views.indexOf(t10.removeView);
        if (s9 < 0) throw Error("removeView was not found");
        t10.removeStart += s9;
      }
      void 0 !== t10.removeStart && (t10.removeStart < 0 && (t10.removeStart = s8 - 1), t10.removeCount < 0 && (t10.removeCount = s8 - t10.removeStart), t10.leavingRequiresTransition = t10.removeCount > 0 && t10.removeStart + t10.removeCount === s8), t10.insertViews && ((t10.insertStart < 0 || t10.insertStart > s8) && (t10.insertStart = s8), t10.enteringRequiresTransition = t10.insertStart === s8);
      const i6 = t10.insertViews;
      if (!i6) return;
      x2(i6.length > 0, "length can not be zero");
      const e4 = ((t11) => t11.map(((t12) => t12 instanceof g4 ? t12 : "component" in t12 ? b4(t12.component, null === t12.componentProps ? void 0 : t12.componentProps) : b4(t12, void 0))).filter(((t12) => null !== t12)))(i6);
      if (0 === e4.length) throw Error("invalid views to insert");
      for (const s9 of e4) {
        s9.delegate = t10.opts.delegate;
        const i7 = s9.nav;
        if (i7 && i7 !== this) throw Error("inserted view was already inserted");
        if (3 === s9.state) throw Error("inserted view was already destroyed");
      }
      t10.insertViews = e4;
    }
    getEnteringView(t10, s8) {
      const i6 = t10.insertViews;
      if (void 0 !== i6) return i6[i6.length - 1];
      const e4 = t10.removeStart;
      if (void 0 !== e4) {
        const i7 = this.views, o5 = e4 + t10.removeCount;
        for (let t11 = i7.length - 1; t11 >= 0; t11--) {
          const n7 = i7[t11];
          if ((t11 < e4 || t11 >= o5) && n7 !== s8) return n7;
        }
      }
    }
    postViewInit(t10, s8, i6) {
      x2(s8 || t10, "Both leavingView and enteringView are null"), x2(i6.resolve, "resolve must be valid"), x2(i6.reject, "reject must be valid");
      const e4 = i6.opts, { insertViews: n7, removeStart: r12, removeCount: h6 } = i6;
      let d7;
      if (void 0 !== r12 && void 0 !== h6) {
        x2(r12 >= 0, "removeStart can not be negative"), x2(h6 >= 0, "removeCount can not be negative"), d7 = [];
        for (let i7 = r12; i7 < r12 + h6; i7++) {
          const e5 = this.views[i7];
          void 0 !== e5 && e5 !== t10 && e5 !== s8 && d7.push(e5);
        }
        e4.direction ??= "back";
      }
      const u6 = this.views.length + (n7?.length ?? 0) - (h6 ?? 0);
      if (x2(u6 >= 0, "final balance can not be negative"), 0 === u6) throw d("[ion-nav] - You can't remove all the pages in the navigation stack. nav.pop() is probably called too many times.", this, this.el), Error("navigation stack needs at least one root page");
      if (n7) {
        let t11 = i6.insertStart;
        for (const s9 of n7) this.insertViewAt(s9, t11), t11++;
        i6.enteringRequiresTransition && (e4.direction ??= "forward");
      }
      if (d7 && d7.length > 0) {
        for (const t11 of d7) j2(t11.element, s3), j2(t11.element, c2), j2(t11.element, l3);
        for (const t11 of d7) this.destroyView(t11);
      }
    }
    async transition(t10, s8, i6) {
      const o5 = i6.opts, n7 = o5.progressAnimation ? (t11) => {
        void 0 === t11 || this.gestureOrAnimationInProgress ? this.sbAni = t11 : (this.gestureOrAnimationInProgress = true, t11.onFinish((() => {
          this.gestureOrAnimationInProgress = false;
        }), { oneTimeCallback: true }), t11.progressEnd(0, 0, 0));
      } : void 0, r12 = P3(this), h6 = t10.element, a7 = s8 && s8.element, c7 = { mode: r12, showGoBack: this.canGoBackSync(t10), baseEl: this.el, progressCallback: n7, animated: this.animated && e.getBoolean("animated", true), enteringEl: h6, leavingEl: a7, ...o5, animationBuilder: o5.animationBuilder || this.animation || e.get("navAnimation") }, { hasCompleted: u6 } = await v2(c7);
      return this.transitionFinish(u6, t10, s8, o5);
    }
    transitionFinish(t10, s8, i6, e4) {
      const o5 = t10 ? s8 : i6;
      return o5 && this.unmountInactiveViews(o5), { hasCompleted: t10, requiresTransition: true, enteringView: s8, leavingView: i6, direction: e4.direction };
    }
    insertViewAt(t10, s8) {
      const i6 = this.views, e4 = i6.indexOf(t10);
      e4 > -1 ? (x2(t10.nav === this, "view is not part of the nav"), i6.splice(e4, 1), i6.splice(s8, 0, t10)) : (x2(!t10.nav, "nav is used"), t10.nav = this, i6.splice(s8, 0, t10));
    }
    removeView(t10) {
      x2(2 === t10.state || 3 === t10.state, "view state should be loaded or destroyed");
      const s8 = this.views, i6 = s8.indexOf(t10);
      x2(i6 > -1, "view must be part of the stack"), i6 >= 0 && s8.splice(i6, 1);
    }
    destroyView(t10) {
      t10._destroy(), this.removeView(t10);
    }
    unmountInactiveViews(t10) {
      if (this.destroyed) return;
      const s8 = this.views, i6 = s8.indexOf(t10);
      for (let t11 = s8.length - 1; t11 >= 0; t11--) {
        const e4 = s8[t11], o5 = e4.element;
        o5 && (t11 > i6 ? (j2(o5, l3), this.destroyView(e4)) : t11 < i6 && L2(o5, true));
      }
    }
    canStart() {
      return !this.gestureOrAnimationInProgress && !!this.swipeGesture && !this.isTransitioning && 0 === this.transInstr.length && this.canGoBackSync();
    }
    onStart() {
      this.gestureOrAnimationInProgress = true, this.animated && e.getBoolean("animated", true) ? this.pop({ direction: "back", progressAnimation: true }) : this.unblockSwipeClicks = U2(this.el);
    }
    onMove(t10) {
      this.sbAni && this.sbAni.progressStep(t10);
    }
    onEnd(t10, s8, i6) {
      if (this.sbAni) {
        this.sbAni.onFinish((() => {
          this.gestureOrAnimationInProgress = false;
        }), { oneTimeCallback: true });
        let e4 = t10 ? -1e-3 : 1e-3;
        t10 ? e4 += t3([0, 0], [0.32, 0.72], [0, 1], [1, 1], s8)[0] : (this.sbAni.easing("cubic-bezier(1, 0, 0.68, 0.28)"), e4 += t3([0, 0], [1, 0], [0.68, 0.28], [1, 1], s8)[0]), this.sbAni.progressEnd(t10 ? 1 : 0, e4, i6);
      } else {
        this.gestureOrAnimationInProgress = false;
        const { unblockSwipeClicks: s9 } = this;
        s9 && (this.unblockSwipeClicks = void 0, t10 && this.pop({ direction: "back" }), s9());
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
    "undefined" != typeof customElements && ["ion-nav"].forEach(((t10) => {
      "ion-nav" === t10 && (customElements.get(re(t10)) || customElements.define(re(t10), y4));
    }));
  };

  // node_modules/@ionic/core/components/p-CnxWoPo1.js
  init_p_D5PHz5l0();

  // node_modules/@ionic/core/components/p-y45cRdhK.js
  init_p_CAfEgd3V();
  init_p_D5PHz5l0();
  var r7 = "ion-content";
  var e3 = ".ion-content-scroll-host";
  var t9 = `${r7}, ${e3}`;
  var n5 = (o5) => "ION-CONTENT" === o5.tagName;
  var a5 = async (s8) => n5(s8) ? (await new Promise(((r12) => n2(s8, r12))), s8.getScrollElement()) : s8;
  var i5 = (o5) => o5.querySelector(e3) || o5.querySelector(t9);
  var m4 = (o5) => v(o5, r7);

  // node_modules/@ionic/core/components/p-CnxWoPo1.js
  init_p_CAfEgd3V();

  // node_modules/@ionic/core/components/p-byZM6qHV.js
  var n6 = (n7, o5) => null !== o5.closest(n7);
  var o4 = (n7, o5) => "string" == typeof n7 && n7.length > 0 ? { "ion-color": true, [`ion-color-${n7}`]: true, ...o5 } : o5;

  // node_modules/@ionic/core/components/p-CnxWoPo1.js
  var u5 = "none";
  var f6 = "banner";
  var m5 = (e4) => {
    const o5 = document.querySelector(`${e4}.ion-cloned-element`);
    if (null !== o5) return o5;
    const t10 = document.createElement(e4);
    return t10.classList.add("ion-cloned-element"), t10.style.setProperty("display", "none"), document.body.appendChild(t10), t10;
  };
  var x3 = (e4) => {
    if (!e4) return;
    const o5 = e4.querySelectorAll("ion-toolbar");
    return { el: e4, toolbars: Array.from(o5).map(((e5) => {
      const o6 = e5.querySelector("ion-title");
      return { el: e5, background: e5.shadowRoot.querySelector(".toolbar-background"), ionTitleEl: o6, innerTitleEl: o6 ? o6.shadowRoot.querySelector(".toolbar-title") : null, ionButtonsEl: Array.from(e5.querySelectorAll("ion-buttons")) };
    })) };
  };
  var y5 = (e4, o5) => {
    "fade" !== e4.collapse && (void 0 === o5 ? e4.style.removeProperty("--opacity-scale") : e4.style.setProperty("--opacity-scale", o5.toString()));
  };
  var g5 = (e4, o5 = true) => {
    const t10 = e4.el, n7 = e4.toolbars.map(((e5) => e5.ionTitleEl));
    o5 ? (t10.setAttribute("role", f6), t10.classList.remove("header-collapse-condense-inactive"), n7.forEach(((e5) => {
      e5 && e5.removeAttribute("aria-hidden");
    }))) : (t10.setAttribute("role", u5), t10.classList.add("header-collapse-condense-inactive"), n7.forEach(((e5) => {
      e5 && e5.setAttribute("aria-hidden", "true");
    })));
  };
  var k4 = (t10, n7, a7) => {
    J((() => {
      const e4 = t10.scrollTop, i6 = n7.clientHeight, s8 = a7 ? a7.clientHeight : 0;
      if (null !== a7 && e4 < s8) return n7.style.setProperty("--opacity-scale", "0"), void t10.style.setProperty("clip-path", `inset(${i6}px 0px 0px 0px)`);
      const r12 = w2(0, (e4 - s8) / 10, 1);
      Y((() => {
        t10.style.removeProperty("clip-path"), n7.style.setProperty("--opacity-scale", r12.toString());
      }));
    }));
  };
  var v3 = Kn(class extends A {
    constructor(e4) {
      super(), false !== e4 && this.__registerHost(), this.inheritedAttributes = {}, this.translucent = false, this.setupFadeHeader = async (e5, o5) => {
        const t10 = this.scrollEl = await a5(e5);
        this.contentScrollCallback = () => {
          k4(this.scrollEl, this.el, o5);
        }, t10.addEventListener("scroll", this.contentScrollCallback), k4(this.scrollEl, this.el, o5);
      };
    }
    componentWillLoad() {
      this.inheritedAttributes = u2(this.el);
    }
    componentDidLoad() {
      this.checkCollapsibleHeader();
    }
    componentDidUpdate() {
      this.checkCollapsibleHeader();
    }
    disconnectedCallback() {
      this.destroyCollapsibleHeader();
    }
    async checkCollapsibleHeader() {
      if ("ios" !== P3(this)) return;
      const { collapse: e4 } = this, t10 = "condense" === e4, n7 = "fade" === e4;
      if (this.destroyCollapsibleHeader(), t10) {
        const e5 = this.el.closest("ion-app,ion-page,.ion-page,page-inner"), t11 = e5 ? i5(e5) : null;
        Y((() => {
          m5("ion-title").size = "large", m5("ion-back-button");
        })), await this.setupCondenseHeader(t11, e5);
      } else if (n7) {
        const e5 = this.el.closest("ion-app,ion-page,.ion-page,page-inner"), o5 = e5 ? i5(e5) : null;
        if (!o5) return void m4(this.el);
        const t11 = o5.querySelector('ion-header[collapse="condense"]');
        await this.setupFadeHeader(o5, t11);
      }
    }
    destroyCollapsibleHeader() {
      this.intersectionObserver && (this.intersectionObserver.disconnect(), this.intersectionObserver = void 0), this.scrollEl && this.contentScrollCallback && (this.scrollEl.removeEventListener("scroll", this.contentScrollCallback), this.contentScrollCallback = void 0), this.collapsibleMainHeader && (this.collapsibleMainHeader.classList.remove("header-collapse-main"), this.collapsibleMainHeader = void 0);
    }
    async setupCondenseHeader(t10, n7) {
      if (!t10 || !n7) return void m4(this.el);
      if ("undefined" == typeof IntersectionObserver) return;
      this.scrollEl = await a5(t10);
      const a7 = n7.querySelectorAll("ion-header");
      if (this.collapsibleMainHeader = Array.from(a7).find(((e4) => "condense" !== e4.collapse)), !this.collapsibleMainHeader) return;
      const i6 = x3(this.collapsibleMainHeader), s8 = x3(this.el);
      i6 && s8 && (g5(i6, false), y5(i6.el, 0), this.intersectionObserver = new IntersectionObserver(((e4) => {
        ((e5, t11, n8, a8) => {
          Y((() => {
            const o5 = a8.scrollTop;
            ((e6, o6, t12) => {
              if (!e6[0].isIntersecting) return;
              const n9 = e6[0].intersectionRatio > 0.9 || t12 <= 0 ? 0 : 100 * (1 - e6[0].intersectionRatio) / 75;
              y5(o6.el, 1 === n9 ? void 0 : n9);
            })(e5, t11, o5);
            const i7 = e5[0], s9 = i7.intersectionRect, r12 = s9.width * s9.height, l7 = 0 === r12 && 0 == i7.rootBounds.width * i7.rootBounds.height, d7 = Math.abs(s9.left - i7.boundingClientRect.left), c7 = Math.abs(s9.right - i7.boundingClientRect.right);
            l7 || r12 > 0 && (d7 >= 5 || c7 >= 5) || (i7.isIntersecting ? (g5(t11, false), g5(n8)) : (0 === s9.x && 0 === s9.y || 0 !== s9.width && 0 !== s9.height) && o5 > 0 && (g5(t11), g5(n8, false), y5(t11.el)));
          }));
        })(e4, i6, s8, this.scrollEl);
      }), { root: t10, threshold: [0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }), this.intersectionObserver.observe(s8.toolbars[s8.toolbars.length - 1].el), this.contentScrollCallback = () => {
        ((t11, n8, a8) => {
          J((() => {
            const e4 = w2(1, 1 + -t11.scrollTop / 500, 1.1);
            null === a8.querySelector("ion-refresher.refresher-native") && Y((() => {
              ((e5 = [], o5 = 1, t12 = false) => {
                e5.forEach(((e6) => {
                  const n9 = e6.ionTitleEl, a9 = e6.innerTitleEl;
                  n9 && "large" === n9.size && (a9.style.transition = t12 ? "all 0.2s ease-in-out" : "", a9.style.transform = `scale3d(${o5}, ${o5}, 1)`);
                }));
              })(n8.toolbars, e4);
            }));
          }));
        })(this.scrollEl, s8, t10);
      }, this.scrollEl.addEventListener("scroll", this.contentScrollCallback), Y((() => {
        void 0 !== this.collapsibleMainHeader && this.collapsibleMainHeader.classList.add("header-collapse-main");
      })));
    }
    render() {
      const { translucent: e4, inheritedAttributes: o5 } = this, t10 = P3(this), n7 = this.collapse || "none", s8 = "condense" === n7, r12 = /* @__PURE__ */ ((e5, o6, t11) => e5 || o6 && "md" === t11 ? u5 : f6)(n6("ion-menu", this.el), s8, t10);
      return Rt(_t, { key: "863c4568cd7b8c0ec55109f193bbbaed68a1346e", role: r12, class: { [t10]: true, [`header-${t10}`]: true, "header-translucent": this.translucent, [`header-collapse-${n7}`]: true, [`header-translucent-${t10}`]: this.translucent }, ...o5 }, "ios" === t10 && e4 && Rt("div", { key: "25c3bdce328b0b35607d154c8b8374679313d881", class: "header-background" }), Rt("slot", { key: "b44fab0a9be7920b9650da26117c783e751e1702" }));
    }
    get el() {
      return this;
    }
    static get style() {
      return { ios: "ion-header{display:block;position:relative;-ms-flex-order:-1;order:-1;width:100%;z-index:10}ion-header ion-toolbar:first-of-type{padding-top:var(--ion-safe-area-top, 0)}.header-ios ion-toolbar:last-of-type{--border-width:0 0 0.55px}@supports ((-webkit-backdrop-filter: blur(0)) or (backdrop-filter: blur(0))){.header-background{left:0;right:0;top:0;bottom:0;position:absolute;-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px)}.header-translucent-ios ion-toolbar{--opacity:.8}.header-collapse-condense-inactive .header-background{-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}}.header-ios.ion-no-border ion-toolbar:last-of-type{--border-width:0}.header-collapse-fade ion-toolbar{--opacity-scale:inherit}.header-collapse-fade.header-transitioning ion-toolbar{--background:transparent;--border-style:none}.header-collapse-condense{z-index:9}.header-collapse-condense ion-toolbar{position:-webkit-sticky;position:sticky;top:0}.header-collapse-condense ion-toolbar:first-of-type{padding-top:0px;z-index:1}.header-collapse-condense ion-toolbar{z-index:0}.header-collapse-condense ion-toolbar:last-of-type{--border-width:0px}.header-collapse-condense ion-toolbar ion-searchbar{padding-top:0px;padding-bottom:13px}.header-collapse-main{--opacity-scale:1}.header-collapse-main ion-toolbar{--opacity-scale:inherit}.header-collapse-main ion-toolbar.in-toolbar ion-title,.header-collapse-main ion-toolbar.in-toolbar ion-buttons{-webkit-transition:all 0.2s ease-in-out;transition:all 0.2s ease-in-out}.header-collapse-condense ion-toolbar,.header-collapse-condense-inactive.header-transitioning:not(.header-collapse-condense) ion-toolbar{--background:var(--ion-background-color, #fff)}.header-collapse-condense-inactive.header-transitioning:not(.header-collapse-condense) ion-toolbar{--border-style:none;--opacity-scale:1}.header-collapse-condense-inactive:not(.header-collapse-condense) ion-toolbar.in-toolbar ion-title,.header-collapse-condense-inactive:not(.header-collapse-condense) ion-toolbar.in-toolbar ion-buttons.buttons-collapse{opacity:0;pointer-events:none}.header-collapse-condense-inactive.header-collapse-condense ion-toolbar.in-toolbar ion-title,.header-collapse-condense-inactive.header-collapse-condense ion-toolbar.in-toolbar ion-buttons.buttons-collapse{visibility:hidden}ion-header.header-ios:not(.header-collapse-main):has(~ion-content ion-header.header-ios[collapse=condense],~ion-content ion-header.header-ios.header-collapse-condense){opacity:0}", md: "ion-header{display:block;position:relative;-ms-flex-order:-1;order:-1;width:100%;z-index:10}ion-header ion-toolbar:first-of-type{padding-top:var(--ion-safe-area-top, 0)}.header-md{-webkit-box-shadow:0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12);box-shadow:0 2px 4px -1px rgba(0, 0, 0, 0.2), 0 4px 5px 0 rgba(0, 0, 0, 0.14), 0 1px 10px 0 rgba(0, 0, 0, 0.12)}.header-md.header-collapse-condense{display:none}.header-md.ion-no-border{-webkit-box-shadow:none;box-shadow:none}" };
    }
  }, [292, "ion-header", { collapse: [1], translucent: [4] }]);
  function w5() {
    "undefined" != typeof customElements && ["ion-header"].forEach(((e4) => {
      "ion-header" === e4 && (customElements.get(re(e4)) || customElements.define(re(e4), v3));
    }));
  }

  // node_modules/@ionic/core/components/ion-header.js
  var r8 = w5;

  // node_modules/@ionic/core/components/p-DDRQ4AVy.js
  init_p_D5PHz5l0();
  var l6 = Kn(class extends A {
    constructor(o5) {
      super(), false !== o5 && this.__registerHost(), this.__attachShadow(), this.childrenStyles = /* @__PURE__ */ new Map();
    }
    componentWillLoad() {
      const o5 = Array.from(this.el.querySelectorAll("ion-buttons")), t10 = o5.find(((o6) => "start" === o6.slot));
      t10 && t10.classList.add("buttons-first-slot");
      const r12 = o5.reverse(), e4 = r12.find(((o6) => "end" === o6.slot)) || r12.find(((o6) => "primary" === o6.slot)) || r12.find(((o6) => "secondary" === o6.slot));
      e4 && e4.classList.add("buttons-last-slot");
    }
    childrenStyle(o5) {
      o5.stopPropagation();
      const t10 = o5.target.tagName, e4 = o5.detail, a7 = {}, n7 = this.childrenStyles.get(t10) || {};
      let i6 = false;
      Object.keys(e4).forEach(((o6) => {
        const t11 = `toolbar-${o6}`, r12 = e4[o6];
        r12 !== n7[t11] && (i6 = true), r12 && (a7[t11] = true);
      })), i6 && (this.childrenStyles.set(t10, a7), Vn(this));
    }
    render() {
      const o5 = P3(this), t10 = {};
      return this.childrenStyles.forEach(((o6) => {
        Object.assign(t10, o6);
      })), Rt(_t, { key: "e4d089de5c5b16f34fda10f3fe00054aa38bbc7f", class: { ...t10, ...o4(this.color, { [o5]: true, "in-toolbar": n6("ion-toolbar", this.el) }) } }, Rt("div", { key: "6463fdec00f2c50fa8691ceed3213157b275f398", class: "toolbar-background", part: "background" }), Rt("div", { key: "ffcd3cf5ba187dfff98cb01101cb1dae93d0e057", class: "toolbar-container", part: "container" }, Rt("slot", { key: "899f1b18a87a1c873f0e4c3d7b9b3dfe20fdb1e5", name: "start" }), Rt("slot", { key: "bf2fc384b24742e5f441f9193d173635d5d45dc7", name: "secondary" }), Rt("div", { key: "21cebe9074ad0858567edaa106571aab5895ef1d", class: "toolbar-content", part: "content" }, Rt("slot", { key: "ac05301746a1e6bfb3f6c533d2fe1c770d066419" })), Rt("slot", { key: "1dbd07d1c7d31b16a612c05672c2d559d85e83bb", name: "primary" }), Rt("slot", { key: "617e1daa50d7f168d290f751005d79ce777f0793", name: "end" })));
    }
    get el() {
      return this;
    }
    static get style() {
      return { ios: ":host{--border-width:0;--border-style:solid;--opacity:1;--opacity-scale:1;-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:block;position:relative;width:100%;padding-right:var(--ion-safe-area-right);padding-left:var(--ion-safe-area-left);color:var(--color);font-family:var(--ion-font-family, inherit);contain:content;z-index:10;-webkit-box-sizing:border-box;box-sizing:border-box}:host(.ion-color){color:var(--ion-color-contrast)}:host(.ion-color) .toolbar-background{background:var(--ion-color-base)}.toolbar-container{-webkit-padding-start:var(--padding-start);padding-inline-start:var(--padding-start);-webkit-padding-end:var(--padding-end);padding-inline-end:var(--padding-end);padding-top:var(--padding-top);padding-bottom:var(--padding-bottom);display:-ms-flexbox;display:flex;position:relative;-ms-flex-direction:row;flex-direction:row;-ms-flex-align:center;align-items:center;-ms-flex-pack:justify;justify-content:space-between;width:100%;min-height:var(--min-height);contain:content;overflow:hidden;z-index:10;-webkit-box-sizing:border-box;box-sizing:border-box}.toolbar-background{left:0;right:0;top:0;bottom:0;position:absolute;-webkit-transform:translateZ(0);transform:translateZ(0);border-width:var(--border-width);border-style:var(--border-style);border-color:var(--border-color);background:var(--background);contain:strict;opacity:calc(var(--opacity) * var(--opacity-scale));z-index:-1;pointer-events:none}::slotted(ion-progress-bar){left:0;right:0;bottom:0;position:absolute}:host{--background:var(--ion-toolbar-background, var(--ion-color-step-50, var(--ion-background-color-step-50, #f7f7f7)));--color:var(--ion-toolbar-color, var(--ion-text-color, #000));--border-color:var(--ion-toolbar-border-color, var(--ion-border-color, var(--ion-color-step-150, var(--ion-background-color-step-150, rgba(0, 0, 0, 0.2)))));--padding-top:3px;--padding-bottom:3px;--padding-start:4px;--padding-end:4px;--min-height:44px}.toolbar-content{-ms-flex:1;flex:1;-ms-flex-order:4;order:4;min-width:0}:host(.toolbar-segment) .toolbar-content{display:-ms-inline-flexbox;display:inline-flex}:host(.toolbar-searchbar) .toolbar-container{padding-top:0;padding-bottom:0}:host(.toolbar-searchbar) ::slotted(*){-ms-flex-item-align:start;align-self:start}:host(.toolbar-searchbar) ::slotted(ion-chip){margin-top:3px}::slotted(ion-buttons){min-height:38px}::slotted([slot=start]){-ms-flex-order:2;order:2}::slotted([slot=secondary]){-ms-flex-order:3;order:3}::slotted([slot=primary]){-ms-flex-order:5;order:5;text-align:end}::slotted([slot=end]){-ms-flex-order:6;order:6;text-align:end}:host(.toolbar-title-large) .toolbar-container{-ms-flex-wrap:wrap;flex-wrap:wrap;-ms-flex-align:start;align-items:flex-start}:host(.toolbar-title-large) .toolbar-content ion-title{-ms-flex:1;flex:1;-ms-flex-order:8;order:8;min-width:100%}", md: ":host{--border-width:0;--border-style:solid;--opacity:1;--opacity-scale:1;-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:block;position:relative;width:100%;padding-right:var(--ion-safe-area-right);padding-left:var(--ion-safe-area-left);color:var(--color);font-family:var(--ion-font-family, inherit);contain:content;z-index:10;-webkit-box-sizing:border-box;box-sizing:border-box}:host(.ion-color){color:var(--ion-color-contrast)}:host(.ion-color) .toolbar-background{background:var(--ion-color-base)}.toolbar-container{-webkit-padding-start:var(--padding-start);padding-inline-start:var(--padding-start);-webkit-padding-end:var(--padding-end);padding-inline-end:var(--padding-end);padding-top:var(--padding-top);padding-bottom:var(--padding-bottom);display:-ms-flexbox;display:flex;position:relative;-ms-flex-direction:row;flex-direction:row;-ms-flex-align:center;align-items:center;-ms-flex-pack:justify;justify-content:space-between;width:100%;min-height:var(--min-height);contain:content;overflow:hidden;z-index:10;-webkit-box-sizing:border-box;box-sizing:border-box}.toolbar-background{left:0;right:0;top:0;bottom:0;position:absolute;-webkit-transform:translateZ(0);transform:translateZ(0);border-width:var(--border-width);border-style:var(--border-style);border-color:var(--border-color);background:var(--background);contain:strict;opacity:calc(var(--opacity) * var(--opacity-scale));z-index:-1;pointer-events:none}::slotted(ion-progress-bar){left:0;right:0;bottom:0;position:absolute}:host{--background:var(--ion-toolbar-background, var(--ion-background-color, #fff));--color:var(--ion-toolbar-color, var(--ion-text-color, #424242));--border-color:var(--ion-toolbar-border-color, var(--ion-border-color, var(--ion-color-step-150, var(--ion-background-color-step-150, #c1c4cd))));--padding-top:0;--padding-bottom:0;--padding-start:0;--padding-end:0;--min-height:56px}.toolbar-content{-ms-flex:1;flex:1;-ms-flex-order:3;order:3;min-width:0;max-width:100%}::slotted(.buttons-first-slot){-webkit-margin-start:4px;margin-inline-start:4px}::slotted(.buttons-last-slot){-webkit-margin-end:4px;margin-inline-end:4px}::slotted([slot=start]){-ms-flex-order:2;order:2}::slotted([slot=secondary]){-ms-flex-order:4;order:4}::slotted([slot=primary]){-ms-flex-order:5;order:5;text-align:end}::slotted([slot=end]){-ms-flex-order:6;order:6;text-align:end}" };
    }
  }, [289, "ion-toolbar", { color: [513] }, [[0, "ionStyle", "childrenStyle"]]]);
  function c4() {
    "undefined" != typeof customElements && ["ion-toolbar"].forEach(((o5) => {
      "ion-toolbar" === o5 && (customElements.get(re(o5)) || customElements.define(re(o5), l6));
    }));
  }

  // node_modules/@ionic/core/components/ion-toolbar.js
  var r9 = c4;

  // node_modules/@ionic/core/components/p-8rWOMhiz.js
  init_p_D5PHz5l0();
  init_p_Dj4J3LkD();
  var d5 = Kn(class extends A {
    constructor(t10) {
      super(), false !== t10 && this.__registerHost(), this.__attachShadow(), this.ionStyle = nn(this, "ionStyle", 7);
    }
    sizeChanged() {
      this.emitStyle();
    }
    connectedCallback() {
      this.emitStyle();
    }
    emitStyle() {
      const t10 = this.getSize();
      this.ionStyle.emit({ [`title-${t10}`]: true });
    }
    getSize() {
      return void 0 !== this.size ? this.size : "default";
    }
    render() {
      const t10 = P3(this), i6 = this.getSize();
      return Rt(_t, { key: "6cf9ee05e06ee7d455ea6ac862b3ad1585b972d7", class: o4(this.color, { [t10]: true, [`title-${i6}`]: true, "title-rtl": r(this.el) }) }, Rt("div", { key: "82c876274616c3466c18bff2a6bf4303285146a8", class: "toolbar-title" }, Rt("slot", { key: "1006ef94f2694ff5d16f049ddaacd8e69ba4de12" })));
    }
    get el() {
      return this;
    }
    static get watchers() {
      return { size: [{ sizeChanged: 0 }] };
    }
    static get style() {
      return { ios: ":host{--color:initial;display:-ms-flexbox;display:flex;-ms-flex:1;flex:1;-ms-flex-align:center;align-items:center;-webkit-transform:translateZ(0);transform:translateZ(0);color:var(--color)}:host(.ion-color){color:var(--ion-color-base)}.toolbar-title{display:block;width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;pointer-events:auto}:host(.title-small) .toolbar-title{white-space:normal}:host{top:0;-webkit-padding-start:90px;padding-inline-start:90px;-webkit-padding-end:90px;padding-inline-end:90px;padding-top:var(--padding-top);padding-bottom:var(--padding-bottom);position:absolute;width:100%;height:100%;-webkit-transform:translateZ(0);transform:translateZ(0);font-size:min(1.0625rem, 20.4px);font-weight:600;text-align:center;-webkit-box-sizing:border-box;box-sizing:border-box;pointer-events:none}:host{inset-inline-start:0}:host(.title-small){-webkit-padding-start:9px;padding-inline-start:9px;-webkit-padding-end:9px;padding-inline-end:9px;padding-top:6px;padding-bottom:16px;position:relative;font-size:min(0.8125rem, 23.4px);font-weight:normal}:host(.title-large){-webkit-padding-start:12px;padding-inline-start:12px;-webkit-padding-end:12px;padding-inline-end:12px;padding-top:2px;padding-bottom:4px;-webkit-transform-origin:left center;transform-origin:left center;position:static;-ms-flex-align:end;align-items:flex-end;min-width:100%;font-size:min(2.125rem, 61.2px);font-weight:700;text-align:start}:host(.title-large.title-rtl){-webkit-transform-origin:right center;transform-origin:right center}:host(.title-large.ion-cloned-element){--color:var(--ion-text-color, #000);font-family:var(--ion-font-family)}:host(.title-large) .toolbar-title{-webkit-transform-origin:inherit;transform-origin:inherit;width:auto}@supports not selector(:dir(rtl)){:host-context([dir=rtl]):host(.title-large) .toolbar-title,:host-context([dir=rtl]).title-large .toolbar-title{-webkit-transform-origin:calc(100% - inherit);transform-origin:calc(100% - inherit)}}@supports selector(:dir(rtl)){:host(.title-large:dir(rtl)) .toolbar-title{-webkit-transform-origin:calc(100% - inherit);transform-origin:calc(100% - inherit)}}", md: ":host{--color:initial;display:-ms-flexbox;display:flex;-ms-flex:1;flex:1;-ms-flex-align:center;align-items:center;-webkit-transform:translateZ(0);transform:translateZ(0);color:var(--color)}:host(.ion-color){color:var(--ion-color-base)}.toolbar-title{display:block;width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;pointer-events:auto}:host(.title-small) .toolbar-title{white-space:normal}:host{-webkit-padding-start:20px;padding-inline-start:20px;-webkit-padding-end:20px;padding-inline-end:20px;padding-top:0;padding-bottom:0;font-size:1.25rem;font-weight:500;letter-spacing:0.0125em}:host(.title-small){width:100%;height:100%;font-size:0.9375rem;font-weight:normal}" };
    }
  }, [289, "ion-title", { color: [513], size: [1] }, void 0, { size: [{ sizeChanged: 0 }] }]);
  function p4() {
    "undefined" != typeof customElements && ["ion-title"].forEach(((t10) => {
      "ion-title" === t10 && (customElements.get(re(t10)) || customElements.define(re(t10), d5));
    }));
  }

  // node_modules/@ionic/core/components/ion-title.js
  var p5 = p4;

  // node_modules/@ionic/core/components/p-CHNTFpqw.js
  init_p_D5PHz5l0();
  init_p_CAfEgd3V();

  // node_modules/@ionic/core/components/p-Cmu4W7WJ.js
  init_p_CAfEgd3V();
  var j3 = (n7) => ({ create: (e4) => F2(n7, e4), dismiss: (e4, t10, o5) => L3(document, e4, t10, n7, o5), getTop: async () => $3(document, n7) });
  var B2 = j3("ion-alert");
  var C3 = j3("ion-action-sheet");
  var A3 = j3("ion-loading");
  var I2 = j3("ion-modal");
  var P4 = j3("ion-popover");
  var D3 = j3("ion-toast");
  var F2 = (n7, e4) => "undefined" != typeof window && void 0 !== window.customElements ? window.customElements.whenDefined(n7).then((() => {
    const o5 = document.createElement(n7);
    return o5.classList.add("overlay-hidden"), Object.assign(o5, { ...e4, hasController: true }), W3(document).appendChild(o5), new Promise(((n8) => n2(o5, n8)));
  })) : Promise.resolve();
  var L3 = (n7, e4, t10, o5, i6) => {
    const a7 = $3(n7, o5, i6);
    return a7 ? a7.dismiss(e4, t10) : Promise.reject("overlay does not exist");
  };
  var M5 = (n7, e4) => ((n8, e5) => (void 0 === e5 && (e5 = "ion-alert,ion-action-sheet,ion-loading,ion-modal,ion-popover,ion-toast"), Array.from(n8.querySelectorAll(e5)).filter(((n9) => n9.overlayIndex > 0))))(n7, e4).filter(((n8) => !n8.classList.contains("overlay-hidden")));
  var $3 = (n7, e4, t10) => {
    const o5 = M5(n7, e4);
    return (void 0 === t10 ? o5 : o5.filter(((n8) => n8.id === t10))).slice(-1)[0];
  };
  var W3 = (n7) => n7.querySelector("ion-app") || n7.body;
  var en2 = ["", "100%", "100vw", "100vh", "100dvw", "100dvh", "100svw", "100svh"];
  var tn2 = ["auto", "fit-content", "min-content", "max-content"];
  var on2 = (n7) => {
    const e4 = n7.trim().toLowerCase();
    return en2.includes(e4) ? "fullscreen" : tn2.some(((n8) => e4.endsWith(n8))) ? "content" : "definite";
  };

  // node_modules/@ionic/core/components/p-CHNTFpqw.js
  init_p_Dj4J3LkD();
  var b6 = Kn(class extends A {
    constructor(t10) {
      super(), false !== t10 && this.__registerHost(), this.__attachShadow(), this.ionScrollStart = nn(this, "ionScrollStart", 7), this.ionScroll = nn(this, "ionScroll", 7), this.ionScrollEnd = nn(this, "ionScrollEnd", 7), this.watchDog = null, this.isScrolling = false, this.lastScroll = 0, this.queued = false, this.cTop = -1, this.cBottom = -1, this.isMainContent = true, this.resizeTimeout = null, this.inheritedAttributes = {}, this.tabsElement = null, this.detail = { scrollTop: 0, scrollLeft: 0, type: "scroll", event: void 0, startX: 0, startY: 0, startTime: 0, currentX: 0, currentY: 0, velocityX: 0, velocityY: 0, deltaX: 0, deltaY: 0, currentTime: 0, data: void 0, isScrolling: true }, this.sizeToContent = false, this.fullscreen = false, this.fixedSlotPlacement = "after", this.scrollX = false, this.scrollY = true, this.scrollEvents = false;
    }
    fullscreenChanged() {
      this.setupFullscreenResizeObserver();
    }
    componentWillLoad() {
      this.inheritedAttributes = u2(this.el), this.sizeToContent = this.readSizeToContent();
    }
    connectedCallback() {
      if (this.isMainContent = null === this.el.closest("ion-menu, ion-popover, ion-modal"), o(this.el)) {
        const t10 = this.tabsElement = this.el.closest("ion-tabs");
        null !== t10 && (this.tabsLoadCallback = () => this.resize(), t10.addEventListener("ionTabBarLoaded", this.tabsLoadCallback));
      }
      this.setupFullscreenResizeObserver(), this.updateSizeToContent();
    }
    componentDidLoad() {
      this.setupFullscreenResizeObserver();
    }
    disconnectedCallback() {
      if (this.onScrollEnd(), o(this.el)) {
        const { tabsElement: t10, tabsLoadCallback: o5 } = this;
        null !== t10 && void 0 !== o5 && t10.removeEventListener("ionTabBarLoaded", o5), this.tabsElement = null, this.tabsLoadCallback = void 0;
      }
      this.resizeTimeout && (clearTimeout(this.resizeTimeout), this.resizeTimeout = null), this.destroyFullscreenResizeObserver();
    }
    setupFullscreenResizeObserver() {
      "undefined" != typeof ResizeObserver && (this.fullscreen && !n6("ion-popover", this.el) ? void 0 === this.fullscreenResizeObserver && (this.fullscreenResizeObserver = new ResizeObserver((() => {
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
      const { forceOverscroll: t10 } = this, o5 = P3(this);
      return void 0 === t10 ? "ios" === o5 && d4("ios") : t10;
    }
    readSizeToContent() {
      if (n6("ion-popover", this.el)) return true;
      const t10 = this.el.closest("ion-modal");
      if (null === t10) return false;
      const o5 = getComputedStyle(t10).getPropertyValue("--height");
      return "content" === on2(o5);
    }
    resize() {
      this.updateSizeToContent(), this.fullscreen ? J((() => this.readDimensions())) : 0 === this.cTop && 0 === this.cBottom || (this.cTop = this.cBottom = 0, Vn(this));
    }
    async recalculateDimensions() {
      J((() => this.readDimensions())), this.updateSizeToContent();
    }
    readDimensions() {
      const t10 = g6(this.el), o5 = Math.max(this.el.offsetTop, 0), i6 = Math.max(t10.offsetHeight - o5 - this.el.offsetHeight, 0);
      (o5 !== this.cTop || i6 !== this.cBottom) && (this.cTop = o5, this.cBottom = i6, Vn(this));
    }
    onScroll(t10) {
      const o5 = Date.now(), i6 = !this.isScrolling;
      this.lastScroll = o5, i6 && this.onScrollStart(), !this.queued && this.scrollEvents && (this.queued = true, J(((o6) => {
        this.queued = false, this.detail.event = t10, x4(this.detail, this.scrollEl, o6, i6), this.ionScroll.emit(this.detail);
      })));
    }
    async getScrollElement() {
      return this.scrollEl || await new Promise(((t10) => n2(this.el, t10))), Promise.resolve(this.scrollEl);
    }
    async getBackgroundElement() {
      return this.backgroundContentEl || await new Promise(((t10) => n2(this.el, t10))), Promise.resolve(this.backgroundContentEl);
    }
    scrollToTop(t10 = 0) {
      return this.scrollToPoint(void 0, 0, t10);
    }
    async scrollToBottom(t10 = 0) {
      const o5 = await this.getScrollElement();
      return this.scrollToPoint(void 0, o5.scrollHeight - o5.clientHeight, t10);
    }
    async scrollByPoint(t10, o5, i6) {
      const s8 = await this.getScrollElement();
      return this.scrollToPoint(t10 + s8.scrollLeft, o5 + s8.scrollTop, i6);
    }
    async scrollToPoint(t10, o5, i6 = 0) {
      const s8 = await this.getScrollElement();
      if (i6 < 32) return null != o5 && (s8.scrollTop = o5), void (null != t10 && (s8.scrollLeft = t10));
      let e4, n7 = 0;
      const r12 = new Promise(((t11) => e4 = t11)), l7 = s8.scrollTop, a7 = s8.scrollLeft, c7 = null != o5 ? o5 - l7 : 0, h6 = null != t10 ? t10 - a7 : 0, d7 = (t11) => {
        const o6 = Math.min(1, (t11 - n7) / i6) - 1, r13 = Math.pow(o6, 3) + 1;
        0 !== c7 && (s8.scrollTop = Math.floor(r13 * c7 + l7)), 0 !== h6 && (s8.scrollLeft = Math.floor(r13 * h6 + a7)), r13 < 1 ? requestAnimationFrame(d7) : e4();
      };
      return requestAnimationFrame(((t11) => {
        n7 = t11, d7(t11);
      })), r12;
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
      const { fixedSlotPlacement: t10, inheritedAttributes: o5, isMainContent: i6, scrollX: s8, scrollY: e4, el: l7 } = this, a7 = r(l7) ? "rtl" : "ltr", c7 = P3(this), h6 = this.shouldForceOverscroll(), d7 = "ios" === c7;
      return this.resize(), Rt(_t, { key: "e1013621096729354ef92915af52dd823e69fdff", role: i6 ? "main" : void 0, class: o4(this.color, { [c7]: true, "content-fullscreen": this.fullscreen, "content-sizing": this.sizeToContent, overscroll: h6, [`content-${a7}`]: true }), style: { "--offset-top": `${this.cTop}px`, "--offset-bottom": `${this.cBottom}px` }, ...o5 }, Rt("div", { key: "3d8649b164d6324beaa1bc50e1d204ad06c2ec1a", ref: (t11) => this.backgroundContentEl = t11, id: "background-content", part: "background" }), "before" === t10 ? Rt("slot", { name: "fixed" }) : null, Rt("div", { key: "dd2d3bed8690b4f5027a43f5ec60e7e7df18106d", class: { "inner-scroll": true, "scroll-x": s8, "scroll-y": e4, overscroll: (s8 || e4) && h6 }, ref: (t11) => this.scrollEl = t11, onScroll: this.scrollEvents ? (t11) => this.onScroll(t11) : void 0, part: "scroll" }, Rt("slot", { key: "dc3d4584d9e9afd43699525a619b8e873078fbbf" })), d7 ? Rt("div", { class: "transition-effect" }, Rt("div", { class: "transition-cover" }), Rt("div", { class: "transition-shadow" })) : null, "after" === t10 ? Rt("slot", { name: "fixed" }) : null);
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
  var g6 = (t10) => {
    const o5 = t10.closest("ion-tabs");
    if (o5) return o5;
    return t10.closest("ion-app, ion-page, .ion-page, page-inner, .popover-content") || ((t11) => t11.parentElement ? t11.parentElement : t11.parentNode?.host ? t11.parentNode.host : null)(t10);
  };
  var x4 = (t10, o5, i6, s8) => {
    const e4 = t10.currentX, n7 = t10.currentY, r12 = o5.scrollLeft, l7 = o5.scrollTop, a7 = i6 - t10.currentTime;
    if (s8 && (t10.startTime = i6, t10.startX = r12, t10.startY = l7, t10.velocityX = t10.velocityY = 0), t10.currentTime = i6, t10.currentX = t10.scrollLeft = r12, t10.currentY = t10.scrollTop = l7, t10.deltaX = r12 - t10.startX, t10.deltaY = l7 - t10.startY, a7 > 0 && a7 < 100) {
      const o6 = (l7 - n7) / a7;
      t10.velocityX = (r12 - e4) / a7 * 0.7 + 0.3 * t10.velocityX, t10.velocityY = 0.7 * o6 + 0.3 * t10.velocityY;
    }
  };
  function y6() {
    "undefined" != typeof customElements && ["ion-content"].forEach(((t10) => {
      "ion-content" === t10 && (customElements.get(re(t10)) || customElements.define(re(t10), b6));
    }));
  }

  // node_modules/@ionic/core/components/ion-content.js
  var r10 = y6;

  // node_modules/@ionic/core/components/p-BFUfXSbP.js
  init_p_D5PHz5l0();
  var a6 = Kn(class extends A {
    constructor(o5) {
      super(), false !== o5 && this.__registerHost(), this.collapse = false;
    }
    render() {
      const o5 = P3(this);
      return Rt(_t, { key: "58c1fc5eb867d0731c63549b1ccb3ec3bbbe6e1b", class: { [o5]: true, "buttons-collapse": this.collapse } }, Rt("slot", { key: "0c8f95b9840c8fa0c4e50be84c5159620a3eb5c8" }));
    }
    static get style() {
      return { ios: ".sc-ion-buttons-ios-h{display:-ms-flexbox;display:flex;-ms-flex-align:center;align-items:center;-webkit-transform:translateZ(0);transform:translateZ(0);z-index:99}.sc-ion-buttons-ios-s ion-button{--padding-top:0;--padding-bottom:0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0}.sc-ion-buttons-ios-s ion-button{--padding-top:3px;--padding-bottom:3px;--padding-start:5px;--padding-end:5px;-webkit-margin-start:2px;margin-inline-start:2px;-webkit-margin-end:2px;margin-inline-end:2px;min-height:32px}.sc-ion-buttons-ios-s .button-has-icon-only{--padding-top:0;--padding-bottom:0}.sc-ion-buttons-ios-s ion-button:not(.button-round){--border-radius:4px}.sc-ion-buttons-ios-h.ion-color.sc-ion-buttons-ios-s .button,.ion-color .sc-ion-buttons-ios-h.sc-ion-buttons-ios-s .button{--color:initial;--border-color:initial;--background-focused:var(--ion-color-contrast)}.sc-ion-buttons-ios-h.ion-color.sc-ion-buttons-ios-s .button-solid,.ion-color .sc-ion-buttons-ios-h.sc-ion-buttons-ios-s .button-solid{--background:var(--ion-color-contrast);--background-focused:#000;--background-focused-opacity:.12;--background-activated:#000;--background-activated-opacity:.12;--background-hover:var(--ion-color-base);--background-hover-opacity:0.45;--color:var(--ion-color-base);--color-focused:var(--ion-color-base)}.sc-ion-buttons-ios-h.ion-color.sc-ion-buttons-ios-s .button-clear,.ion-color .sc-ion-buttons-ios-h.sc-ion-buttons-ios-s .button-clear{--color-activated:var(--ion-color-contrast);--color-focused:var(--ion-color-contrast)}.sc-ion-buttons-ios-h.ion-color.sc-ion-buttons-ios-s .button-outline,.ion-color .sc-ion-buttons-ios-h.sc-ion-buttons-ios-s .button-outline{--color-activated:var(--ion-color-base);--color-focused:var(--ion-color-contrast);--background-activated:var(--ion-color-contrast)}.sc-ion-buttons-ios-s .button-clear,.sc-ion-buttons-ios-s .button-outline{--background-activated:transparent;--background-focused:currentColor;--background-hover:transparent}.sc-ion-buttons-ios-s .button-solid:not(.ion-color){--background-focused:#000;--background-focused-opacity:.12;--background-activated:#000;--background-activated-opacity:.12}.sc-ion-buttons-ios-s ion-icon[slot=start]{margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;-webkit-margin-end:0.3em;margin-inline-end:0.3em;font-size:1.41em;line-height:0.67}.sc-ion-buttons-ios-s ion-icon[slot=end]{margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;-webkit-margin-start:0.4em;margin-inline-start:0.4em;font-size:1.41em;line-height:0.67}.sc-ion-buttons-ios-s ion-icon[slot=icon-only]{padding-left:0;padding-right:0;padding-top:0;padding-bottom:0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;font-size:1.65em;line-height:0.67}", md: ".sc-ion-buttons-md-h{display:-ms-flexbox;display:flex;-ms-flex-align:center;align-items:center;-webkit-transform:translateZ(0);transform:translateZ(0);z-index:99}.sc-ion-buttons-md-s ion-button{--padding-top:0;--padding-bottom:0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0}.sc-ion-buttons-md-s ion-button{--padding-top:3px;--padding-bottom:3px;--padding-start:8px;--padding-end:8px;--box-shadow:none;-webkit-margin-start:2px;margin-inline-start:2px;-webkit-margin-end:2px;margin-inline-end:2px;min-height:32px}.sc-ion-buttons-md-s .button-has-icon-only{--padding-top:0;--padding-bottom:0}.sc-ion-buttons-md-s ion-button:not(.button-round){--border-radius:2px}.sc-ion-buttons-md-h.ion-color.sc-ion-buttons-md-s .button,.ion-color .sc-ion-buttons-md-h.sc-ion-buttons-md-s .button{--color:initial;--color-focused:var(--ion-color-contrast);--color-hover:var(--ion-color-contrast);--background-activated:transparent;--background-focused:var(--ion-color-contrast);--background-hover:var(--ion-color-contrast)}.sc-ion-buttons-md-h.ion-color.sc-ion-buttons-md-s .button-solid,.ion-color .sc-ion-buttons-md-h.sc-ion-buttons-md-s .button-solid{--background:var(--ion-color-contrast);--background-activated:transparent;--background-focused:var(--ion-color-shade);--background-hover:var(--ion-color-base);--color:var(--ion-color-base);--color-focused:var(--ion-color-base);--color-hover:var(--ion-color-base)}.sc-ion-buttons-md-h.ion-color.sc-ion-buttons-md-s .button-outline,.ion-color .sc-ion-buttons-md-h.sc-ion-buttons-md-s .button-outline{--border-color:var(--ion-color-contrast)}.sc-ion-buttons-md-s .button-has-icon-only.button-clear{--padding-top:12px;--padding-end:12px;--padding-bottom:12px;--padding-start:12px;--border-radius:50%;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;width:3rem;height:3rem}.sc-ion-buttons-md-s .button{--background-hover:currentColor}.sc-ion-buttons-md-s .button-solid{--color:var(--ion-toolbar-background, var(--ion-background-color, #fff));--background:var(--ion-toolbar-color, var(--ion-text-color, #424242));--background-activated:transparent;--background-focused:currentColor}.sc-ion-buttons-md-s .button-outline{--color:initial;--background:transparent;--background-activated:transparent;--background-focused:currentColor;--background-hover:currentColor;--border-color:currentColor}.sc-ion-buttons-md-s .button-clear{--color:initial;--background:transparent;--background-activated:transparent;--background-focused:currentColor;--background-hover:currentColor}.sc-ion-buttons-md-s ion-icon[slot=start]{margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;-webkit-margin-end:0.3em;margin-inline-end:0.3em;font-size:1.4em}.sc-ion-buttons-md-s ion-icon[slot=end]{margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;-webkit-margin-start:0.4em;margin-inline-start:0.4em;font-size:1.4em}.sc-ion-buttons-md-s ion-icon[slot=icon-only]{padding-left:0;padding-right:0;padding-top:0;padding-bottom:0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0;font-size:1.8em}" };
    }
  }, [294, "ion-buttons", { collapse: [4] }]);
  function c6() {
    "undefined" != typeof customElements && ["ion-buttons"].forEach(((o5) => {
      "ion-buttons" === o5 && (customElements.get(re(o5)) || customElements.define(re(o5), a6));
    }));
  }

  // node_modules/@ionic/core/components/ion-buttons.js
  var r11 = c6;

  // node_modules/@ionic/core/css/core.css
  var core_default = ':root{--ion-color-primary: #0054e9;--ion-color-primary-rgb: 0, 84, 233;--ion-color-primary-contrast: #fff;--ion-color-primary-contrast-rgb: 255, 255, 255;--ion-color-primary-shade: #004acd;--ion-color-primary-tint: #1a65eb;--ion-color-secondary: #0163aa;--ion-color-secondary-rgb: 1, 99, 170;--ion-color-secondary-contrast: #fff;--ion-color-secondary-contrast-rgb: 255, 255, 255;--ion-color-secondary-shade: #015796;--ion-color-secondary-tint: #1a73b3;--ion-color-tertiary: #6030ff;--ion-color-tertiary-rgb: 96, 48, 255;--ion-color-tertiary-contrast: #fff;--ion-color-tertiary-contrast-rgb: 255, 255, 255;--ion-color-tertiary-shade: #542ae0;--ion-color-tertiary-tint: #7045ff;--ion-color-success: #2dd55b;--ion-color-success-rgb: 45, 213, 91;--ion-color-success-contrast: #000;--ion-color-success-contrast-rgb: 0, 0, 0;--ion-color-success-shade: #28bb50;--ion-color-success-tint: #42d96b;--ion-color-warning: #ffc409;--ion-color-warning-rgb: 255, 196, 9;--ion-color-warning-contrast: #000;--ion-color-warning-contrast-rgb: 0, 0, 0;--ion-color-warning-shade: #e0ac08;--ion-color-warning-tint: #ffca22;--ion-color-danger: #c5000f;--ion-color-danger-rgb: 197, 0, 15;--ion-color-danger-contrast: #fff;--ion-color-danger-contrast-rgb: 255, 255, 255;--ion-color-danger-shade: #ad000d;--ion-color-danger-tint: #cb1a27;--ion-color-light: #f4f5f8;--ion-color-light-rgb: 244, 245, 248;--ion-color-light-contrast: #000;--ion-color-light-contrast-rgb: 0, 0, 0;--ion-color-light-shade: #d7d8da;--ion-color-light-tint: #f5f6f9;--ion-color-medium: #636469;--ion-color-medium-rgb: 99, 100, 105;--ion-color-medium-contrast: #fff;--ion-color-medium-contrast-rgb: 255, 255, 255;--ion-color-medium-shade: #57585c;--ion-color-medium-tint: #737478;--ion-color-dark: #222428;--ion-color-dark-rgb: 34, 36, 40;--ion-color-dark-contrast: #fff;--ion-color-dark-contrast-rgb: 255, 255, 255;--ion-color-dark-shade: #1e2023;--ion-color-dark-tint: #383a3e}html.ios{--ion-default-font: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Roboto", sans-serif}html.md{--ion-default-font: "Roboto", "Helvetica Neue", sans-serif}html{--ion-dynamic-font: -apple-system-body;--ion-font-family: var(--ion-default-font)}body{background:var(--ion-background-color);color:var(--ion-text-color)}body.backdrop-no-scroll{overflow:hidden}html.ios ion-modal.modal-card ion-header ion-toolbar:first-of-type,html.ios ion-modal.modal-sheet ion-header ion-toolbar:first-of-type,html.ios ion-modal ion-footer ion-toolbar:first-of-type,html.ios ion-footer.modal-footer-moving ion-toolbar:first-of-type{padding-top:6px}html.ios ion-modal.modal-card ion-header ion-toolbar:last-of-type,html.ios ion-modal.modal-sheet ion-header ion-toolbar:last-of-type{padding-bottom:6px}html.ios ion-modal ion-toolbar,html.ios .modal-footer-moving ion-toolbar{padding-right:calc(var(--ion-safe-area-right) + 8px);padding-left:calc(var(--ion-safe-area-left) + 8px)}@media screen and (min-width: 768px){html.ios ion-modal.modal-card:first-of-type{--backdrop-opacity: 0.18}}ion-modal.modal-default.show-modal~ion-modal.modal-default{--backdrop-opacity: 0;--box-shadow: none}html.ios ion-modal.modal-card .ion-page{border-top-left-radius:var(--border-radius)}.ion-color-primary{--ion-color-base: var(--ion-color-primary, #0054e9) !important;--ion-color-base-rgb: var(--ion-color-primary-rgb, 0, 84, 233) !important;--ion-color-contrast: var(--ion-color-primary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-primary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-primary-shade, #004acd) !important;--ion-color-tint: var(--ion-color-primary-tint, #1a65eb) !important}.ion-color-secondary{--ion-color-base: var(--ion-color-secondary, #0163aa) !important;--ion-color-base-rgb: var(--ion-color-secondary-rgb, 1, 99, 170) !important;--ion-color-contrast: var(--ion-color-secondary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-secondary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-secondary-shade, #015796) !important;--ion-color-tint: var(--ion-color-secondary-tint, #1a73b3) !important}.ion-color-tertiary{--ion-color-base: var(--ion-color-tertiary, #6030ff) !important;--ion-color-base-rgb: var(--ion-color-tertiary-rgb, 96, 48, 255) !important;--ion-color-contrast: var(--ion-color-tertiary-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-tertiary-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-tertiary-shade, #542ae0) !important;--ion-color-tint: var(--ion-color-tertiary-tint, #7045ff) !important}.ion-color-success{--ion-color-base: var(--ion-color-success, #2dd55b) !important;--ion-color-base-rgb: var(--ion-color-success-rgb, 45, 213, 91) !important;--ion-color-contrast: var(--ion-color-success-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-success-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-success-shade, #28bb50) !important;--ion-color-tint: var(--ion-color-success-tint, #42d96b) !important}.ion-color-warning{--ion-color-base: var(--ion-color-warning, #ffc409) !important;--ion-color-base-rgb: var(--ion-color-warning-rgb, 255, 196, 9) !important;--ion-color-contrast: var(--ion-color-warning-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-warning-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-warning-shade, #e0ac08) !important;--ion-color-tint: var(--ion-color-warning-tint, #ffca22) !important}.ion-color-danger{--ion-color-base: var(--ion-color-danger, #c5000f) !important;--ion-color-base-rgb: var(--ion-color-danger-rgb, 197, 0, 15) !important;--ion-color-contrast: var(--ion-color-danger-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-danger-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-danger-shade, #ad000d) !important;--ion-color-tint: var(--ion-color-danger-tint, #cb1a27) !important}.ion-color-light{--ion-color-base: var(--ion-color-light, #f4f5f8) !important;--ion-color-base-rgb: var(--ion-color-light-rgb, 244, 245, 248) !important;--ion-color-contrast: var(--ion-color-light-contrast, #000) !important;--ion-color-contrast-rgb: var(--ion-color-light-contrast-rgb, 0, 0, 0) !important;--ion-color-shade: var(--ion-color-light-shade, #d7d8da) !important;--ion-color-tint: var(--ion-color-light-tint, #f5f6f9) !important}.ion-color-medium{--ion-color-base: var(--ion-color-medium, #636469) !important;--ion-color-base-rgb: var(--ion-color-medium-rgb, 99, 100, 105) !important;--ion-color-contrast: var(--ion-color-medium-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-medium-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-medium-shade, #57585c) !important;--ion-color-tint: var(--ion-color-medium-tint, #737478) !important}.ion-color-dark{--ion-color-base: var(--ion-color-dark, #222428) !important;--ion-color-base-rgb: var(--ion-color-dark-rgb, 34, 36, 40) !important;--ion-color-contrast: var(--ion-color-dark-contrast, #fff) !important;--ion-color-contrast-rgb: var(--ion-color-dark-contrast-rgb, 255, 255, 255) !important;--ion-color-shade: var(--ion-color-dark-shade, #1e2023) !important;--ion-color-tint: var(--ion-color-dark-tint, #383a3e) !important}.ion-page{left:0;right:0;top:0;bottom:0;display:flex;position:absolute;flex-direction:column;justify-content:space-between;contain:layout size style;z-index:0}.ion-page.ion-page-overlay-passthrough{pointer-events:none}ion-modal>.ion-page{position:relative;contain:layout style;min-height:0;height:100%}ion-modal ion-content.content-sizing ion-nav,ion-modal ion-content.content-sizing ion-nav>.ion-page{position:relative;contain:layout style;height:auto}ion-modal ion-content.content-sizing ion-nav{display:grid}ion-modal ion-content.content-sizing ion-nav>.ion-page{grid-row:1;grid-column:1}.split-pane-visible>.ion-page.split-pane-main{position:relative}ion-route,ion-route-redirect,ion-router,ion-select-option,ion-nav-controller,ion-menu-controller,ion-action-sheet-controller,ion-alert-controller,ion-loading-controller,ion-modal-controller,ion-picker-controller,ion-popover-controller,ion-toast-controller,.ion-page-hidden{display:none !important}.ion-page-invisible{opacity:0}.can-go-back>ion-header ion-back-button{display:block}html.plt-ios.plt-hybrid,html.plt-ios.plt-pwa{--ion-statusbar-padding: 20px}@supports(padding-top: 20px){html{--ion-safe-area-top: var(--ion-statusbar-padding)}}@supports(padding-top: env(safe-area-inset-top)){html{--ion-safe-area-top: var(--safe-area-inset-top, env(safe-area-inset-top));--ion-safe-area-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom));--ion-safe-area-left: var(--safe-area-inset-left, env(safe-area-inset-left));--ion-safe-area-right: var(--safe-area-inset-right, env(safe-area-inset-right))}}ion-card.ion-color .ion-inherit-color,ion-card-header.ion-color .ion-inherit-color{color:inherit}.menu-content{transform:translate3d(0,  0,  0)}.menu-content-open{cursor:pointer;touch-action:manipulation;pointer-events:none;overflow-y:hidden}.menu-content-open ion-content{--overflow: hidden}.menu-content-open .ion-content-scroll-host{overflow:hidden}.ios .menu-content-reveal{box-shadow:-8px 0 42px rgba(0,0,0,.08)}[dir=rtl].ios .menu-content-reveal{box-shadow:8px 0 42px rgba(0,0,0,.08)}.md .menu-content-reveal{box-shadow:4px 0px 16px rgba(0,0,0,.18)}.md .menu-content-push{box-shadow:4px 0px 16px rgba(0,0,0,.18)}ion-accordion-group.accordion-group-expand-inset>ion-accordion:first-of-type{border-top-left-radius:8px;border-top-right-radius:8px}ion-accordion-group.accordion-group-expand-inset>ion-accordion:last-of-type{border-bottom-left-radius:8px;border-bottom-right-radius:8px}ion-accordion-group>ion-accordion:last-of-type ion-item[slot=header]{--border-width: 0px}ion-accordion.accordion-animated>[slot=header] .ion-accordion-toggle-icon{transition:300ms transform cubic-bezier(0.25, 0.8, 0.5, 1)}@media(prefers-reduced-motion: reduce){ion-accordion .ion-accordion-toggle-icon{transition:none !important}}ion-accordion.accordion-expanding>[slot=header] .ion-accordion-toggle-icon,ion-accordion.accordion-expanded>[slot=header] .ion-accordion-toggle-icon{transform:rotate(180deg)}ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-previous ion-item[slot=header]{--border-width: 0px;--inner-border-width: 0px}ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-expanding:first-of-type,ion-accordion-group.accordion-group-expand-inset.md>ion-accordion.accordion-expanded:first-of-type{margin-top:0}ion-input input::-webkit-date-and-time-value{text-align:start}.ion-datetime-button-overlay{--width: fit-content;--height: fit-content}.ion-datetime-button-overlay ion-datetime.datetime-grid{width:320px;min-height:320px}[ion-last-focus],header[tabindex="-1"]:focus,[role=banner][tabindex="-1"]:focus,main[tabindex="-1"]:focus,[role=main][tabindex="-1"]:focus,h1[tabindex="-1"]:focus,[role=heading][aria-level="1"][tabindex="-1"]:focus{outline:none}.popover-viewport:has(>ion-content){overflow:hidden}@supports not selector(:has(> ion-content)){.popover-viewport{overflow:hidden}}/*# sourceMappingURL=core.css.map */\n';

  // node_modules/@ionic/core/css/palettes/dark.always.css
  var dark_always_default = ":root{--ion-color-primary: #4d8dff;--ion-color-primary-rgb: 77, 141, 255;--ion-color-primary-contrast: #000;--ion-color-primary-contrast-rgb: 0, 0, 0;--ion-color-primary-shade: #447ce0;--ion-color-primary-tint: #5f98ff;--ion-color-secondary: #46b1ff;--ion-color-secondary-rgb: 70, 177, 255;--ion-color-secondary-contrast: #000;--ion-color-secondary-contrast-rgb: 0, 0, 0;--ion-color-secondary-shade: #3e9ce0;--ion-color-secondary-tint: #59b9ff;--ion-color-tertiary: #8482fb;--ion-color-tertiary-rgb: 132, 130, 251;--ion-color-tertiary-contrast: #000;--ion-color-tertiary-contrast-rgb: 0, 0, 0;--ion-color-tertiary-shade: #7472dd;--ion-color-tertiary-tint: #908ffb;--ion-color-success: #2dd55b;--ion-color-success-rgb: 45, 213, 91;--ion-color-success-contrast: #000;--ion-color-success-contrast-rgb: 0, 0, 0;--ion-color-success-shade: #28bb50;--ion-color-success-tint: #42d96b;--ion-color-warning: #ffce31;--ion-color-warning-rgb: 255, 206, 49;--ion-color-warning-contrast: #000;--ion-color-warning-contrast-rgb: 0, 0, 0;--ion-color-warning-shade: #e0b52b;--ion-color-warning-tint: #ffd346;--ion-color-danger: #f24c58;--ion-color-danger-rgb: 242, 76, 88;--ion-color-danger-contrast: #000;--ion-color-danger-contrast-rgb: 0, 0, 0;--ion-color-danger-shade: #d5434d;--ion-color-danger-tint: #f35e69;--ion-color-light: #222428;--ion-color-light-rgb: 34, 36, 40;--ion-color-light-contrast: #fff;--ion-color-light-contrast-rgb: 255, 255, 255;--ion-color-light-shade: #1e2023;--ion-color-light-tint: #383a3e;--ion-color-medium: #989aa2;--ion-color-medium-rgb: 152, 154, 162;--ion-color-medium-contrast: #000;--ion-color-medium-contrast-rgb: 0, 0, 0;--ion-color-medium-shade: #86888f;--ion-color-medium-tint: #a2a4ab;--ion-color-dark: #f4f5f8;--ion-color-dark-rgb: 244, 245, 248;--ion-color-dark-contrast: #000;--ion-color-dark-contrast-rgb: 0, 0, 0;--ion-color-dark-shade: #d7d8da;--ion-color-dark-tint: #f5f6f9}:root.ios{--ion-background-color: #000000;--ion-background-color-rgb: 0, 0, 0;--ion-text-color: #ffffff;--ion-text-color-rgb: 255, 255, 255;--ion-background-color-step-50: #0d0d0d;--ion-background-color-step-100: #1a1a1a;--ion-background-color-step-150: #262626;--ion-background-color-step-200: #333333;--ion-background-color-step-250: #404040;--ion-background-color-step-300: #4d4d4d;--ion-background-color-step-350: #595959;--ion-background-color-step-400: #666666;--ion-background-color-step-450: #737373;--ion-background-color-step-500: #808080;--ion-background-color-step-550: #8c8c8c;--ion-background-color-step-600: #999999;--ion-background-color-step-650: #a6a6a6;--ion-background-color-step-700: #b3b3b3;--ion-background-color-step-750: #bfbfbf;--ion-background-color-step-800: #cccccc;--ion-background-color-step-850: #d9d9d9;--ion-background-color-step-900: #e6e6e6;--ion-background-color-step-950: #f2f2f2;--ion-text-color-step-50: #f2f2f2;--ion-text-color-step-100: #e6e6e6;--ion-text-color-step-150: #d9d9d9;--ion-text-color-step-200: #cccccc;--ion-text-color-step-250: #bfbfbf;--ion-text-color-step-300: #b3b3b3;--ion-text-color-step-350: #a6a6a6;--ion-text-color-step-400: #999999;--ion-text-color-step-450: #8c8c8c;--ion-text-color-step-500: #808080;--ion-text-color-step-550: #737373;--ion-text-color-step-600: #666666;--ion-text-color-step-650: #595959;--ion-text-color-step-700: #4d4d4d;--ion-text-color-step-750: #404040;--ion-text-color-step-800: #333333;--ion-text-color-step-850: #262626;--ion-text-color-step-900: #1a1a1a;--ion-text-color-step-950: #0d0d0d;--ion-item-background: #000000;--ion-tab-bar-background-focused: #252525;--ion-card-background: #1c1c1d}:root.ios ion-modal{--ion-background-color: var(--ion-color-step-100, var(--ion-background-color-step-100));--ion-toolbar-background: var(--ion-color-step-150, var(--ion-background-color-step-150));--ion-toolbar-border-color: var(--ion-color-step-250, var(--ion-background-color-step-250))}:root.md{--ion-background-color: #121212;--ion-background-color-rgb: 18, 18, 18;--ion-text-color: #ffffff;--ion-text-color-rgb: 255, 255, 255;--ion-background-color-step-50: #1e1e1e;--ion-background-color-step-100: #2a2a2a;--ion-background-color-step-150: #363636;--ion-background-color-step-200: #414141;--ion-background-color-step-250: #4d4d4d;--ion-background-color-step-300: #595959;--ion-background-color-step-350: #656565;--ion-background-color-step-400: #717171;--ion-background-color-step-450: #7d7d7d;--ion-background-color-step-500: #898989;--ion-background-color-step-550: #949494;--ion-background-color-step-600: #a0a0a0;--ion-background-color-step-650: #acacac;--ion-background-color-step-700: #b8b8b8;--ion-background-color-step-750: #c4c4c4;--ion-background-color-step-800: #d0d0d0;--ion-background-color-step-850: #dbdbdb;--ion-background-color-step-900: #e7e7e7;--ion-background-color-step-950: #f3f3f3;--ion-text-color-step-50: #f3f3f3;--ion-text-color-step-100: #e7e7e7;--ion-text-color-step-150: #dbdbdb;--ion-text-color-step-200: #d0d0d0;--ion-text-color-step-250: #c4c4c4;--ion-text-color-step-300: #b8b8b8;--ion-text-color-step-350: #acacac;--ion-text-color-step-400: #a0a0a0;--ion-text-color-step-450: #949494;--ion-text-color-step-500: #898989;--ion-text-color-step-550: #7d7d7d;--ion-text-color-step-600: #717171;--ion-text-color-step-650: #656565;--ion-text-color-step-700: #595959;--ion-text-color-step-750: #4d4d4d;--ion-text-color-step-800: #414141;--ion-text-color-step-850: #363636;--ion-text-color-step-900: #2a2a2a;--ion-text-color-step-950: #1e1e1e;--ion-item-background: #1e1e1e;--ion-toolbar-background: #1f1f1f;--ion-tab-bar-background: #1f1f1f;--ion-tab-bar-background-focused: #353535;--ion-card-background: #1e1e1e}/*# sourceMappingURL=dark.always.css.map */\n";

  // node_modules/@ionic/core/css/utils.bundle.css
  var utils_bundle_default = ".ion-no-padding{--padding-start: 0;--padding-end: 0;--padding-top: 0;--padding-bottom: 0;padding-left:0;padding-right:0;padding-top:0;padding-bottom:0}.ion-padding{--padding-start: var(--ion-padding, 16px);--padding-end: var(--ion-padding, 16px);--padding-top: var(--ion-padding, 16px);--padding-bottom: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-top{--padding-top: var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px)}.ion-padding-start{--padding-start: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px)}.ion-padding-end{--padding-end: var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px)}.ion-padding-bottom{--padding-bottom: var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-vertical{--padding-top: var(--ion-padding, 16px);--padding-bottom: var(--ion-padding, 16px);padding-top:var(--ion-padding, 16px);padding-bottom:var(--ion-padding, 16px)}.ion-padding-horizontal{--padding-start: var(--ion-padding, 16px);--padding-end: var(--ion-padding, 16px);-webkit-padding-start:var(--ion-padding, 16px);padding-inline-start:var(--ion-padding, 16px);-webkit-padding-end:var(--ion-padding, 16px);padding-inline-end:var(--ion-padding, 16px)}.ion-no-margin{--margin-start: 0;--margin-end: 0;--margin-top: 0;--margin-bottom: 0;margin-left:0;margin-right:0;margin-top:0;margin-bottom:0}.ion-margin{--margin-start: var(--ion-margin, 16px);--margin-end: var(--ion-margin, 16px);--margin-top: var(--ion-margin, 16px);--margin-bottom: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-top{--margin-top: var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px)}.ion-margin-start{--margin-start: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px)}.ion-margin-end{--margin-end: var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px)}.ion-margin-bottom{--margin-bottom: var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-vertical{--margin-top: var(--ion-margin, 16px);--margin-bottom: var(--ion-margin, 16px);margin-top:var(--ion-margin, 16px);margin-bottom:var(--ion-margin, 16px)}.ion-margin-horizontal{--margin-start: var(--ion-margin, 16px);--margin-end: var(--ion-margin, 16px);-webkit-margin-start:var(--ion-margin, 16px);margin-inline-start:var(--ion-margin, 16px);-webkit-margin-end:var(--ion-margin, 16px);margin-inline-end:var(--ion-margin, 16px)}.ion-float-left{float:left !important}.ion-float-right{float:right !important}.ion-float-start{float:left !important}[dir=rtl] .ion-float-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-start:dir(rtl){float:right !important}}.ion-float-end{float:right !important}[dir=rtl] .ion-float-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-end:dir(rtl){float:left !important}}@media(min-width: 576px){.ion-float-sm-left{float:left !important}.ion-float-sm-right{float:right !important}.ion-float-sm-start{float:left !important}[dir=rtl] .ion-float-sm-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-sm-start:dir(rtl){float:right !important}}.ion-float-sm-end{float:right !important}[dir=rtl] .ion-float-sm-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-sm-end:dir(rtl){float:left !important}}}@media(min-width: 768px){.ion-float-md-left{float:left !important}.ion-float-md-right{float:right !important}.ion-float-md-start{float:left !important}[dir=rtl] .ion-float-md-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-md-start:dir(rtl){float:right !important}}.ion-float-md-end{float:right !important}[dir=rtl] .ion-float-md-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-md-end:dir(rtl){float:left !important}}}@media(min-width: 992px){.ion-float-lg-left{float:left !important}.ion-float-lg-right{float:right !important}.ion-float-lg-start{float:left !important}[dir=rtl] .ion-float-lg-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-lg-start:dir(rtl){float:right !important}}.ion-float-lg-end{float:right !important}[dir=rtl] .ion-float-lg-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-lg-end:dir(rtl){float:left !important}}}@media(min-width: 1200px){.ion-float-xl-left{float:left !important}.ion-float-xl-right{float:right !important}.ion-float-xl-start{float:left !important}[dir=rtl] .ion-float-xl-start{float:right !important}@supports selector(:dir(rtl)){.ion-float-xl-start:dir(rtl){float:right !important}}.ion-float-xl-end{float:right !important}[dir=rtl] .ion-float-xl-end{float:left !important}@supports selector(:dir(rtl)){.ion-float-xl-end:dir(rtl){float:left !important}}}.ion-text-center{text-align:center !important}.ion-text-justify{text-align:justify !important}.ion-text-start{text-align:start !important}.ion-text-end{text-align:end !important}.ion-text-left{text-align:left !important}.ion-text-right{text-align:right !important}.ion-text-nowrap{white-space:nowrap !important}.ion-text-wrap{white-space:normal !important}@media(min-width: 576px){.ion-text-sm-center{text-align:center !important}.ion-text-sm-justify{text-align:justify !important}.ion-text-sm-start{text-align:start !important}.ion-text-sm-end{text-align:end !important}.ion-text-sm-left{text-align:left !important}.ion-text-sm-right{text-align:right !important}.ion-text-sm-nowrap{white-space:nowrap !important}.ion-text-sm-wrap{white-space:normal !important}}@media(min-width: 768px){.ion-text-md-center{text-align:center !important}.ion-text-md-justify{text-align:justify !important}.ion-text-md-start{text-align:start !important}.ion-text-md-end{text-align:end !important}.ion-text-md-left{text-align:left !important}.ion-text-md-right{text-align:right !important}.ion-text-md-nowrap{white-space:nowrap !important}.ion-text-md-wrap{white-space:normal !important}}@media(min-width: 992px){.ion-text-lg-center{text-align:center !important}.ion-text-lg-justify{text-align:justify !important}.ion-text-lg-start{text-align:start !important}.ion-text-lg-end{text-align:end !important}.ion-text-lg-left{text-align:left !important}.ion-text-lg-right{text-align:right !important}.ion-text-lg-nowrap{white-space:nowrap !important}.ion-text-lg-wrap{white-space:normal !important}}@media(min-width: 1200px){.ion-text-xl-center{text-align:center !important}.ion-text-xl-justify{text-align:justify !important}.ion-text-xl-start{text-align:start !important}.ion-text-xl-end{text-align:end !important}.ion-text-xl-left{text-align:left !important}.ion-text-xl-right{text-align:right !important}.ion-text-xl-nowrap{white-space:nowrap !important}.ion-text-xl-wrap{white-space:normal !important}}.ion-text-uppercase{text-transform:uppercase !important}.ion-text-lowercase{text-transform:lowercase !important}.ion-text-capitalize{text-transform:capitalize !important}@media(min-width: 576px){.ion-text-sm-uppercase{text-transform:uppercase !important}.ion-text-sm-lowercase{text-transform:lowercase !important}.ion-text-sm-capitalize{text-transform:capitalize !important}}@media(min-width: 768px){.ion-text-md-uppercase{text-transform:uppercase !important}.ion-text-md-lowercase{text-transform:lowercase !important}.ion-text-md-capitalize{text-transform:capitalize !important}}@media(min-width: 992px){.ion-text-lg-uppercase{text-transform:uppercase !important}.ion-text-lg-lowercase{text-transform:lowercase !important}.ion-text-lg-capitalize{text-transform:capitalize !important}}@media(min-width: 1200px){.ion-text-xl-uppercase{text-transform:uppercase !important}.ion-text-xl-lowercase{text-transform:lowercase !important}.ion-text-xl-capitalize{text-transform:capitalize !important}}.ion-align-content-start{align-content:flex-start !important}.ion-align-content-end{align-content:flex-end !important}.ion-align-content-center{align-content:center !important}.ion-align-content-between{align-content:space-between !important}.ion-align-content-around{align-content:space-around !important}.ion-align-content-stretch{align-content:stretch !important}@media(min-width: 576px){.ion-align-content-sm-start{align-content:flex-start !important}.ion-align-content-sm-end{align-content:flex-end !important}.ion-align-content-sm-center{align-content:center !important}.ion-align-content-sm-between{align-content:space-between !important}.ion-align-content-sm-around{align-content:space-around !important}.ion-align-content-sm-stretch{align-content:stretch !important}}@media(min-width: 768px){.ion-align-content-md-start{align-content:flex-start !important}.ion-align-content-md-end{align-content:flex-end !important}.ion-align-content-md-center{align-content:center !important}.ion-align-content-md-between{align-content:space-between !important}.ion-align-content-md-around{align-content:space-around !important}.ion-align-content-md-stretch{align-content:stretch !important}}@media(min-width: 992px){.ion-align-content-lg-start{align-content:flex-start !important}.ion-align-content-lg-end{align-content:flex-end !important}.ion-align-content-lg-center{align-content:center !important}.ion-align-content-lg-between{align-content:space-between !important}.ion-align-content-lg-around{align-content:space-around !important}.ion-align-content-lg-stretch{align-content:stretch !important}}@media(min-width: 1200px){.ion-align-content-xl-start{align-content:flex-start !important}.ion-align-content-xl-end{align-content:flex-end !important}.ion-align-content-xl-center{align-content:center !important}.ion-align-content-xl-between{align-content:space-between !important}.ion-align-content-xl-around{align-content:space-around !important}.ion-align-content-xl-stretch{align-content:stretch !important}}.ion-align-items-start{align-items:start !important}.ion-align-items-end{align-items:end !important}.ion-align-items-center{align-items:center !important}.ion-align-items-stretch{align-items:stretch !important}.ion-align-items-baseline{align-items:baseline !important}@media(min-width: 576px){.ion-align-items-sm-start{align-items:start !important}.ion-align-items-sm-end{align-items:end !important}.ion-align-items-sm-center{align-items:center !important}.ion-align-items-sm-stretch{align-items:stretch !important}.ion-align-items-sm-baseline{align-items:baseline !important}}@media(min-width: 768px){.ion-align-items-md-start{align-items:start !important}.ion-align-items-md-end{align-items:end !important}.ion-align-items-md-center{align-items:center !important}.ion-align-items-md-stretch{align-items:stretch !important}.ion-align-items-md-baseline{align-items:baseline !important}}@media(min-width: 992px){.ion-align-items-lg-start{align-items:start !important}.ion-align-items-lg-end{align-items:end !important}.ion-align-items-lg-center{align-items:center !important}.ion-align-items-lg-stretch{align-items:stretch !important}.ion-align-items-lg-baseline{align-items:baseline !important}}@media(min-width: 1200px){.ion-align-items-xl-start{align-items:start !important}.ion-align-items-xl-end{align-items:end !important}.ion-align-items-xl-center{align-items:center !important}.ion-align-items-xl-stretch{align-items:stretch !important}.ion-align-items-xl-baseline{align-items:baseline !important}}.ion-align-self-start{align-self:start !important}.ion-align-self-end{align-self:end !important}.ion-align-self-center{align-self:center !important}.ion-align-self-stretch{align-self:stretch !important}.ion-align-self-baseline{align-self:baseline !important}.ion-align-self-auto{align-self:auto !important}@media(min-width: 576px){.ion-align-self-sm-start{align-self:start !important}.ion-align-self-sm-end{align-self:end !important}.ion-align-self-sm-center{align-self:center !important}.ion-align-self-sm-stretch{align-self:stretch !important}.ion-align-self-sm-baseline{align-self:baseline !important}.ion-align-self-sm-auto{align-self:auto !important}}@media(min-width: 768px){.ion-align-self-md-start{align-self:start !important}.ion-align-self-md-end{align-self:end !important}.ion-align-self-md-center{align-self:center !important}.ion-align-self-md-stretch{align-self:stretch !important}.ion-align-self-md-baseline{align-self:baseline !important}.ion-align-self-md-auto{align-self:auto !important}}@media(min-width: 992px){.ion-align-self-lg-start{align-self:start !important}.ion-align-self-lg-end{align-self:end !important}.ion-align-self-lg-center{align-self:center !important}.ion-align-self-lg-stretch{align-self:stretch !important}.ion-align-self-lg-baseline{align-self:baseline !important}.ion-align-self-lg-auto{align-self:auto !important}}@media(min-width: 1200px){.ion-align-self-xl-start{align-self:start !important}.ion-align-self-xl-end{align-self:end !important}.ion-align-self-xl-center{align-self:center !important}.ion-align-self-xl-stretch{align-self:stretch !important}.ion-align-self-xl-baseline{align-self:baseline !important}.ion-align-self-xl-auto{align-self:auto !important}}.ion-justify-content-start{justify-content:flex-start !important}.ion-justify-content-end{justify-content:flex-end !important}.ion-justify-content-center{justify-content:center !important}.ion-justify-content-between{justify-content:space-between !important}.ion-justify-content-around{justify-content:space-around !important}.ion-justify-content-evenly{justify-content:space-evenly !important}@media(min-width: 576px){.ion-justify-content-sm-start{justify-content:flex-start !important}.ion-justify-content-sm-end{justify-content:flex-end !important}.ion-justify-content-sm-center{justify-content:center !important}.ion-justify-content-sm-between{justify-content:space-between !important}.ion-justify-content-sm-around{justify-content:space-around !important}.ion-justify-content-sm-evenly{justify-content:space-evenly !important}}@media(min-width: 768px){.ion-justify-content-md-start{justify-content:flex-start !important}.ion-justify-content-md-end{justify-content:flex-end !important}.ion-justify-content-md-center{justify-content:center !important}.ion-justify-content-md-between{justify-content:space-between !important}.ion-justify-content-md-around{justify-content:space-around !important}.ion-justify-content-md-evenly{justify-content:space-evenly !important}}@media(min-width: 992px){.ion-justify-content-lg-start{justify-content:flex-start !important}.ion-justify-content-lg-end{justify-content:flex-end !important}.ion-justify-content-lg-center{justify-content:center !important}.ion-justify-content-lg-between{justify-content:space-between !important}.ion-justify-content-lg-around{justify-content:space-around !important}.ion-justify-content-lg-evenly{justify-content:space-evenly !important}}@media(min-width: 1200px){.ion-justify-content-xl-start{justify-content:flex-start !important}.ion-justify-content-xl-end{justify-content:flex-end !important}.ion-justify-content-xl-center{justify-content:center !important}.ion-justify-content-xl-between{justify-content:space-between !important}.ion-justify-content-xl-around{justify-content:space-around !important}.ion-justify-content-xl-evenly{justify-content:space-evenly !important}}.ion-flex-row{flex-direction:row !important}.ion-flex-row-reverse{flex-direction:row-reverse !important}.ion-flex-column{flex-direction:column !important}.ion-flex-column-reverse{flex-direction:column-reverse !important}@media(min-width: 576px){.ion-flex-sm-row{flex-direction:row !important}.ion-flex-sm-row-reverse{flex-direction:row-reverse !important}.ion-flex-sm-column{flex-direction:column !important}.ion-flex-sm-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 768px){.ion-flex-md-row{flex-direction:row !important}.ion-flex-md-row-reverse{flex-direction:row-reverse !important}.ion-flex-md-column{flex-direction:column !important}.ion-flex-md-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 992px){.ion-flex-lg-row{flex-direction:row !important}.ion-flex-lg-row-reverse{flex-direction:row-reverse !important}.ion-flex-lg-column{flex-direction:column !important}.ion-flex-lg-column-reverse{flex-direction:column-reverse !important}}@media(min-width: 1200px){.ion-flex-xl-row{flex-direction:row !important}.ion-flex-xl-row-reverse{flex-direction:row-reverse !important}.ion-flex-xl-column{flex-direction:column !important}.ion-flex-xl-column-reverse{flex-direction:column-reverse !important}}.ion-wrap{flex-wrap:wrap !important}.ion-nowrap{flex-wrap:nowrap !important}.ion-wrap-reverse{flex-wrap:wrap-reverse !important}.ion-flex-wrap{flex-wrap:wrap !important}.ion-flex-nowrap{flex-wrap:nowrap !important}.ion-flex-wrap-reverse{flex-wrap:wrap-reverse !important}@media(min-width: 576px){.ion-flex-sm-wrap{flex-wrap:wrap !important}.ion-flex-sm-nowrap{flex-wrap:nowrap !important}.ion-flex-sm-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 768px){.ion-flex-md-wrap{flex-wrap:wrap !important}.ion-flex-md-nowrap{flex-wrap:nowrap !important}.ion-flex-md-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 992px){.ion-flex-lg-wrap{flex-wrap:wrap !important}.ion-flex-lg-nowrap{flex-wrap:nowrap !important}.ion-flex-lg-wrap-reverse{flex-wrap:wrap-reverse !important}}@media(min-width: 1200px){.ion-flex-xl-wrap{flex-wrap:wrap !important}.ion-flex-xl-nowrap{flex-wrap:nowrap !important}.ion-flex-xl-wrap-reverse{flex-wrap:wrap-reverse !important}}.ion-flex-1{flex:1 !important}.ion-flex-auto{flex:auto !important}.ion-flex-initial{flex:initial !important}.ion-flex-none{flex:none !important}@media(min-width: 576px){.ion-flex-sm-1{flex:1 !important}.ion-flex-sm-auto{flex:auto !important}.ion-flex-sm-initial{flex:initial !important}.ion-flex-sm-none{flex:none !important}}@media(min-width: 768px){.ion-flex-md-1{flex:1 !important}.ion-flex-md-auto{flex:auto !important}.ion-flex-md-initial{flex:initial !important}.ion-flex-md-none{flex:none !important}}@media(min-width: 992px){.ion-flex-lg-1{flex:1 !important}.ion-flex-lg-auto{flex:auto !important}.ion-flex-lg-initial{flex:initial !important}.ion-flex-lg-none{flex:none !important}}@media(min-width: 1200px){.ion-flex-xl-1{flex:1 !important}.ion-flex-xl-auto{flex:auto !important}.ion-flex-xl-initial{flex:initial !important}.ion-flex-xl-none{flex:none !important}}.ion-flex-grow-0{flex-grow:0 !important}.ion-flex-grow-1{flex-grow:1 !important}.ion-flex-shrink-0{flex-shrink:0 !important}.ion-flex-shrink-1{flex-shrink:1 !important}@media(min-width: 576px){.ion-flex-sm-grow-0{flex-grow:0 !important}.ion-flex-sm-grow-1{flex-grow:1 !important}.ion-flex-sm-shrink-0{flex-shrink:0 !important}.ion-flex-sm-shrink-1{flex-shrink:1 !important}}@media(min-width: 768px){.ion-flex-md-grow-0{flex-grow:0 !important}.ion-flex-md-grow-1{flex-grow:1 !important}.ion-flex-md-shrink-0{flex-shrink:0 !important}.ion-flex-md-shrink-1{flex-shrink:1 !important}}@media(min-width: 992px){.ion-flex-lg-grow-0{flex-grow:0 !important}.ion-flex-lg-grow-1{flex-grow:1 !important}.ion-flex-lg-shrink-0{flex-shrink:0 !important}.ion-flex-lg-shrink-1{flex-shrink:1 !important}}@media(min-width: 1200px){.ion-flex-xl-grow-0{flex-grow:0 !important}.ion-flex-xl-grow-1{flex-grow:1 !important}.ion-flex-xl-shrink-0{flex-shrink:0 !important}.ion-flex-xl-shrink-1{flex-shrink:1 !important}}.ion-order-first{order:-1 !important}.ion-order-0{order:0 !important}.ion-order-1{order:1 !important}.ion-order-2{order:2 !important}.ion-order-3{order:3 !important}.ion-order-4{order:4 !important}.ion-order-5{order:5 !important}.ion-order-6{order:6 !important}.ion-order-7{order:7 !important}.ion-order-8{order:8 !important}.ion-order-9{order:9 !important}.ion-order-10{order:10 !important}.ion-order-11{order:11 !important}.ion-order-12{order:12 !important}.ion-order-last{order:13 !important}@media(min-width: 576px){.ion-order-sm-first{order:-1 !important}.ion-order-sm-0{order:0 !important}.ion-order-sm-1{order:1 !important}.ion-order-sm-2{order:2 !important}.ion-order-sm-3{order:3 !important}.ion-order-sm-4{order:4 !important}.ion-order-sm-5{order:5 !important}.ion-order-sm-6{order:6 !important}.ion-order-sm-7{order:7 !important}.ion-order-sm-8{order:8 !important}.ion-order-sm-9{order:9 !important}.ion-order-sm-10{order:10 !important}.ion-order-sm-11{order:11 !important}.ion-order-sm-12{order:12 !important}.ion-order-sm-last{order:13 !important}}@media(min-width: 768px){.ion-order-md-first{order:-1 !important}.ion-order-md-0{order:0 !important}.ion-order-md-1{order:1 !important}.ion-order-md-2{order:2 !important}.ion-order-md-3{order:3 !important}.ion-order-md-4{order:4 !important}.ion-order-md-5{order:5 !important}.ion-order-md-6{order:6 !important}.ion-order-md-7{order:7 !important}.ion-order-md-8{order:8 !important}.ion-order-md-9{order:9 !important}.ion-order-md-10{order:10 !important}.ion-order-md-11{order:11 !important}.ion-order-md-12{order:12 !important}.ion-order-md-last{order:13 !important}}@media(min-width: 992px){.ion-order-lg-first{order:-1 !important}.ion-order-lg-0{order:0 !important}.ion-order-lg-1{order:1 !important}.ion-order-lg-2{order:2 !important}.ion-order-lg-3{order:3 !important}.ion-order-lg-4{order:4 !important}.ion-order-lg-5{order:5 !important}.ion-order-lg-6{order:6 !important}.ion-order-lg-7{order:7 !important}.ion-order-lg-8{order:8 !important}.ion-order-lg-9{order:9 !important}.ion-order-lg-10{order:10 !important}.ion-order-lg-11{order:11 !important}.ion-order-lg-12{order:12 !important}.ion-order-lg-last{order:13 !important}}@media(min-width: 1200px){.ion-order-xl-first{order:-1 !important}.ion-order-xl-0{order:0 !important}.ion-order-xl-1{order:1 !important}.ion-order-xl-2{order:2 !important}.ion-order-xl-3{order:3 !important}.ion-order-xl-4{order:4 !important}.ion-order-xl-5{order:5 !important}.ion-order-xl-6{order:6 !important}.ion-order-xl-7{order:7 !important}.ion-order-xl-8{order:8 !important}.ion-order-xl-9{order:9 !important}.ion-order-xl-10{order:10 !important}.ion-order-xl-11{order:11 !important}.ion-order-xl-12{order:12 !important}.ion-order-xl-last{order:13 !important}}.ion-hide{display:none !important}.ion-hide-up{display:none !important}.ion-hide-down{display:none !important}@media(min-width: 576px){.ion-hide-sm-up{display:none !important}}@media(max-width: 575.98px){.ion-hide-sm-down{display:none !important}}@media(min-width: 768px){.ion-hide-md-up{display:none !important}}@media(max-width: 767.98px){.ion-hide-md-down{display:none !important}}@media(min-width: 992px){.ion-hide-lg-up{display:none !important}}@media(max-width: 991.98px){.ion-hide-lg-down{display:none !important}}@media(min-width: 1200px){.ion-hide-xl-up{display:none !important}}@media(max-width: 1199.98px){.ion-hide-xl-down{display:none !important}}.ion-display-none{display:none !important}@media(min-width: 576px){.ion-display-sm-none{display:none !important}}@media(min-width: 768px){.ion-display-md-none{display:none !important}}@media(min-width: 992px){.ion-display-lg-none{display:none !important}}@media(min-width: 1200px){.ion-display-xl-none{display:none !important}}.ion-display-inline{display:inline !important}@media(min-width: 576px){.ion-display-sm-inline{display:inline !important}}@media(min-width: 768px){.ion-display-md-inline{display:inline !important}}@media(min-width: 992px){.ion-display-lg-inline{display:inline !important}}@media(min-width: 1200px){.ion-display-xl-inline{display:inline !important}}.ion-display-inline-block{display:inline-block !important}@media(min-width: 576px){.ion-display-sm-inline-block{display:inline-block !important}}@media(min-width: 768px){.ion-display-md-inline-block{display:inline-block !important}}@media(min-width: 992px){.ion-display-lg-inline-block{display:inline-block !important}}@media(min-width: 1200px){.ion-display-xl-inline-block{display:inline-block !important}}.ion-display-block{display:block !important}@media(min-width: 576px){.ion-display-sm-block{display:block !important}}@media(min-width: 768px){.ion-display-md-block{display:block !important}}@media(min-width: 992px){.ion-display-lg-block{display:block !important}}@media(min-width: 1200px){.ion-display-xl-block{display:block !important}}.ion-display-flex{display:flex !important}@media(min-width: 576px){.ion-display-sm-flex{display:flex !important}}@media(min-width: 768px){.ion-display-md-flex{display:flex !important}}@media(min-width: 992px){.ion-display-lg-flex{display:flex !important}}@media(min-width: 1200px){.ion-display-xl-flex{display:flex !important}}.ion-display-inline-flex{display:inline-flex !important}@media(min-width: 576px){.ion-display-sm-inline-flex{display:inline-flex !important}}@media(min-width: 768px){.ion-display-md-inline-flex{display:inline-flex !important}}@media(min-width: 992px){.ion-display-lg-inline-flex{display:inline-flex !important}}@media(min-width: 1200px){.ion-display-xl-inline-flex{display:inline-flex !important}}.ion-display-grid{display:grid !important}@media(min-width: 576px){.ion-display-sm-grid{display:grid !important}}@media(min-width: 768px){.ion-display-md-grid{display:grid !important}}@media(min-width: 992px){.ion-display-lg-grid{display:grid !important}}@media(min-width: 1200px){.ion-display-xl-grid{display:grid !important}}.ion-display-inline-grid{display:inline-grid !important}@media(min-width: 576px){.ion-display-sm-inline-grid{display:inline-grid !important}}@media(min-width: 768px){.ion-display-md-inline-grid{display:inline-grid !important}}@media(min-width: 992px){.ion-display-lg-inline-grid{display:inline-grid !important}}@media(min-width: 1200px){.ion-display-xl-inline-grid{display:inline-grid !important}}.ion-display-table{display:table !important}@media(min-width: 576px){.ion-display-sm-table{display:table !important}}@media(min-width: 768px){.ion-display-md-table{display:table !important}}@media(min-width: 992px){.ion-display-lg-table{display:table !important}}@media(min-width: 1200px){.ion-display-xl-table{display:table !important}}.ion-display-table-cell{display:table-cell !important}@media(min-width: 576px){.ion-display-sm-table-cell{display:table-cell !important}}@media(min-width: 768px){.ion-display-md-table-cell{display:table-cell !important}}@media(min-width: 992px){.ion-display-lg-table-cell{display:table-cell !important}}@media(min-width: 1200px){.ion-display-xl-table-cell{display:table-cell !important}}.ion-display-table-row{display:table-row !important}@media(min-width: 576px){.ion-display-sm-table-row{display:table-row !important}}@media(min-width: 768px){.ion-display-md-table-row{display:table-row !important}}@media(min-width: 992px){.ion-display-lg-table-row{display:table-row !important}}@media(min-width: 1200px){.ion-display-xl-table-row{display:table-row !important}}/*# sourceMappingURL=utils.bundle.css.map */\n";

  // src/ionic-shell.ts
  [k3, r8, r9, p5, r10, r11].forEach((f7) => f7());
  var style = document.createElement("style");
  style.id = "ionic-shell-css";
  style.textContent = core_default + dark_always_default + utils_bundle_default + `
  #ionic-shell{position:fixed;inset:0;z-index:40;background:var(--bg,#07070c);display:none;direction:rtl}
  #ionic-shell.on{display:block}
  #ionic-shell ion-content{--background:var(--bg,#07070c);--color:var(--tx,#efeef8)}
  #ionic-shell ion-toolbar{--background:var(--bg,#07070c);--color:var(--tx,#efeef8);
    --border-color:var(--bd,#252437);--min-height:52px;flex-direction:row-reverse}
  #ionic-shell ion-title{font:inherit;font-weight:700;font-size:16px;padding-inline:4px}
  #ionic-shell .iback{background:none;border:0;color:var(--tx,#efeef8);font:inherit;font-size:15px;
    display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:10px}
  #ionic-shell .iback:active{background:rgba(255,255,255,.07)}
  #ionic-shell .app-page{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px))}
  #ionic-shell .app-page .nm{font-size:19px}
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
      this.innerHTML = `<ion-header><ion-toolbar>
        <ion-buttons slot="start"><button class="iback" type="button">\u0631\u062C\u0648\u0639</button></ion-buttons>
        <ion-title>${title}</ion-title>
      </ion-toolbar></ion-header>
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
    depth++;
    if (depth === 1) nav.setRoot(el);
    else nav.push(el);
    return true;
  };
  window.__ionicPop = function() {
    if (depth <= 0) return false;
    depth--;
    titles.length = depth;
    if (depth === 0) {
      show(false);
      return true;
    }
    nav.pop();
    return true;
  };
  window.__ionicDepth = function() {
    return depth;
  };
  window.__ionicReady = true;
})();
