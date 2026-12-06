/* Credit Dispute Letter Maker: UI. No network calls. Drafts live in localStorage only. */
(function () {
  "use strict";
  var D = window.CDL, LT = window.CDLLetters;
  var KEY = "cdl.draft.v1";
  var NEVER_SAVE = ["dob", "ssn4"];
  var FIELDS = ["name", "street", "city", "st", "zip", "phone", "email", "dob", "ssn4", "company", "acctNum", "toAddress",
    "origCreditor", "reportedVal", "correctVal", "when", "noticeDate", "debtAmount", "offerAmount", "standing",
    "ftcReport", "policeReport", "explanation", "reason"];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var state = { type: "bureau", bureau: "equifax", reason: "inaccurate", step: 1 };
  FIELDS.forEach(function (f) { if (state[f] == null) state[f] = ""; });

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      Object.keys(d).forEach(function (k) { if (k in state && NEVER_SAVE.indexOf(k) < 0) state[k] = d[k]; });
    } catch (e) { /* ignore */ }
  }
  function save() {
    try {
      var d = {};
      Object.keys(state).forEach(function (k) { if (NEVER_SAVE.indexOf(k) < 0) d[k] = state[k]; });
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch (e) { /* ignore */ }
  }

  /* ---------- static content ---------- */
  function renderStatic() {
    $("#checked-on").textContent = D.CHECKED_ON;
    $("#checked-on-2").textContent = D.CHECKED_ON;
    $("#checked-on-3").textContent = D.CHECKED_ON;

    var types = $("#types");
    D.TYPES.forEach(function (t) {
      var lab = el("label", "type-card");
      var inp = el("input"); inp.type = "radio"; inp.name = "type"; inp.value = t.id;
      var body = el("span", "type-body");
      body.appendChild(el("span", "type-title", t.title));
      body.appendChild(el("span", "type-law", t.law));
      body.appendChild(el("span", "type-desc", t.desc));
      lab.appendChild(inp); lab.appendChild(body);
      types.appendChild(lab);
    });

    var reason = $("#reason");
    D.REASONS.forEach(function (r) { var o = el("option", null, r.label); o.value = r.id; reason.appendChild(o); });

    $$("[data-bureau-seg]").forEach(function (seg) {
      Object.keys(D.BUREAUS).forEach(function (id) {
        var b = el("button", "seg-btn", D.BUREAUS[id].short);
        b.type = "button"; b.dataset.bureau = id; b.setAttribute("aria-pressed", "false");
        seg.appendChild(b);
      });
    });

    var body = $("#addr-body");
    Object.keys(D.BUREAUS).forEach(function (id) {
      var b = D.BUREAUS[id], tr = el("tr");
      var th = el("th", null, b.short); th.scope = "row"; tr.appendChild(th);
      [["dispute", b.dispute, b.disputeSrc], ["identity", b.identity, D.IDENTITY_ADDRESS_SRC]].forEach(function (c) {
        var td = el("td");
        var addr = el("address", "addr");
        c[1].forEach(function (line, i) { if (i) addr.appendChild(document.createElement("br")); addr.appendChild(document.createTextNode(line)); });
        td.appendChild(addr);
        var a = el("a", "src", "source"); a.href = c[2]; a.target = "_blank"; a.rel = "noopener noreferrer";
        td.appendChild(a);
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });

    var src = $("#sources-list");
    D.SOURCES.forEach(function (s) {
      var li = el("li");
      var a = el("a", null, s[1]); a.href = s[2]; a.target = "_blank"; a.rel = "noopener noreferrer";
      li.appendChild(a);
      li.appendChild(document.createTextNode(": " + s[0]));
      src.appendChild(li);
    });
  }

  /* ---------- per-type wording ---------- */
  var COPY = {
    bureau: {
      acct: "Which item are you disputing?",
      hint: "One item per letter keeps it clear. For more items, make another letter.",
      company: "Company reporting the item",
      explain: "Explain in your own words", eph: "What happened? Add dates, amounts, and what your enclosed documents show.",
      ehint: "Stick to facts you can back up with documents. Don't paste a template word for word."
    },
    furnisher: {
      acct: "Which account are you disputing?",
      hint: "Send this to the company's address for disputes. Regulation V requires them to investigate only if you use an address from your credit report, one they publish for disputes, or any business address if they list none (12 C.F.R. § 1022.43(c)).",
      company: "Company that reports the account",
      explain: "Explain in your own words", eph: "What is wrong, what is the correct information, and what proof do you have?",
      ehint: "Describe the specific information you dispute and why (12 C.F.R. § 1022.43(d))."
    },
    validation: {
      acct: "About the debt",
      hint: "Look at the collector's first letter or email. Your 30 days run from when you received it. Send this before the window ends.",
      company: "Debt collector's name",
      explain: "Why do you dispute it? (optional)", eph: "For example: I don't recognize this debt. Or: the amount looks wrong.",
      ehint: "You don't have to give a reason, but a short one can help. Don't promise to pay."
    },
    goodwill: {
      acct: "About the account",
      hint: "This is a request, not a legal demand. Be honest, brief and polite. Address it to customer relations, not the collections department.",
      company: "Lender or creditor",
      explain: "What happened?", eph: "Explain the circumstances, how long you've been a customer, and what you've done to fix it.",
      ehint: "One clear, true reason works better than a long story."
    },
    p4d: {
      acct: "About the collection account",
      hint: "No law requires a collector to agree, and the credit bureaus discourage deleting accurate information. Never pay until you have the signed agreement.",
      company: "Collector or creditor",
      explain: "Anything to add? (optional)", eph: "Optional. For example, why you'd like to resolve it now.",
      ehint: "Also check your state's rules: in some states, paying or acknowledging a very old debt can restart the time limit for a lawsuit."
    },
    idtheft: {
      acct: "What should be blocked?",
      hint: "First create your FTC Identity Theft Report at IdentityTheft.gov. The law requires a copy of an identity theft report. Add one account here, and list others in the explanation or make more letters.",
      company: "Company on the fraudulent account",
      explain: "What happened?", eph: "How did you find out, and when? What have you done since?",
      ehint: "You are stating that these items are not yours. Only send this if it is true."
    }
  };

  var WHEN = {
    late: ["Month(s) and year(s) it was reported late", "March 2025"],
    outdated: ["Date of first delinquency (month and year)", "June 2018"]
  };

  /* ---------- UI sync ---------- */
  function showFor(node) {
    var types = node.dataset.show, reason = node.dataset.reason;
    var ok = true;
    if (types) ok = types.split(" ").indexOf(state.type) >= 0;
    if (ok && reason) ok = state.reason === reason;
    node.hidden = !ok;
  }

  function syncFields() {
    FIELDS.forEach(function (f) {
      var inp = $('[name="' + f + '"]');
      if (inp && inp.value !== state[f]) inp.value = state[f];
    });
    $$('input[name="type"]').forEach(function (r) { r.checked = r.value === state.type; r.closest(".type-card").classList.toggle("on", r.checked); });
    $$("[data-show]").forEach(showFor);

    var c = COPY[state.type];
    $("#acct-h").textContent = c.acct;
    $("#acct-hint").textContent = c.hint;
    $("#company-label").textContent = c.company;
    $("#explain-label").textContent = c.explain;
    $('[name="explanation"]').placeholder = c.eph;
    $("#explain-hint").textContent = c.ehint;

    var addrLabel = { furnisher: "Company's address for disputes", validation: "Collector's address", goodwill: "Lender's address", p4d: "Collector's address" }[state.type] || "Their mailing address";
    $("#addr-label").textContent = addrLabel;
    $("#addr-hint").textContent = { furnisher: "Use the address on your credit report or the company's published dispute address.", validation: "Use the return address on their notice.", goodwill: "Look for a customer relations or executive office address on the lender's site.", p4d: "Use the return address on their notice." }[state.type] || "";
    $("#amt-label").textContent = state.type === "p4d" ? "Balance they say you owe" : "Amount they say you owe";

    var whenWrap = $("[data-when]"), wl = null;
    if (state.type === "goodwill") wl = ["Month(s) and year(s) of the late payment", "January 2025"];
    else if ((state.type === "bureau" || state.type === "furnisher") && WHEN[state.reason]) wl = WHEN[state.reason];
    whenWrap.hidden = !wl;
    if (wl) { $("#when-label").textContent = wl[0]; $("#when-input").placeholder = wl[1]; }

    $$("[data-bureau-seg] .seg-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.bureau === state.bureau)); });
    $$("[data-preview-seg]").forEach(function (s) { s.hidden = !(state.type === "bureau" || state.type === "idtheft"); });

    $$(".step").forEach(function (s) { s.hidden = +s.dataset.step !== state.step; });
    $$(".step-btn").forEach(function (b) {
      var n = +b.dataset.go; b.classList.toggle("on", n === state.step); b.classList.toggle("done", n < state.step);
      if (n === state.step) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    $("#back").hidden = state.step === 1;
    $("#next").hidden = state.step === 4;
    updateWindow();
  }

  function updateWindow() {
    var box = $("#window");
    if (state.type !== "validation" || !state.noticeDate) { box.hidden = true; return; }
    var d = LT.daysSince(state.noticeDate);
    if (d === null) { box.hidden = true; return; }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(state.noticeDate);
    var end = new Date(+m[1], +m[2] - 1, +m[3] + 30);
    var endStr = end.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    box.hidden = false;
    box.className = "window";
    if (d < 0) { box.textContent = "That date is in the future. Check it."; box.classList.add("warn"); }
    else if (d <= 30) {
      var left = 30 - d;
      box.textContent = "Your 30-day window ends about " + endStr + " (" + left + (left === 1 ? " day" : " days") + " left). Mail this letter before then, and keep the certified mail receipt as proof.";
      box.classList.add(left <= 7 ? "warn" : "good");
    } else {
      box.textContent = "It has been " + d + " days. The 30-day window (15 U.S.C. § 1692g) ended about " + endStr + ". You can still send this, but the collector's legal duty to pause collection applies to disputes made within the window. The letter's wording adjusts for that.";
      box.classList.add("warn");
    }
  }

  var PH = /\[[^\]]+\]/g;
  function renderLetter() {
    var text = LT.build(state);
    var paper = $("#paper");
    paper.textContent = "";
    var ex = LT.isExample(state);
    if (ex) paper.appendChild(el("p", "paper-ex", "EXAMPLE LETTER: made-up person and sample data"));
    var pre = el("div", "letter");
    var last = 0, m, n = 0;
    PH.lastIndex = 0;
    while ((m = PH.exec(text))) {
      pre.appendChild(document.createTextNode(text.slice(last, m.index)));
      pre.appendChild(el("mark", "ph", m[0]));
      last = m.index + m[0].length; n++;
    }
    pre.appendChild(document.createTextNode(text.slice(last)));
    paper.appendChild(pre);
    $("#ex-note").hidden = !ex;
    $("#blanks").textContent = n ? n + (n === 1 ? " blank" : " blanks") + " left to fill in" : "No blanks left";
    $("#blanks").className = "blanks " + (n ? "todo" : "done");
    renderSend(text);
    return text;
  }

  function renderSend(text) {
    var t = LT.typeOf(state.type);
    $("#timeline").textContent = "";
    var strong = el("strong", null, "Timeline. ");
    $("#timeline").appendChild(strong);
    $("#timeline").appendChild(document.createTextNode(t.timeline));

    var enc = $("#enclosures"); enc.textContent = "";
    LT.enclosures(state).forEach(function (x) { enc.appendChild(el("li", null, x)); });

    var follow = new Date(); follow.setDate(follow.getDate() + (state.type === "idtheft" ? 10 : 35));
    var fstr = follow.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    var items = [
      "Fill in every highlighted blank, then print the letter and sign it by hand.",
      "Gather the enclosures listed below. Send copies, and keep your originals.",
      "Send it by USPS Certified Mail with Return Receipt, and write the tracking number on your copy.",
      "Keep a complete copy of what you mailed, plus the receipt.",
      state.type === "goodwill" || state.type === "p4d"
        ? "Mark your calendar to follow up about " + fstr + " if you haven't heard back."
        : "Mark your calendar to follow up about " + fstr + ". If it isn't fixed, file a complaint at consumerfinance.gov/complaint.",
      "Check your free reports at annualcreditreport.com after the investigation to confirm the fix."
    ];
    if (state.type === "p4d") items.splice(3, 0, "Do not pay until you have the collector's signed agreement in writing.");
    var cl = $("#checklist"); cl.textContent = "";
    items.forEach(function (x, i) {
      var li = el("li"), lab = el("label", "ck"), cb = el("input");
      cb.type = "checkbox"; cb.id = "ck" + i;
      lab.appendChild(cb); lab.appendChild(el("span", null, x));
      li.appendChild(lab); cl.appendChild(li);
    });
  }

  function refresh() { syncFields(); renderLetter(); save(); }

  /* ---------- actions ---------- */
  function say(id, msg) {
    var s = $(id); s.textContent = msg;
    setTimeout(function () { if (s.textContent === msg) s.textContent = ""; }, 2500);
  }
  function plainText() { return LT.build(state); }
  function copy() {
    var text = plainText();
    function fallback() {
      var ta = el("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.className = "offscreen"; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      say("#copy-status", ok ? "Copied" : "Copy failed. Select the letter and copy it.");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { say("#copy-status", "Copied"); }, fallback);
    } else fallback();
  }
  function download() {
    var blob = new Blob([plainText().replace(/\n/g, "\r\n")], { type: "text/plain;charset=utf-8" });
    var a = el("a"); a.href = URL.createObjectURL(blob); a.download = "credit-dispute-letter-" + state.type + ".txt";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function loadExample(type) {
    type = type || state.type || "bureau";
    var ex = LT.EXAMPLES[type]; if (!ex) return;
    FIELDS.forEach(function (f) { state[f] = ""; });
    Object.keys(LT.EXAMPLES.common).forEach(function (k) { state[k] = LT.EXAMPLES.common[k]; });
    Object.keys(ex).forEach(function (k) { state[k] = ex[k]; });
    if (!ex.reason) state.reason = "inaccurate";
    if (!ex.bureau) state.bureau = "equifax";
    state.type = type;
    if (type === "validation") {
      var d = new Date(); d.setDate(d.getDate() - 12);
      state.noticeDate = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }
    refresh();
  }

  function clearExampleOnly() {
    var type = state.type, bureau = state.bureau;
    FIELDS.forEach(function (f) { state[f] = ""; });
    state.reason = "inaccurate"; state.type = type; state.bureau = bureau; state.step = 2;
    refresh();
  }

  function clearAll() {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    FIELDS.forEach(function (f) { state[f] = ""; });
    state.type = "bureau"; state.bureau = "equifax"; state.reason = "inaccurate"; state.step = 1;
    refresh();
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    say("#clear-status", "Saved data cleared.");
  }

  function go(n) { state.step = Math.max(1, Math.min(4, n)); refresh(); var w = $("#wizard"); if (w && window.matchMedia("(max-width: 900px)").matches) w.scrollIntoView({ block: "start" }); }

  /* ---------- wire up ---------- */
  function init() {
    renderStatic();
    load();
    var hash = (location.hash || "").match(/^#example(?:=(\w+))?$/);

    $("#form").addEventListener("input", function (e) {
      var t = e.target;
      if (t.name === "type") { if (LT.isExample(state)) { loadExample(t.value); return; } state.type = t.value; }
      else if (t.name && t.name in state) { state[t.name] = t.name === "st" ? t.value.toUpperCase() : t.value; }
      else return;
      refresh();
    });
    $("#form").addEventListener("change", function (e) { if (e.target.name === "type" || e.target.name === "reason") { state[e.target.name] = e.target.value; refresh(); } });
    $("#form").addEventListener("submit", function (e) { e.preventDefault(); });
    $$("[data-bureau-seg]").forEach(function (seg) {
      seg.addEventListener("click", function (e) {
        var b = e.target.closest(".seg-btn"); if (!b) return;
        state.bureau = b.dataset.bureau; refresh();
      });
    });
    $$(".step-btn").forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.go); }); });
    $("#next").addEventListener("click", function () { go(state.step + 1); });
    $("#back").addEventListener("click", function () { go(state.step - 1); });
    ["#copy-btn", "#copy-btn2"].forEach(function (s) { $(s).addEventListener("click", copy); });
    $("#dl-btn").addEventListener("click", download);
    ["#print-btn", "#print-btn2"].forEach(function (s) { $(s).addEventListener("click", function () { window.print(); }); });
    $("#clear-all").addEventListener("click", clearAll);
    $("#clear-example").addEventListener("click", clearExampleOnly);
    $("#try-example").addEventListener("click", function () { loadExample(state.type); $("#preview").scrollIntoView({ behavior: "smooth", block: "start" }); });

    if (hash) {
      loadExample(hash[1] && LT.EXAMPLES[hash[1]] ? hash[1] : "bureau");
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
    }
    refresh();
  }

  init();
})();
