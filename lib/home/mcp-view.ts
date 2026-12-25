// The app's screen: one self-contained HTML page that speaks the MCP Apps protocol.
// The MCP server returns it as its ui:// resource and /mcp-view serves the same bytes
// to the frame on the homepage. Plain JavaScript, nothing loaded from outside.
//
// Everything that comes from the visitor or the server is written with textContent.
// Inside the template literal: no backticks, no dollar-brace, no backslashes.

export const VIEW_CSP =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

/** The frame height the screen asks for. The homepage reserves the same. */
export const VIEW_HEIGHT = 500;

const CSS = `
:root{color-scheme:light;--paper:#f2f4ec;--card:#fcfdf9;--ink:#0b0c09;--ink-2:#454a3e;--ink-3:#62685a;--line:rgba(11,12,9,.11);--line-2:rgba(11,12,9,.2);--lime:#bfe600;--ease:cubic-bezier(.22,1,.36,1)}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;height:${VIEW_HEIGHT}px;overflow:hidden;background:var(--paper)}
body{color:var(--ink);font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI Variable Text","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
h1,h2,p,ul,dl,dd,dt{margin:0;padding:0}ul{list-style:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:left;touch-action:manipulation;-webkit-user-select:none;user-select:none}
:focus{outline:none}
:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
h1:focus-visible,h2:focus-visible{outline:none}
.num{font-variant-numeric:tabular-nums}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#app{height:${VIEW_HEIGHT}px;display:flex;flex-direction:column}

.bar{flex:none;height:52px;padding:0 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line)}
.mark{flex:none;width:26px;height:26px;border-radius:7px;background:var(--ink);color:var(--paper);display:grid;place-items:center;font-size:14px;font-weight:700;line-height:1}
.name{flex:1;min-width:0;font-size:15px;font-weight:650;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.note{flex:none;font-size:13px;color:var(--ink-3)}

.body{flex:1;min-height:0;position:relative;overflow:hidden}
.list,.pane{position:absolute;inset:0;display:flex;flex-direction:column;transition:transform .32s var(--ease),opacity .2s,visibility 0s}
.pane{background:var(--card)}
[data-screen=list] .pane{transform:translateX(28px);opacity:0;visibility:hidden;transition-delay:0s,0s,.2s}
[data-screen=pane] .list{transform:translateX(-28px);opacity:0;visibility:hidden;transition-delay:0s,0s,.2s}

.head{flex:none;padding:12px 16px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px}
h1{font-size:20px;line-height:24px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[hidden]{display:none!important}
.sum{grid-column:1/-1;white-space:nowrap;font-size:13px;line-height:18px;color:var(--ink-3);margin-top:1px}
.sum b{font-weight:600;color:var(--ink)}
.sort{position:relative;height:44px;margin:-10px -8px -10px 0;padding:0 8px;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:550;color:var(--ink-2);white-space:nowrap}
.sort::before{content:"";position:absolute;inset:8px 0;border-radius:8px;background:var(--ink);opacity:0;transition:opacity .12s}
.sort svg{transition:transform .3s var(--ease)}
.sort[data-i="1"] svg{transform:rotateX(180deg)}
.tabs{flex:none;margin:6px 16px 4px;display:flex;background:rgba(11,12,9,.07);border-radius:11px}
.tab{flex:1 1 auto;height:44px;padding:4px 0 4px 4px;font-size:13px;font-weight:550;color:var(--ink-2)}
.tab:last-child{padding-right:4px}
.tab>span{height:36px;padding:0 6px;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;transition:background-color .15s}
.tab b{font-weight:550;color:var(--ink-2)}
.tab[aria-pressed=true]{color:var(--ink)}
.tab[aria-pressed=true]>span{background:var(--card);box-shadow:0 1px 2px rgba(11,12,9,.14)}
.tab:focus-visible{outline:none}.tab:focus-visible>span{outline:2px solid var(--ink);outline-offset:-1px}

.rows{flex:1;min-height:0;position:relative;padding:0 8px}
.rows li{height:65px;position:relative}
.rows li+li::before{content:"";position:absolute;top:0;left:8px;right:8px;height:1px;background:var(--line);transition:opacity .12s}
.row{position:relative;width:100%;height:65px;padding:0 8px;display:grid;grid-template-columns:minmax(0,1fr) 14px;align-items:center;column-gap:8px;border-radius:10px}
.row::before{content:"";position:absolute;inset:3px 0 2px;border-radius:10px;background:var(--ink);opacity:0;transition:opacity .12s}
.row>*{position:relative}
.row p{display:flex;justify-content:space-between;gap:12px;line-height:20px}
.row p>span:first-child{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row p>span:last-child{flex:none}
.row .a{font-weight:600;letter-spacing:-.008em}
.row .b{font-size:13px;line-height:18px;color:var(--ink-3)}
.row svg{color:var(--ink-3);transition:transform .2s var(--ease)}
.row .ok{display:inline-flex;align-items:center;gap:4px;color:var(--ink);font-weight:550}
.row .ok svg{display:block;color:inherit;transform:none}
.rows li.gone{position:absolute;left:8px;right:8px;pointer-events:none}
.rows li.gone::before{display:none}
.row:active::before{opacity:.09}
.row:focus-visible{outline-offset:-3px}
@media(hover:hover){.row:hover::before{opacity:.05}.row:active::before{opacity:.09}.row:hover svg{transform:translateX(2px)}.sort:hover::before{opacity:.06}.back:hover{background:rgba(11,12,9,.06)}.tab:hover{color:var(--ink)}}
.sort:active::before{opacity:.1}.back:active{background:rgba(11,12,9,.1)}

.blank{padding:44px 24px;text-align:center;color:var(--ink-3);font-size:14px;line-height:20px;text-wrap:balance}
.blank strong{display:block;color:var(--ink);font-size:16px;font-weight:650;letter-spacing:-.01em;margin-bottom:4px}
.blank .btn{margin:16px auto 0;width:auto;color:var(--ink)}

.in{flex:1;min-height:0;display:flex;flex-direction:column;padding:16px 16px 14px;animation:in .32s var(--ease) both}
.in.has-back{padding-top:4px}
@keyframes in{from{opacity:0;transform:translateX(10px)}}
.back{align-self:flex-start;height:44px;margin-left:-8px;padding:0 12px 0 6px;display:flex;align-items:center;gap:4px;font-size:14px;font-weight:550;color:var(--ink-2);border-radius:9px;max-width:100%}
.back span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
h2{font-size:22px;line-height:27px;font-weight:700;letter-spacing:-.022em}
.who{font-size:14px;line-height:19px;color:var(--ink-3);margin-top:2px}
.scroll{flex:1;min-height:0;overflow:auto;margin:0 -16px;padding:0 16px}
.fields{display:grid;grid-template-columns:1fr 1fr;column-gap:16px;margin-top:12px;border-bottom:1px solid var(--line)}
.fields div{padding:8px 0 9px;border-top:1px solid var(--line)}
dt{font-size:13px;line-height:17px;color:var(--ink-3)}
.fields dd{font-size:15px;line-height:20px;font-weight:600;letter-spacing:-.005em}
.hist{padding-top:10px}
.hist li{position:relative;display:grid;grid-template-columns:88px minmax(0,1fr);column-gap:32px;font-size:13px;line-height:18px;padding:4px 0}
.hist li::before,.hist li:not(:last-child)::after{content:"";position:absolute;left:101px}
.hist li::before{top:10px;width:7px;height:7px;border-radius:50%;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--ink-3)}
.hist li:last-child::before{background:var(--ink);box-shadow:none}
.hist li:not(:last-child)::after{left:104px;width:1px;top:18px;bottom:-9px;background:var(--line-2)}
.hist span:first-child{color:var(--ink-3)}
.hist span:last-child{color:var(--ink-2)}
.hist li:last-child span:last-child{color:var(--ink);font-weight:550}

.foot{flex:none;padding-top:10px;display:flex;align-items:center;gap:12px}
.btn{width:100%;min-height:48px;padding:0 20px;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:9px;font-size:16px;font-weight:650;letter-spacing:-.01em;white-space:nowrap;transition:transform .16s var(--ease),background-color .15s}
.btn:active{transform:scale(.98)}
.main{background:var(--lime)}
.main[aria-disabled=true]{cursor:default;transform:none}
.main.yes,.main.yes:hover{background:var(--ink);color:var(--paper)}
.main.yes svg{animation:pop .3s var(--ease) both}.yes path,.tick path{stroke-dasharray:24;animation:draw .3s .08s var(--ease) both}
.plain{box-shadow:inset 0 0 0 1.5px var(--line-2)}
.plain span{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media(hover:hover){.main:hover{background:#b2d700}.plain:hover{background:rgba(11,12,9,.05)}}
.spin{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(11,12,9,.25);border-top-color:var(--ink);animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(1turn)}}
.oops{flex:none;padding-top:10px;font-size:14px;line-height:19px;color:#9a3412;font-weight:550}

.mail{flex:1;min-height:0;margin-top:8px;display:flex;flex-direction:column;border:1px solid var(--line-2);border-radius:12px;background:#fff;overflow:hidden;transition:border-color .15s,box-shadow .15s}
.mail:focus-within{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}
.mail dl{flex:none;padding:0 12px}
.mail dl div{display:flex;gap:10px;padding:7px 0 6px;border-bottom:1px solid var(--line);font-size:14px;line-height:19px}
.mail dt{flex:none;width:52px;font-size:14px;line-height:19px}
.mail dd{min-width:0;font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
textarea{flex:1;min-height:0;width:100%;resize:none;border:0;background:none;padding:8px 12px 6px;font-family:inherit;font-size:16px;line-height:21px;color:var(--ink);letter-spacing:-.006em}
textarea:focus-visible{outline:none}

.done{flex:1;min-height:0;display:flex;flex-direction:column;padding-top:8px}
.top{display:flex;align-items:center;gap:14px}
.top>div:last-child{min-width:0}
.tick{flex:none;width:44px;height:44px;border-radius:50%;background:var(--ink);color:var(--paper);display:grid;place-items:center;animation:pop .36s var(--ease) both}
.landing .tick,.landing .tick path{animation:none}
.landing .words,.landing .copy,.landing .audit,.landing .foot,.landing .back{animation:rise .3s .03s var(--ease) both}
.landing .copy{animation-delay:.07s}.landing .audit{animation-delay:.11s}.landing .foot{animation-delay:.15s}
@keyframes rise{from{opacity:0;transform:translateY(6px)}}
@keyframes pop{from{transform:scale(.6);opacity:0}}
@keyframes draw{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}
.copy{margin-top:16px;padding:12px 14px;border-radius:12px;background:var(--paper)}
.copy p{font-size:14px;line-height:20px;color:var(--ink-2);white-space:pre-line;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:9;overflow-wrap:anywhere}
.audit{margin-top:12px;font-size:14px;line-height:20px;color:var(--ink-2);text-wrap:pretty}

.sk{display:block;border-radius:6px;background:rgba(11,12,9,.09);animation:sk 1.1s ease-in-out infinite alternate}
@keyframes sk{from{opacity:.55}}
.sk-row{height:65px;padding:14px 8px;display:flex;flex-direction:column;gap:8px}
.sk-row span:first-child{width:62%;height:15px}.sk-row span:last-child{width:38%;height:11px}

@media(min-width:600px){
.body{display:grid;grid-template-columns:minmax(0,47fr) minmax(0,53fr)}
.list,.pane,[data-screen=list] .pane,[data-screen=pane] .list{position:static;transform:none;opacity:1;visibility:visible;min-height:0}
.pane{border-left:1px solid var(--line);overflow:hidden}
.row>svg{display:none}.row{grid-template-columns:minmax(0,1fr)}
.rows li:has([aria-current=true])::before,.rows li:has([aria-current=true])+li::before{opacity:0}
.row[aria-current=true]::before{background:var(--card);opacity:1;box-shadow:0 1px 2px rgba(11,12,9,.16)}
.in{padding:20px 22px 20px}
.in.has-back{padding-top:8px}
.only-narrow{display:none}
.scroll{margin:0 -22px;padding:0 22px}
textarea{font-size:15px;line-height:22px}
.foot .btn{width:auto;min-height:46px;padding:0 22px}
.scroll{flex:0 1 auto}
.copy p{-webkit-line-clamp:11}
.fields{margin-top:14px}.fields div{padding:11px 0 12px}.hist{padding-top:12px}.done{padding-top:14px}
}
@media(min-width:600px) and (max-width:759px){h1{font-size:19px}.mail-hint{display:none}.row .a{font-size:14px}.in{padding:16px 18px}.in.has-back{padding-top:4px}.scroll{margin:0 -18px;padding:0 18px}.fields div{padding:9px 0 10px}textarea{line-height:20px}}
@media(min-width:760px){.hist li{grid-template-columns:96px minmax(0,1fr);column-gap:36px;font-size:14px;line-height:20px;padding:7px 0}.hist li::before{left:111px;top:14px}.hist li:not(:last-child)::after{left:114px;top:23px;bottom:-12px}}
@media(max-width:345px){.mail-hint{display:none}.copy p{-webkit-line-clamp:8}.hist li{grid-template-columns:84px minmax(0,1fr);column-gap:10px}.hist li::before,.hist li:not(:last-child)::after{display:none}.tab{font-size:12.5px}.tab>span{padding:0 4px;gap:4px}}
@media(max-width:315px){.row p{gap:8px}.row .a{font-size:14px}}
.alone{padding:24px 16px;font-size:16px;line-height:24px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition-duration:.01ms!important;transition-delay:0s!important}}
`;

