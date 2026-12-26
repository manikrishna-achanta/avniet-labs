/* Shared by all workshop pages: registration, saving to Microsoft 365, small helpers. */
(function () {
  const C = Object.assign({ M365_FLOW_URL: "", SCOREBOARD_URL: "", CTF_MINUTES: 210, SCORE_UPDATE_MINUTES: 10, ANSWERS_UNLOCK_AT: "", COLLEGE: "" }, window.LAB_CONFIG || {});

  // Text always goes in as text, never as HTML, so nothing a student types can run as code.
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else if (k === "value") n.value = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  }
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep going in memory */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  function uid() {
    const b = crypto.getRandomValues(new Uint8Array(12));
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  }

  /* Saving. Each lab keeps one "latest snapshot" per student; the flow updates one row per student.
     A snapshot stays on the device until Microsoft 365 confirms it, so a Wi-Fi drop loses nothing. */
  function makeSync(key, onState) {
    let timer = null, busy = false;
    const pending = () => store.get(key, null);
    const later = ms => { clearTimeout(timer); timer = setTimeout(flush, ms); };
    async function flush() {
      if (!C.M365_FLOW_URL) return onState("off");
      const it = pending();
      if (!it) return onState("saved");
      if (busy) return;
      const wait = it.urgent ? 0 : store.get(key + ".last", 0) + C.SCORE_UPDATE_MINUTES * 60000 - Date.now();
      if (wait > 0) { onState("waiting"); return later(wait); }
      busy = true; onState("saving");
      let ok = false;
      try { await post(it.body); ok = true; } catch (e) { /* retried below */ }
      busy = false;
      if (!ok) { onState("retry"); return later(12000 + Math.random() * 12000); }
      store.set(key + ".last", Date.now());
      const now = pending();
      if (now && now.v === it.v) store.del(key);
      flush();
    }
    window.addEventListener("online", flush);
    return {
      push(body, urgent) { const p = pending(); store.set(key, { body, urgent: !!urgent || !!(p && p.urgent), v: uid() }); flush(); },
      flush
    };
  }
  async function post(body) {
    const r = await fetch(C.M365_FLOW_URL, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ type: "message", attachments: [] }, body))
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.status;
  }
  const SYNC_TEXT = { off: "Saved on this device only", saved: "Saved", saving: "Saving…", waiting: "Score update queued", retry: "Offline, will retry" };
  function syncBadge() {
    const t = el("span", {}, ""), n = el("div", { class: "sync", role: "status" }, el("i"), t);
    return { node: n, set(s) { n.className = "sync " + s; t.textContent = SYNC_TEXT[s]; } };
  }

  /* One row per student and browser. Both labs send the whole row, so neither overwrites the other. */
  const SYNC_KEY = "avniet.sync";
  const ist = t => new Date(t).toLocaleString("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "medium" });
  function snapshot(p, ctf) {
    let id = store.get("avniet.sid", null);
    if (!id) { id = uid(); store.set("avniet.sid", id); }
    const c = Object.assign(store.get("avniet.ctfrow", { score: 0, solvedCount: 0, solvedList: "", minutesUsed: 0, lastSolve: "", status: "Checked in" }), ctf || {});
    if (ctf) store.set("avniet.ctfrow", c);
    return Object.assign({ sessionId: id, name: p.name, rollNo: p.roll, branch: p.branch, year: p.year, team: p.team || "", phone: p.phone, email: p.email, college: p.college, scamCases: (store.get("avniet.scam", {}).done || []).length, updated: ist(Date.now()) }, c);
  }

  /* Registration, shared by both labs. A student who registered once in this browser is pre-filled. */
  const FIELDS = [
    { k: "name", l: "Full name", ph: "Ananya Sharma", full: true, ac: "name", bad: v => v.length < 3 && "Enter your full name." },
    { k: "roll", l: "Roll number", ph: "24XX1A0501", bad: v => v.length < 3 && "Enter your roll number." },
    { k: "branch", l: "Branch", opts: ["CSE", "CSE (AI & ML)", "CSE (Data Science)", "CSE (Cyber Security)", "IT", "ECE", "EEE", "Mechanical", "Civil", "MBA", "Other"], bad: v => !v && "Choose your branch." },
    { k: "year", l: "Year", opts: ["1st year", "2nd year", "3rd year", "4th year", "Postgraduate", "Faculty / staff"], bad: v => !v && "Choose your year." },
    { k: "phone", l: "Mobile number", ph: "98765 43210", type: "tel", ac: "tel", bad: v => !/^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) && "Enter a 10-digit Indian mobile number." },
    { k: "email", l: "Email", ph: "name@avniet.ac.in", type: "email", full: true, ac: "email", bad: v => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && "Enter a valid email, like name@avniet.ac.in." },
    { k: "college", l: "College", full: true, bad: v => v.length < 3 && "Enter your college." },
    { k: "team", l: "Team name", opt: true, full: true, ph: "Leave empty if you are playing alone" }
  ];
  function regForm(submitText, done) {
    const saved = store.get("avniet.profile", {}), inputs = {}, errs = {};
    const form = el("form", { class: "form", novalidate: true });
    for (const f of FIELDS) {
      const id = "r_" + f.k, val = saved[f.k] || (f.k === "college" ? C.COLLEGE : "");
      const inp = f.opts
        ? el("select", { class: "inp", id }, el("option", { value: "" }, "Choose"), f.opts.map(o => el("option", { value: o, selected: o === val }, o)))
        : el("input", { class: "inp", id, type: f.type || "text", placeholder: f.ph, value: val, autocomplete: f.ac || "off", maxlength: 120 });
      inp.setAttribute("aria-describedby", id + "_e");
      inputs[f.k] = inp; errs[f.k] = el("div", { class: "err", id: id + "_e", role: "alert" });
      form.append(el("div", { class: f.full ? "full" : "" }, el("label", { for: id }, f.l, f.opt && el("em", {}, " (optional)")), inp, errs[f.k]));
    }
    const ok = el("input", { type: "checkbox", id: "r_ok" }), okErr = el("div", { class: "err", role: "alert" });
    form.append(el("div", { class: "full" },
      el("label", { class: "check", for: "r_ok" }, ok, el("span", {}, "I agree that DigiPlanet may store these details to run this workshop (attendance, scoring and results). I will only test the targets inside this lab.")), okErr));
    form.append(el("button", { class: "btn full", type: "submit" }, submitText));
    form.addEventListener("submit", e => {
      e.preventDefault();
      const p = {}; let first = null;
      for (const f of FIELDS) {
        const v = inputs[f.k].value.trim(), m = f.bad ? f.bad(v) : "";
        errs[f.k].textContent = m || ""; inputs[f.k].setAttribute("aria-invalid", !!m);
        if (m && !first) first = inputs[f.k];
        p[f.k] = f.k === "phone" ? v.replace(/[\s-]/g, "").slice(-10) : v;
      }
      okErr.textContent = ok.checked ? "" : "Tick this box to continue.";
      if (!ok.checked && !first) first = ok;
      if (first) return first.focus();
      store.set("avniet.profile", p); done(p);
    });
    return form;
  }
  function clearDevice() {
    if (!confirm("Remove your name, phone, email and progress from this device? Do this when you leave a shared lab PC. Results already saved to the organiser are not affected.")) return;
    try { Object.keys(localStorage).filter(k => k.startsWith("avniet.")).forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
    location.reload();
  }
  function header(title, sub, ...right) {
    return el("header", { class: "top" }, el("div", { class: "top-in" },
      el("a", { class: "brand", href: "index.html" }, el("span", { class: "logo" }, el("img", { src: "assets/logo.png", alt: "DigiPlanet" })), el("div", {}, el("b", {}, title), el("small", {}, sub))), right));
  }

  // SHA-256 in plain JavaScript, so flags also check correctly when a page is opened from a USB stick.
  function sha256(str) {
    const K = [], H = []; let n = 2;
    const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
    while (K.length < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); } n++; }
    const m = Array.from(new TextEncoder().encode(str)), bits = m.length * 8; m.push(128);
    while (m.length % 64 !== 56) m.push(0);
    for (let i = 7; i >= 0; i--) m.push(Math.floor(bits / Math.pow(256, i)) & 255);
    const rr = (x, s) => (x >>> s) | (x << (32 - s));
    for (let o = 0; o < m.length; o += 64) {
      const w = [];
      for (let i = 0; i < 64; i++) w[i] = i < 16 ? (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3]
        : (w[i - 16] + (rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  window.Lab = { C, el, store, uid, makeSync, SYNC_KEY, snapshot, ist, post, syncBadge, regForm, clearDevice, header, sha256 };
})();
