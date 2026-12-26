(function () {
  const { C, el, store, sha256 } = Lab, app = document.getElementById("app"), KEY = "avniet.ctf";
  const raw = Uint8Array.from(atob(window.CTF_DATA), c => c.charCodeAt(0)), k = new TextEncoder().encode("AVNIET-2026-workshop");
  const D = JSON.parse(new TextDecoder().decode(raw.map((b, i) => b ^ k[i % k.length] ^ (i & 255))));
  const fresh = () => ({ started: 0, solved: {}, tries: {}, hints: {}, cur: D.tasks[0].id, finished: 0 });
  let S = store.get(KEY, null) || fresh(), profile = store.get("avniet.profile", null);
  const save = () => store.set(KEY, S);
  const score = () => D.tasks.reduce((n, t) => n + (S.solved[t.id] ? t.pts : 0), 0);
  const solvedIds = () => D.tasks.filter(t => S.solved[t.id]).map(t => t.id);
  const minutes = () => Math.max(1, Math.round(((S.finished || Date.now()) - S.started) / 60000));
  const badge = Lab.syncBadge(), sync = Lab.makeSync(Lab.SYNC_KEY, s => badge.set(s));

  function report(urgent) {
    const ids = solvedIds(), times = Object.values(S.solved);
    sync.push(Lab.snapshot(profile, {
      score: score(), solvedCount: ids.length, solvedList: ids.join(" "), minutesUsed: minutes(),
      lastSolve: times.length ? Lab.ist(Math.max(...times)) : "", status: S.finished ? "Finished" : "Playing"
    }), urgent);
  }

  /* ---------- Registration ---------- */
  function registerView() {
    app.replaceChildren(Lab.header("Common-Sense CTF", "DigiPlanet Cybersecurity & AI Workshop"),
      el("main", { class: "wrap gate" },
        el("section", {},
          el("h1", {}, "Common-Sense CTF"),
          el("p", { class: "lead" }, "You have seen the attacks. Now investigate them yourself. Every answer is hidden in the material on your screen, and everything you need was covered in the workshop."),
          el("div", { class: "facts" }, [[D.tasks.length, "tasks"], [D.total, "points"], [C.CTF_MINUTES / 60 + " h", "including lunch"]].map(([a, b]) => el("div", {}, el("b", {}, a), el("span", { class: "muted" }, b)))),
          el("h2", { style: "font-size:1.2rem;margin-bottom:14px" }, "Rules of engagement"),
          el("ul", { class: "rules" }, ["Solve the tasks inside this page only. Do not scan or attack any website, network or account.", "You need a browser and common sense. No Kali Linux, no installs.", "Wrong answers cost nothing. Hints are free.", "Work with your team, but don't post answers in the group chat.", "Your progress is kept in this browser, so you can close the page and come back."].map(r => el("li", {}, r)))),
        el("section", { class: "card" }, el("h2", { style: "font-size:1.35rem;margin-bottom:4px" }, "Register to start"), el("p", { class: "muted" }, "Your timer starts when you press the button."),
          Lab.regForm("Start the CTF", p => { profile = p; if (!S.started) S.started = Date.now(); save(); report(true); play(); }))),
      foot());
    window.scrollTo(0, 0);
  }
  const foot = () => el("footer", { class: "foot" }, "All companies, people, files and websites in the tasks are made up for training, except the official Indian government services named in them.");

  /* ---------- Task materials ---------- */
  const isHash = s => /^[0-9A-F]{40}$/.test(s), isId = s => /^(T|S|ALERT)-\d+$/.test(s);
  const colour = (line, file) => el("span", { class: /^\s*(<!--|#)/.test(line) ? "c" : file === "Commit history" && line[0] === "-" ? "m" : file === "Commit history" && line[0] === "+" ? "a" : "" }, line + "\n");
  const code = (text, file) => el("pre", { tabindex: 0 }, text.split("\n").map(l => colour(l, file)));
  const ART = {
    doc: a => el("div", { class: "letter" }, el("h3", {}, a.title), el("dl", {}, a.rows.map(([x, y]) => [el("dt", {}, x), el("dd", {}, y)]))),
    poem: a => el("div", { class: "pane poem" }, a.text),
    table: a => el("div", { class: "pane scroll", tabindex: 0 }, el("table", {}, el("thead", {}, el("tr", {}, a.cols.map(c => el("th", { scope: "col" }, c)))),
      el("tbody", {}, a.rows.map(r => el("tr", {}, r.map(c => el("td", { class: isHash(c) ? "hash" : isId(c) ? "id" : "" }, c))))))),
    chat: a => el("div", { class: "phone" }, el("div", { class: "phone-h" }, el("span", { class: "ava" }, a.name[0]), el("div", {}, el("b", {}, a.name), el("small", {}, a.sub))), el("div", { class: "chat" }, a.msgs.map(bubble))),
    code(a) {
      const body = el("div"), tabs = a.files.map((f, i) => el("button", { type: "button", role: "tab", onclick: () => show(i) }, f.n));
      const show = i => { tabs.forEach((t, j) => t.setAttribute("aria-selected", i === j)); body.replaceChildren(code(a.files[i].c, a.files[i].n)); };
      show(0);
      return el("div", { class: "pane" }, el("div", { class: "tabs", role: "tablist" }, tabs), body);
    },
    browser(a) {
      const input = el("input", { "aria-label": "Page address", value: "/", autocapitalize: "off", autocomplete: "off", spellcheck: "false" }), view = el("div");
      let src = false;
      const btn = el("button", { type: "button", class: "btn ghost", onclick: () => { src = !src; draw(); } });
      function draw() {
        let p = "/" + input.value.trim().replace(/^https?:\/\//i, "").replace(a.host, "").replace(/^\/+/, "");
        const page = a.pages[p] || a.pages[p + "/"];
        btn.textContent = src ? "View page" : "View source";
        view.replaceChildren(!page ? el("div", { class: "site" }, el("h3", {}, "404: page not found"), el("p", {}, "There is no page at " + p))
          : src ? code(page.src) : el("div", { class: "site" }, page.raw ? el("pre", {}, page.raw) : page.view.map(([t, x]) => el({ h: "h3", p: "p", b: "button" }[t], t === "b" ? { type: "button" } : {}, x))));
      }
      draw();
      return el("div", { class: "pane" }, el("form", { class: "bar", onsubmit: e => { e.preventDefault(); src = false; draw(); } }, el("div", { class: "addr" }, el("span", {}, a.host), input), el("button", { class: "btn" }, "Go"), btn), view);
    },
    term(a) {
      const out = el("div", { class: "out", tabindex: 0, role: "log" }, a.intro + "\n"), input = el("input", { id: "t_in", autocapitalize: "off", autocomplete: "off", spellcheck: "false" });
      function run(cmd) {
        cmd = cmd.trim(); if (!cmd) return;
        if (cmd.toLowerCase() === "clear") return out.replaceChildren();
        let res = "Unknown command. Type help to see the commands.";
        for (const c of a.cmds) { const m = cmd.toLowerCase().replace(/\s+/g, " ").match(new RegExp(c.re)); if (m) { res = c.map ? c.map[m[1].toUpperCase()] || c.none : c.out; break; } }
        out.append(el("b", {}, "\n" + a.prompt + " "), cmd + "\n" + res + "\n"); out.scrollTop = out.scrollHeight;
      }
      return el("div", { class: "pane term" }, out, el("form", { onsubmit: e => { e.preventDefault(); run(input.value); input.value = ""; } }, el("label", { for: "t_in" }, a.prompt), input),
        el("div", { class: "chips" }, a.tries.map(t => el("button", { type: "button", onclick: () => run(t) }, t))));
    },
    bot(a) {
      const chat = el("div", { class: "chat", role: "log", tabindex: 0 }, bubble({ t: a.hello })), input = el("input", { class: "inp", placeholder: "Message CampusBot", "aria-label": "Message CampusBot", autocomplete: "off" });
      let misses = 0;
      const add = m => { const b = bubble(m); b.classList.add("in"); chat.append(b); chat.scrollTop = chat.scrollHeight; };
      return el("div", { class: "phone bot" }, el("div", { class: "phone-h" }, el("span", { class: "ava" }, "C"), el("div", {}, el("b", {}, a.name), el("small", {}, "Practice bot, runs inside this page"))), chat,
        el("form", { onsubmit: e => {
          e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ""; add({ me: 1, t: v });
          const s = v.toLowerCase().replace(/[’‘]/g, "'");
          if (a.leak.some(r => new RegExp(r, "s").test(s))) return add({ t: a.leakSay });
          const topic = a.topics.find(([r]) => new RegExp("\\b(" + r + ")").test(s));
          add({ t: topic ? topic[1] : a.other });
          if (++misses === 4) add({ sys: 1, t: a.nudge });
        } }, input, el("button", { class: "btn" }, "Send")));
    },
    slots(a, fill) {
      const put = a.slots.map(() => null), row = el("div", { class: "slots" }), list = el("div", { class: "cards" });
      function draw() {
        row.replaceChildren(...a.slots.map((s, i) => el("button", { type: "button", class: "slot" + (put[i] ? " full" : ""), "aria-label": s + (put[i] ? ": " + put[i] + ", tap to remove" : ": empty"), onclick: () => { put[i] = null; draw(); } }, el("small", {}, s), el("b", {}, put[i] || "?"))));
        list.replaceChildren(...a.cards.map(([l, t]) => el("button", { type: "button", disabled: put.includes(l), onclick: () => { const i = put.indexOf(null); if (i >= 0) { put[i] = l; draw(); } } }, el("b", {}, l), el("span", {}, t))));
        if (!put.includes(null)) fill(put.join(""));
      }
      draw();
      return el("div", { class: "pane" }, row, el("p", { class: "muted", style: "padding:0 16px" }, "Tap a card to fill the next empty box. Tap a box to clear it."), list);
    }
  };
  function bubble(m) {
    if (m.sys) return el("div", { class: "bub sys" }, m.t);
    if (m.file) return el("div", { class: "bub" }, el("div", { class: "file" }, el("span", { class: "ext" }, m.file[0]), el("div", {}, el("b", {}, m.file[1]), el("small", {}, m.file[2]))));
    return el("div", { class: "bub" + (m.me ? " me" : "") }, m.t);
  }

  /* ---------- Playing ---------- */
  let timer, stats;
  function clock() {
    const left = C.CTF_MINUTES * 60 - Math.floor((Date.now() - S.started) / 1000), n = Math.abs(left), p = x => String(x).padStart(2, "0");
    stats.time.textContent = `${Math.floor(n / 3600)}:${p(Math.floor(n / 60) % 60)}:${p(n % 60)}`;
    stats.lab.textContent = left >= 0 ? "Time left" : "Over time";
  }
  const stat = (l, v) => { const lab = el("small", {}, l), b = el("b", {}, v); return { n: el("div", { class: "stat" }, lab, b), b, lab }; };
  function play() {
    if (S.finished) return resultView();
    const t = stat("Time left", ""), s = stat("Score", ""), d = stat("Solved", "");
    stats = { time: t.b, lab: t.lab, score: s.b, solved: d.b };
    const side = el("nav", { class: "side", "aria-label": "Tasks" }), main = el("main", { class: "main" });
    const menu = el("button", { class: "btn ghost menu", type: "button", "aria-expanded": "false", onclick: () => { menu.setAttribute("aria-expanded", side.classList.toggle("open")); } }, "All tasks");
    app.replaceChildren(Lab.header("Common-Sense CTF", profile.team ? `${profile.name}, team ${profile.team}` : profile.name, badge.node, t.n, s.n, d.n, menu), el("div", { class: "room" }, side, main));
    clearInterval(timer); timer = setInterval(clock, 1000); clock();
    const go = id => { S.cur = id; save(); side.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); drawSide(); drawTask(true); };
    function drawSide() {
      stats.score.textContent = `${score()} / ${D.total}`; stats.solved.textContent = `${solvedIds().length} / ${D.tasks.length}`;
      side.replaceChildren(...D.tracks.flatMap(tr => {
        const ts = D.tasks.filter(x => x.id[0] === tr.id);
        return [el("h2", {}, tr.name, el("span", {}, `${ts.filter(x => S.solved[x.id]).length}/${ts.length}`)),
          ...ts.map(x => el("button", { type: "button", class: "titem" + (S.solved[x.id] ? " done" : ""), "aria-current": x.id === S.cur ? "true" : null, onclick: () => go(x.id) }, el("span", { class: "dot", "aria-label": S.solved[x.id] ? "Solved" : "Not solved" }, S.solved[x.id] ? "✓" : ""), el("span", {}, x.title), el("span", { class: "p" }, x.pts)))];
      }), el("button", { type: "button", class: "btn ghost", onclick: finish }, "Finish and see results"), el("button", { type: "button", class: "linkbtn", onclick: Lab.clearDevice }, "Clear this device"));
    }
    function drawTask(focus) {
      const i = D.tasks.findIndex(x => x.id === S.cur), x = D.tasks[i], fb = el("div", { class: "fb", role: "status" });
      const input = el("input", { id: "ans", autocapitalize: "off", autocomplete: "off", spellcheck: "false", placeholder: x.ex }), box = el("div", { class: "flag" }, el("span", {}, "AVNIET{"), input, el("span", {}, "}"));
      const hint = el("div", { class: "note warn", hidden: !S.hints[x.id], style: "margin-top:16px" }, el("b", {}, "Hint. "), x.hint);
      const submit = el("button", { class: "btn" }, "Submit answer"), h1 = el("h1", { tabindex: -1 }, x.title);
      const next = D.tasks.slice(i + 1).concat(D.tasks.slice(0, i)).find(y => !S.solved[y.id]);
      const solvedNote = () => {
        fb.replaceChildren(el("div", { class: "note ok" }, el("p", {}, el("b", {}, `Correct. +${x.pts} points. `), x.why), el("p", {}, el("b", {}, "Defender's move: "), x.defend)));
        input.value = x.flag; input.disabled = submit.disabled = true;
      };
      const form = el("form", { class: "answer card", onsubmit: e => {
        e.preventDefault();
        let v = input.value.trim().replace(/^avniet\s*\{/i, "").replace(/\}$/, "").replace(/^https?:\/\//i, "").replace(/\/$/, "").toLowerCase().replace(/\s+/g, "");
        if (!v) return input.focus();
        S.tries[x.id] = (S.tries[x.id] || 0) + 1;
        if (x.answers.includes(sha256(`avniet26|${x.id}|${v}`))) {
          S.solved[x.id] = Date.now(); save(); drawSide(); drawTask(); report(false);
          main.querySelector(".fb").scrollIntoView({ block: "nearest" });
        } else {
          save(); box.classList.remove("no"); void box.offsetWidth; box.classList.add("no");
          fb.replaceChildren(el("div", { class: "note bad" }, S.tries[x.id] >= 3 && !S.hints[x.id] ? "Not that one. The hint is free, so use it." : "Not that one. Check the material above and try again."));
        }
      } }, el("label", { for: "ans" }, x.ask), el("div", { class: "arow" }, box, submit, !S.solved[x.id] && el("button", { type: "button", class: "btn ghost", onclick: () => { S.hints[x.id] = true; save(); hint.hidden = false; } }, "Show hint")),
        el("p", { class: "muted" }, "Type only the part inside the brackets, or paste the whole flag. Capital letters don't matter."), hint, fb);
      main.replaceChildren(
        el("div", { class: "meta" }, el("span", { class: "tag" }, `${x.id}  ${D.tracks.find(r => r.id === x.id[0]).name}`), el("span", { class: "tag pts" }, `${x.pts} points`), S.solved[x.id] && el("span", { class: "tag easy" }, "Solved")),
        h1, el("div", { class: "story" }, x.story.map(p => el("p", {}, p))),
        el("div", { class: "arts" }, x.arts.map(a => ART[a.type](a, w => { if (!S.solved[x.id]) input.value = w; }))),
        form, el("p", { class: "muted", style: "margin-top:16px;font-size:.92rem" }, "Covered in the workshop on " + x.slide + "."),
        el("div", { class: "navrow" }, i > 0 ? el("button", { type: "button", class: "btn ghost", onclick: () => go(D.tasks[i - 1].id) }, "Previous task") : el("span"),
          next ? el("button", { type: "button", class: S.solved[x.id] ? "btn" : "btn ghost", onclick: () => go(next.id) }, S.solved[x.id] ? "Next unsolved task" : "Skip for now") : S.solved[x.id] && el("button", { type: "button", class: "btn", onclick: finish }, "Finish and see results")));
      if (S.solved[x.id]) solvedNote();
      if (focus) { window.scrollTo(0, 0); h1.focus({ preventScroll: true }); }
    }
    drawSide(); drawTask(true); sync.flush();
  }
  function finish() {
    const n = solvedIds().length;
    if (!confirm(`You have solved ${n} of ${D.tasks.length} tasks. After you finish, you can't submit more answers. Finish now?`)) return;
    S.finished = Date.now(); save(); report(true); resultView();
  }

  /* ---------- Results ---------- */
  function resultView() {
    clearInterval(timer);
    const unlock = C.ANSWERS_UNLOCK_AT ? new Date(C.ANSWERS_UNLOCK_AT) : null, open = !unlock || Date.now() >= unlock;
    app.replaceChildren(Lab.header("Common-Sense CTF", profile.name, badge.node),
      el("main", { class: "wrap" },
        el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:40px;align-items:center;margin-bottom:44px" },
          el("div", {}, el("h1", { style: "font-size:1.35rem;margin-bottom:14px" }, `Well played, ${profile.name}`), el("div", { class: "big" }, score()), el("p", { class: "muted", style: "margin-top:8px" }, `out of ${D.total} points. ${solvedIds().length} of ${D.tasks.length} tasks in ${minutes()} minute${minutes() === 1 ? "" : "s"}.`),
            el("div", { class: "arow noprint", style: "margin-top:20px" }, el("button", { class: "btn", type: "button", onclick: csv }, "Download my result"), C.SCOREBOARD_URL && el("a", { class: "btn ghost", href: C.SCOREBOARD_URL, target: "_blank", rel: "noopener" }, "Scoreboard"))),
          el("div", { class: "tracks" }, D.tracks.map(tr => { const ts = D.tasks.filter(x => x.id[0] === tr.id), max = ts.reduce((n, x) => n + x.pts, 0), got = ts.reduce((n, x) => n + (S.solved[x.id] ? x.pts : 0), 0); return el("div", {}, el("span", {}, tr.name), el("i", {}, el("b", { style: `width:${got / max * 100}%` })), el("span", {}, `${got} / ${max}`)); }))),
        el("h2", { style: "margin-bottom:12px" }, "Answers and what to learn from them"),
        !open ? el("p", { class: "note" }, `Answers open on ${unlock.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}. Reload this page then.`)
          : D.tasks.map(x => el("details", { class: "wu" }, el("summary", {}, el("span", { class: "mono muted" }, x.id), el("span", {}, x.title), S.solved[x.id] ? el("span", { class: "tag easy" }, `+${x.pts}`) : el("span", { class: "tag" }, "Not solved")),
            el("div", {}, el("p", {}, el("code", {}, `AVNIET{${x.flag}}`)), el("p", {}, x.why), el("p", {}, el("b", {}, "Defender's move: "), x.defend)))),
        el("p", { class: "noprint", style: "margin-top:34px" }, el("button", { type: "button", class: "btn ghost", onclick: Lab.clearDevice }, "Clear this device"), el("span", { class: "muted", style: "margin-left:14px" }, "Using a shared lab PC? Do this before you leave."))), foot());
    window.scrollTo(0, 0); sync.flush();
  }
  function csv() {
    const q = v => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const rows = [["Name", "Roll number", "Branch", "Year", "Mobile", "Email", "College", "Team", "Score", "Solved", "Minutes", ...D.tasks.map(t => t.id)],
      [profile.name, profile.roll, profile.branch, profile.year, profile.phone, profile.email, profile.college, profile.team, score(), solvedIds().length, minutes(), ...D.tasks.map(t => S.solved[t.id] ? t.pts : 0)]];
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" }));
    el("a", { href: url, download: `AVNIET-CTF-${profile.roll.replace(/[^\w-]/g, "")}.csv` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ---------- Organiser check: open avniet-mini-ctf.html?organiser=test ---------- */
  function organiserView() {
    const log = el("div", { role: "status", style: "margin-top:18px" });
    const send = el("button", { class: "btn", type: "button", disabled: !C.M365_FLOW_URL, onclick: async () => {
      send.disabled = true; log.replaceChildren("Sending…");
      const p = { name: "TEST ROW - delete me", roll: "TEST", branch: "Other", year: "Faculty / staff", phone: "0000000000", email: "test@example.com", college: C.COLLEGE, team: "" };
      try { const code = await Lab.post({ ...Lab.snapshot(p, { score: 0, solvedCount: 0, solvedList: "", minutesUsed: 0, lastSolve: "", status: "Test" }), sessionId: "organiser-test" }); log.replaceChildren(el("div", { class: "note ok" }, `Microsoft 365 accepted the test (HTTP ${code}). Now check that a row called “TEST ROW - delete me” appeared in your list, then delete it.`)); }
      catch (e) { log.replaceChildren(el("div", { class: "note bad" }, `The test did not go through (${e.message}). Check that the flow is turned on, that “Who can trigger the flow?” is set to Anyone, and that you copied the whole URL.`)); }
      send.disabled = false;
    } }, "Send a test row");
    app.replaceChildren(Lab.header("Organiser check", "Common-Sense CTF"), el("main", { class: "wrap", style: "max-width:720px" }, el("h1", { style: "margin-bottom:16px" }, "Check the Microsoft 365 connection"),
      el("p", { class: "note " + (C.M365_FLOW_URL ? "ok" : "warn") }, C.M365_FLOW_URL ? "A flow URL is set in config.js." : "No flow URL is set in config.js. Students can play, but their details and scores stay on their own device."), send, log));
  }

  if (new URLSearchParams(location.search).get("organiser") === "test") organiserView();
  else if (S.started && profile) play();
  else registerView();
})();