const JS = `
(function () {
  "use strict";
  var HEIGHT = ${VIEW_HEIGHT};
  var host = window.parent;
  var $ = function (id) { return document.getElementById(id); };
  // Opened on its own in a tab there is no chat to talk to.
  function alone() {
    var p = document.createElement("p");
    p.className = "alone";
    p.textContent = "This screen runs inside a chat, so there is nothing to see here on its own.";
    $("app").replaceChildren(p);
  }
  if (host === window) return alone();
  var wide = window.matchMedia("(min-width:600px)");
  var calm = window.matchMedia("(prefers-reduced-motion:reduce)");

  /* ---------- protocol ---------- */
  var pending = new Map();
  var nextId = 1;
  function post(m) { m.jsonrpc = "2.0"; host.postMessage(m, "*"); }
  function notify(method, params) { post({ method: method, params: params || {} }); }
  function request(method, params) {
    return new Promise(function (resolve, reject) {
      var id = nextId++;
      pending.set(id, { resolve: resolve, reject: reject });
      post({ id: id, method: method, params: params });
    });
  }
  function callTool(name, args) {
    return request("tools/call", { name: name, arguments: args }).then(function (r) {
      if (!r || r.isError || !r.structuredContent) throw new Error("The call failed");
      return r.structuredContent;
    });
  }
  function reportSize() {
    notify("ui/notifications/size-changed", { width: Math.ceil(window.innerWidth), height: HEIGHT });
  }

  /* ---------- state ---------- */
  var product = "";
  var kind = null;
  var data = null;        // the list_attention result for this kind
  var failed = false;
  var tab = "all";        // all | hot | done
  var sort = 0;
  var openId = null;
  var painted = false;    // the host already shows these rows, so they need no entrance
  var shownTotal = null;  // the figure in the header, so a change can count to its new value
  var memory = {};        // per kind, per record: what was opened, written, approved

  function mem(id) {
    var k = memory[kind] || (memory[kind] = {});
    return k[id] || (k[id] = { step: "detail", detail: null, draft: null, text: "", receipt: null, busy: false, error: false });
  }
  function find(id) {
    return data ? data.records.find(function (r) { return r.id === id; }) || null : null;
  }
  function isDone(r) { return !!mem(r.id).receipt; }

  /* ---------- small DOM helpers: text only, never markup ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === "on") for (var ev in attrs.on) el.addEventListener(ev, attrs.on[ev]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) el.append(arguments[i]);
    return el;
  }
  function icon(d, size, width) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", size); s.setAttribute("height", size);
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", width || 2);
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", d); s.append(p); return s;
  }
  var CHEVRON = "M9 5l7 7-7 7", BACK = "M15 5l-7 7 7 7", TICK = "M5 12.5l4.5 4.5L19 7.5";
  function say(t) { $("live").textContent = ""; setTimeout(function () { $("live").textContent = t; }, 40); }
  function focus(el) { if (el) el.focus({ preventScroll: true }); }

  /* ---------- title bar ---------- */
  function setProduct(name) {
    product = name;
    var shown = String(name || "").trim() || "Your product";
    $("name").textContent = shown;
    $("mark").textContent = (Array.from(shown)[0] || "").toUpperCase();
    document.title = shown;
    fitName();
  }

  // A long name on a small phone matters more than the note next to it.
  function fitName() {
    $("note").hidden = false;
    $("note").hidden = $("name").scrollWidth > $("name").clientWidth;
  }
  window.addEventListener("resize", fitName);

  /* ---------- list ---------- */
  function openOnes() { return data.records.filter(function (r) { return !isDone(r); }); }
  function visible() {
    var s = data.sorts[sort];
    var rows = tab === "done" ? data.records.filter(isDone) : openOnes();
    if (tab === "hot") rows = rows.filter(function (r) { return r.hot; });
    return rows.sort(function (a, b) { return (a[s.by] - b[s.by]) * s.dir; });
  }

  function total() { return openOnes().reduce(function (n, r) { return n + r.amount; }, 0); }
  function drawSum() {
    var n = openOnes().length, to = total(), from = shownTotal, b = h("b", {});
    shownTotal = to;
    if (!n) { $("sum").textContent = "All done"; return; }
    var print = function (v) { b.textContent = data.total.prefix + Math.round(v).toLocaleString("en-US"); };
    $("sum").replaceChildren(n + " " + (n === 1 ? data.noun.one : data.noun.many) + ", ", b, to === 1 ? data.total.one : data.total.suffix);
    print(to);
    if (from === null || from === to || calm.matches) return;
    var t0 = performance.now();
    (function step(t) {
      if (!b.isConnected) return;
      var p = Math.min(1, Math.max(0, (t - t0) / 420));
      print(to + (from - to) * Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function drawList(approvedId) {
    var box = $("rows");
    if (!data) {
      shownTotal = null;
      $("sort").hidden = true;
      $("tabs").style.visibility = "hidden";
      box.textContent = "";
      if (failed) {
        $("title").textContent = $("sum").textContent = "";
        box.append(h("div", { class: "blank" }, h("strong", {}, "Couldn't load this"), "The connection dropped.", h("button", { class: "btn plain", type: "button", on: { click: reload } }, "Try again")));
      } else {
        $("title").textContent = "Loading";
        $("sum").textContent = "One moment";
        for (var i = 0; i < 5; i++) box.append(h("div", { class: "sk-row", "aria-hidden": "true" }, h("span", { class: "sk" }), h("span", { class: "sk" })));
      }
      return;
    }
    var left = openOnes();
    $("title").textContent = data.heading;
    drawSum();
    $("sort").hidden = false;
    $("sort").dataset.i = sort;
    $("sort-label").textContent = data.sorts[sort].label;
    $("tabs").style.visibility = "";
    var counts = { all: left.length, hot: left.filter(function (r) { return r.hot; }).length, done: data.records.length - left.length };
    var labels = { all: "All", hot: data.hotLabel, done: "Done" };
    Object.keys(counts).forEach(function (t) {
      var b = $("tab-" + t);
      b.setAttribute("aria-pressed", String(tab === t));
      b.firstElementChild.replaceChildren(labels[t], h("b", { class: "num" }, String(counts[t])));
    });

    // Rows keep their element, so a new order can slide into place.
    var before = {}, keep = {};
    box.querySelectorAll("li:not(.gone)").forEach(function (li) { before[li.dataset.id] = li.getBoundingClientRect().top; keep[li.dataset.id] = li; });
    var fresh = !Object.keys(keep).length && !box.querySelector(".blank") && !painted;
    var rows = visible(), leaving = approvedId && tab !== "done" ? keep[approvedId] : null;
    if (leaving) delete keep[approvedId];
    if (!rows.length) {
      var none = tab === "done"
        ? ["Nothing approved yet", data.emptyDone]
        : tab === "hot" && left.length
          ? ["None left here", "The other " + data.noun.many + " are under All."]
          : ["You're all caught up", "Every " + data.noun.one + " has been approved."];
      box.replaceChildren(h("div", { class: "blank" }, h("strong", {}, none[0]), none[1]));
      if (leaving) sweep(box, leaving, before[approvedId]);
      return;
    }
    var ul = h("ul", { "aria-label": data.heading });
    rows.forEach(function (r) { ul.append(keep[r.id] || makeRow(r)); });
    box.replaceChildren(ul);
    if (leaving) sweep(box, leaving, before[approvedId]);
    ul.querySelectorAll("li").forEach(function (li, i) {
      li.firstElementChild.setAttribute("aria-current", String(li.dataset.id === openId));
      var was = before[li.dataset.id];
      if (calm.matches || !li.animate) return;
      if (fresh) li.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: i * 40, fill: "backwards", easing: "cubic-bezier(.22,1,.36,1)" });
      if (was === undefined) return;
      var dy = was - li.getBoundingClientRect().top;
      if (dy) li.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], { duration: 300, delay: leaving ? 130 : 0, fill: "backwards", easing: "cubic-bezier(.22,1,.36,1)" });
    });
  }

  // An approved row slides out to the right while the rest close the gap.
  function sweep(box, li, top) {
    if (calm.matches || !li.animate) return;
    var ghost = li.cloneNode(true);
    ghost.classList.add("gone");
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    ghost.style.top = top - box.getBoundingClientRect().top + "px";
    box.append(ghost);
    ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(24px)" }], { duration: 220, easing: "ease-in", fill: "forwards" }).onfinish = function () { ghost.remove(); };
  }
  function approvedMark() { return h("span", { class: "ok" }, icon(TICK, 13, 3), "Approved"); }

  function makeRow(r) {
    var btn = h("button", { class: "row", type: "button", on: { click: function () { open(r.id); } } },
      h("span", {},
        h("p", { class: "a" }, h("span", {}, r.title), h("span", { class: "num" }, r.main)),
        h("p", { class: "b" }, h("span", {}, r.sub), isDone(r) ? approvedMark() : h("span", { class: "num" }, r.side))),
      icon(CHEVRON, 14, 2.4));
    var li = h("li", {}, btn);
    li.dataset.id = r.id;
    return li;
  }

  /* ---------- pane: detail, draft, receipt ---------- */
  function setScreen(s) {
    $("app").dataset.screen = s;
    $("list").inert = !wide.matches && s === "pane";
    $("pane").inert = !wide.matches && s === "list";
  }

  function backButton(label, narrowOnly, go) {
    return h("button", { class: "back" + (narrowOnly ? " only-narrow" : ""), type: "button", on: { click: go } }, icon(BACK, 18, 2.2), h("span", {}, label));
  }
  function mainButton(label, busyLabel, busy, go) {
    var b = h("button", { class: "btn main", id: "main", type: "button", "aria-disabled": busy ? "true" : null, on: { click: function () { if (!busy) go(); } } });
    if (busy) b.append(h("span", { class: "spin", "aria-hidden": "true" }));
    b.append(h("span", {}, busy ? busyLabel : label));
    return b;
  }
  function lines(list) {
    var dl = h("dl", {});
    list.forEach(function (l) { dl.append(h("div", {}, h("dt", {}, l.label), h("dd", {}, l.value))); });
    return dl;
  }

  function drawPane(still) {
    var pane = $("pane"), r = find(openId);
    if (!r) {
      pane.replaceChildren(data ? h("div", { class: "blank" }, h("strong", {}, "Nothing open"), "Pick one from the list.") : h("div", { class: "in", "aria-hidden": "true" },
        h("span", { class: "sk", style: "width:58%;height:24px" }), h("span", { class: "sk", style: "width:40%;height:14px;margin-top:10px" }), h("span", { class: "sk", style: "width:100%;height:112px;margin-top:20px" })));
      if (failed) pane.replaceChildren();
      return;
    }
    var m = mem(r.id), a = data.action, el;
    var oops = m.error ? h("p", { class: "oops", role: "alert" }, "That didn't go through. Please try again.") : null;

    if (m.step === "receipt") {
      var next = visibleOpenAfter(r.id);
      el = h("div", { class: "in has-back" },
        backButton(data.heading, true, toList),
        h("div", { class: "done" },
          h("div", { class: "top" }, h("div", { class: "tick" }, icon(TICK, 22, 2.6)), h("div", { class: "words" },
            h("h2", { tabindex: "-1", id: "h" }, m.receipt.title),
            h("p", { class: "who" }, r.title + ", to " + m.draft.lines[0].value))),
          h("div", { class: "copy" }, h("p", {}, m.text.trim())),
          h("p", { class: "audit" }, m.receipt.audit)),
        h("div", { class: "foot" }, next
          ? h("button", { class: "btn plain", type: "button", on: { click: function () { open(next.id); } } }, h("span", {}, "Next: " + next.title))
          : h("button", { class: "btn plain only-narrow", type: "button", on: { click: toList } }, "Back to the list")));
    } else if (m.step === "draft") {
      var area = h("textarea", { "aria-label": a.bodyLabel, maxlength: "1200", spellcheck: "false", on: { input: function () { m.text = area.value; } } });
      area.value = m.text;
      el = h("div", { class: "in has-back" },
        backButton(r.title, false, function () { m.step = m.receipt ? "receipt" : "detail"; m.error = false; drawPane(); focus($("h")); }),
        h("h2", { tabindex: "-1", id: "h" }, a.title),
        h("p", { class: "who mail-hint" }, "Change any word. You have the last say."),
        h("div", { class: "mail" }, lines(m.draft.lines), area),
        oops,
        h("div", { class: "foot" }, mainButton(a.approve, "Approving", m.busy, function () { approve(r); })));
    } else {
      var rest;
      if (m.detail) {
        var f = h("dl", { class: "fields" }), hist = h("ul", { class: "hist", "aria-label": "What happened" });
        m.detail.fields.forEach(function (x) { f.append(h("div", {}, h("dt", {}, x.label), h("dd", { class: "num" }, x.value))); });
        m.detail.history.forEach(function (x) { hist.append(h("li", {}, h("span", {}, x.when), h("span", {}, x.what))); });
        rest = h("div", { class: "scroll" }, f, hist);
      } else if (m.error) {
        rest = h("div", { class: "scroll" }, h("div", { class: "blank" }, h("strong", {}, "Couldn't open this"), "The connection dropped.", h("button", { class: "btn plain", type: "button", on: { click: function () { loadDetail(r); } } }, "Try again")));
      } else {
        rest = h("div", { class: "scroll", "aria-hidden": "true" }, h("span", { class: "sk", style: "height:112px;margin-top:16px" }), h("span", { class: "sk", style: "height:14px;margin-top:18px" }), h("span", { class: "sk", style: "height:14px;margin-top:10px;width:80%" }));
      }
      el = h("div", { class: "in has-back" + (wide.matches ? " flat" : "") },
        backButton(data.heading, true, toList),
        h("h2", { tabindex: "-1", id: "h" }, r.title),
        h("p", { class: "who" }, m.detail ? m.detail.who : r.sub),
        rest,
        m.detail ? oops : null,
        m.detail ? h("div", { class: "foot" }, m.draft
          ? mainButton("Open your draft", "", false, function () { m.step = "draft"; drawPane(); focus($("h")); })
          : mainButton(a.label, a.busy, m.busy, function () { draft(r); })) : null);
      if (wide.matches) el.classList.remove("has-back");
    }
    if (still) el.style.animation = "none";
    pane.replaceChildren(el);
  }

  function visibleOpenAfter(id) {
    var s = data.sorts[sort];
    return openOnes().filter(function (r) { return r.id !== id; }).sort(function (a, b) { return (a[s.by] - b[s.by]) * s.dir; })[0] || null;
  }

  /* ---------- actions ---------- */
  function open(id) {
    openId = id;
    drawList();
    loadDetail(find(id));
    setScreen("pane");
    focus($("h"));
  }
  function toList() {
    var id = openId;
    setScreen("list");
    drawList();
    var li = $("rows").querySelector('li[data-id="' + id + '"]');
    focus(li ? li.firstElementChild : $("title"));
  }
  // A reply can arrive after the visitor moved on. Redraw only what is still on screen.
  function guard(r) {
    var k = kind;
    return function () { return kind === k && openId === r.id; };
  }
  function redraw(still) {
    var had = $("pane").contains(document.activeElement);
    drawPane(still);
    if (had) focus($("h"));
  }
  // Always asks the server. What was read before is on screen meanwhile and stays if the call fails.
  function loadDetail(r) {
    var m = mem(r.id), here = guard(r);
    m.error = false;
    drawPane();
    callTool("get_record", { kind: kind, id: r.id }).then(function (s) {
      var first = !m.detail;
      m.detail = s.record;
      if (first && here()) redraw(true);
    }, function () {
      if (m.detail) return;
      m.error = true;
      if (here()) redraw(true);
    });
  }
  function draft(r) {
    var m = mem(r.id), here = guard(r);
    m.busy = true; m.error = false;
    drawPane(true); focus($("main"));
    say(data.action.busy);
    callTool("draft_action", { kind: kind, id: r.id }).then(function (s) {
      m.busy = false; m.draft = s.draft; m.text = s.draft.body; m.did = s.did; m.step = "draft"; m.readyAt = Date.now();
      if (here()) { redraw(); say(data.action.title + " ready. You can edit it."); }
    }, function () {
      m.busy = false; m.error = true;
      if (here()) { drawPane(true); focus($("main")); }
    });
  }
  function approve(r) {
    var m = mem(r.id), here = guard(r), k = kind, area = $("pane").querySelector("textarea");
    // The Approve button lands where Draft was. The second half of a double tap must not approve an unread draft.
    if (Date.now() - m.readyAt < 700) return;
    if (!m.text.trim()) { focus(area); say("Write something first."); return; }
    m.busy = true; m.error = false;
    var edited = m.text !== m.draft.body;
    drawPane(true); focus($("main"));
    $("pane").querySelector("textarea").readOnly = true;
    callTool("approve_action", { kind: k, id: r.id, draftId: m.draft.id, edited: edited }).then(function (s) {
      m.busy = false; m.receipt = s.receipt; m.step = "receipt";
      celebrate(r, k, here, s.receipt);
      // Tell the chat: first quietly for the model, then as the visitor's own message.
      var fact = "The person approved " + s.did + (edited ? " after editing it" : "") + ". Sample data, nothing was saved.";
      request("ui/update-model-context", { content: [{ type: "text", text: fact }] }).catch(function () {});
      request("ui/message", { role: "user", content: [{ type: "text", text: "I approved " + s.did + "." }] }).catch(function () {});
    }, function () {
      m.busy = false; m.error = true;
      if (here()) { drawPane(true); focus($("main")); }
    });
  }
  // The button turns into the tick, the tick becomes the receipt, and the row leaves the list.
  function celebrate(r, k, here, receipt) {
    var b = here() && !calm.matches ? $("main") : null;
    var finish = function () {
      var from = b && b.isConnected ? b.querySelector("svg").getBoundingClientRect() : null;
      if (kind === k && data) drawList(r.id);
      if (!here()) return;
      redraw(!!from);
      say(receipt.title + ". " + receipt.audit);
      var tick = $("pane").querySelector(".tick");
      if (!from || !tick || !tick.animate) return;
      var to = tick.getBoundingClientRect();
      tick.closest(".in").classList.add("landing");
      tick.animate([
        { transform: "translate(" + (from.left + from.width / 2 - to.left - to.width / 2) + "px," + (from.top + from.height / 2 - to.top - to.height / 2) + "px) scale(.8)" },
        { transform: "none" }
      ], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" });
    };
    if (!b) return finish();
    b.classList.add("yes");
    b.replaceChildren(icon(TICK, 20, 2.8), h("span", {}, "Approved"));
    var li = $("rows").querySelector('li[data-id="' + r.id + '"]');
    if (li) li.querySelector(".b").lastElementChild.replaceWith(approvedMark());
    setTimeout(finish, 520);
  }
  function reload() {
    var k = kind;
    failed = false; drawList(); drawPane();
    callTool("list_attention", { kind: k, product: product || undefined }).then(function (s) { if (kind === k) setData(s); }, function () { if (kind === k) fail(); });
  }

  /* ---------- what the host tells us ---------- */
  function setData(s) {
    if (data && data.kind === s.kind) return; // a rename: the screen stays where it is
    data = s; failed = false; kind = s.kind;
    if (s.first) mem(s.first.id).detail = s.first;
    openId = null;
    if (wide.matches) selectFirst();
    drawList(); drawPane();
    painted = false;
    reportSize();
  }
  function selectFirst() { var r = visible()[0]; openId = r ? r.id : null; if (r && !mem(r.id).detail) openId = data.first && !isDone(find(data.first.id)) ? data.first.id : null; }
  function fail() { if (data) return; failed = true; drawList(); drawPane(); reportSize(); say("Couldn't load this."); }

  var on = {
    "ui/notifications/tool-input-partial": function (p) { if (p.arguments && typeof p.arguments.product === "string") setProduct(p.arguments.product); },
    "ui/notifications/tool-input": function (p) {
      var a = p.arguments || {};
      setProduct(typeof a.product === "string" ? a.product : "");
      if (a.kind !== kind) {
        kind = a.kind; data = null; failed = false; tab = "all"; sort = 0; openId = null;
        setScreen("list"); drawList(); drawPane();
      } else if (!data) { failed = false; drawList(); drawPane(); }
    },
    "ui/notifications/tool-result": function (p) {
      if (p.isError || !p.structuredContent || !p.structuredContent.records) return fail();
      if (kind && p.structuredContent.kind !== kind) return;
      setData(p.structuredContent);
    },
    "ui/notifications/tool-cancelled": fail
  };
  window.addEventListener("message", function (e) {
    var m = e.data;
    if (e.source !== host || !m || m.jsonrpc !== "2.0") return;
    if (m.method && m.id !== undefined) {
      if (m.method === "ping" || m.method === "ui/resource-teardown") post({ id: m.id, result: {} });
      else post({ id: m.id, error: { code: -32601, message: "Method not found" } });
    } else if (m.method) {
      if (Object.prototype.hasOwnProperty.call(on, m.method)) on[m.method](m.params || {});
    } else if (pending.has(m.id)) {
      var p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
    }
  });

  /* ---------- wiring ---------- */
  ["all", "hot", "done"].forEach(function (t) {
    $("tab-" + t).addEventListener("click", function () { if (!data) return; tab = t; drawList(); });
  });
  $("sort").addEventListener("click", function () { if (!data) return; sort = 1 - sort; drawList(); say("Sorted: " + data.sorts[sort].label); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var b = $("pane").querySelector(".back");
    if (b && b.offsetParent && $("app").dataset.screen === "pane") b.click();
  });
  wide.addEventListener("change", function () {
    if (data && wide.matches && !openId) selectFirst();
    setScreen($("app").dataset.screen);
    drawList(); drawPane(true);
  });

  setProduct(""); setScreen("list"); drawList(); drawPane();
  request("ui/initialize", {
    protocolVersion: "2026-01-26",
    appInfo: { name: "live-demo", version: "1.0.0" },
    appCapabilities: { availableDisplayModes: ["inline"] }
  }).then(function (r) {
    painted = !!(r && r.hostContext && r.hostContext.alreadyPainted);
    notify("ui/notifications/initialized");
    reportSize();
  }).catch(alone);
})();
`;

export const VIEW_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your product</title>
<style>${CSS}</style>
</head>
<body>
<div id="app" data-screen="list">
<header class="bar"><span class="mark" id="mark" aria-hidden="true"></span><span class="name" id="name"></span><span class="note" id="note">Sample data</span></header>
<main class="body">
<section class="list" id="list">
<div class="head"><h1 id="title" tabindex="-1"></h1>
<button class="sort" id="sort" type="button" hidden><span class="vh">Sorted by </span><span id="sort-label"></span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg></button><p class="sum num" id="sum"></p></div>
<div class="tabs" id="tabs" role="group" aria-label="Filter"><button class="tab" id="tab-all" type="button"><span></span></button><button class="tab" id="tab-hot" type="button"><span></span></button><button class="tab" id="tab-done" type="button"><span></span></button></div>
<div class="rows" id="rows"></div>
</section>
<section class="pane" id="pane" aria-label="Details"></section>
</main>
</div>
<div class="vh" id="live" role="status" aria-live="polite"></div>
<script>${JS}</script>
</body>
</html>`;
