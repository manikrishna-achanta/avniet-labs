(function () {
  const { C, el, store } = Lab, app = document.getElementById("app"), KEY = "avniet.scam";
  const S = Object.assign({ in: 0, done: [], steps: [] }, store.get(KEY, {}));
  const badge = Lab.syncBadge(), sync = Lab.makeSync(Lab.SYNC_KEY, s => badge.set(s));
  const save = () => store.set(KEY, S), report = now => sync.push(Lab.snapshot(store.get("avniet.profile", {})), now);

  const ROLEPLAYS = [
    {
      title: "Roleplay 1: Tirumala darshan ticket scam", lead: "Your partner plays the scammer: polite, “temple trust” tone, on a call and WhatsApp. You play the devotee who asks the right questions.",
      name: "TTD “Agent”", sub: "+91 98480 XXXXX, not in contacts", ini: "T",
      lines: [
        ["s", "Namaskaram sir, I got your number from the Tirumala devotee group. Vaikunta Dwara Darshanam quota is closed online, but we have 4 VIP Break / Special Entry tickets from Trustee quota. ₹2,500 per ticket. Send Aadhaar photos on WhatsApp and ₹5,000 advance now, balance after PDF ticket."],
        ["y", "Thank you! Which official TTD counter or ttdevasthanams.ap.gov.in link will I get the receipt from? Can I pay at Tirumala counter directly?"],
        ["s", "Sir, Trustee quota doesn't show on the public website. If you wait for the counter, tickets will be gone in 10 minutes! Just GPay/PhonePe to my personal number 98480XXXXX. I will send the QR PDF pass right now."],
        ["y", "Wait. TTD officially states there are NO private agents or Trustee UPI numbers, and you are rushing me with a 10-minute deadline on a personal UPI ID. Why can't you give me an official TTD booking ID first?"],
        ["s", "Sir, if you don't trust, don't waste my time, many devotees are waiting!", "gets irritated, then hangs up and blocks"]
      ],
      ask: "What were the 4 moments on that call that proved he was a scammer?",
      points: ["He claimed a “secret” offline quota outside ttdevasthanams.ap.gov.in and the official TTDevasthanams app.", "He asked for payment to a personal UPI ID, not the official TTD payment page.", "He created urgency: “gone in 10 minutes”.", "He got angry and hung up when asked for proof you could check."]
    },
    {
      title: "Roleplay 2: WhatsApp Ghost Pairing", lead: "This shows how a scammer takes over WhatsApp without a SIM swap and without your 6-digit SMS code.",
      name: "Placement Cell?", sub: "Unknown number", ini: "P",
      lines: [
        ["s", "Hi, I'm from your college placement cell / event team. We're verifying student WhatsApp numbers for the hackathon group. Open WhatsApp → Linked Devices → Link a Device → enter this 8-character code I'm sending you."],
        ["y", "Wait, why would a placement group need me to link a device to my personal WhatsApp?"],
        ["s", "It's only for verification, everyone in your class has done it. The code expires in 60 seconds!", "pushes harder"],
        ["y", "Then I'll walk to the placement office and ask them myself.", "ends the call"]
      ],
      ask: "What happens if you enter that code?",
      points: ["The code pairs the attacker's browser with your WhatsApp. No password or SMS code is needed.", "The attacker can then read your chats and message your parents and friends, asking for urgent UPI transfers.", "Your phone keeps working normally, so you may not notice. Check Settings → Linked devices."]
    }
  ];
  const CASES = [
    { tag: "Tirumala Vaikunta Darshan", from: "TTD “Agent”", sub: "+91 9848X XXXXX", msg: [{ t: "Vaikunta Ekadasi VIP Break Darshan tickets available (Trustee Quota). Only 4 slots left for Dec 29! Send Aadhaar + Rs 2,500/head to personal UPI 9848xxxxxx@upi to receive PDF QR pass." }],
      opts: ["Pay for one ticket first to test the agent", "Ignore it and book only on the official TTD website", "Send Aadhaar, but pay after the pass arrives"], ok: 1,
      flags: ["TTD does not sell darshan tickets through WhatsApp agents.", "Official bookings happen only on ttdevasthanams.ap.gov.in or the official TTDevasthanams app.", "A personal UPI ID plus “only 4 slots left” is the classic fake QR pass scam."],
      def: "Never pay a personal UPI ID for temple darshan, concerts or Tatkal tickets. Check the official website yourself." },
    { tag: "Ghost Pairing (Linked Devices)", from: "Campus Alerts", sub: "Unknown or compromised contact", msg: [{ t: "Hey! WhatsApp is verifying active student numbers for campus alerts. Go to Linked Devices → Link with phone number and enter code: K9P4-M2X8 within 60 seconds." }],
      opts: ["Don't enter it, then check Linked devices", "Enter it, because it isn't an OTP", "Forward it to the class group so nobody misses it"], ok: 0,
      flags: ["It abuses WhatsApp's own Linked Devices feature instead of asking for an SMS OTP.", "Once paired, the attacker's browser mirrors your chats and sends scam requests to your contacts."],
      def: "Never enter a link code or scan a QR code that someone else sent. Check Settings → Linked devices every week." },
    { tag: "Wedding card or e-challan .APK", from: "Rahul (school)", sub: "Friend's hijacked account", msg: [{ t: "Warmly inviting you to my cousin's wedding on 30th Dec! Download the digital invitation card here:" }, { file: ["APK", "Wedding_Invitation_2026.apk", "4.2 MB"] }],
      opts: ["Open it, because it came from a friend", "Install it, then delete it if it looks strange", "Don't open it, and call Rahul"], ok: 2,
      flags: ["Real wedding cards or traffic challans are pictures, PDFs or videos. They are never .apk files.", "An .apk is an Android app installer. This kind reads your SMS OTPs, empties UPI accounts and forwards itself to your contacts."],
      def: "Never install .apk files from WhatsApp, Telegram or SMS. Keep Google Play Protect on." },
    { tag: "Boss message: short link and .ZIP", from: "Director's Desk", sub: "Executive / HR impersonation", msg: [{ t: "Urgent from Director's Desk: Review the updated compliance / bonus list before 3 PM:\nhttps://lnkd.in/xxxxxxx\nor open the attached file." }, { file: ["ZIP", "Salary_Revision_2026.zip", "2.8 MB"] }],
      opts: ["Open the link, because lnkd.in belongs to LinkedIn", "Call the director's office on a known number", "Open the ZIP on the college computer instead"], ok: 1,
      flags: ["Short links (lnkd.in, bit.ly) hide the real destination until you click.", ".zip files can carry password-stealing malware dressed up as a PDF.", "The “boss” and the deadline are there to stop you from checking."],
      def: "Check unexpected links and files with a direct voice call. Never run files from a .zip you did not ask for." },
    { tag: "Screen sharing and mule accounts", from: "Bank Support", sub: "Bank / telecom support call", msg: [{ t: "Your credit card has a Rs 48,000 fraud charge! Download AnyDesk / TeamViewer QuickSupport right now and share the 9-digit code so our security team can block the transaction." }],
      opts: ["Hang up and call the number printed on your card", "Install it, but keep the bank app closed", "Ask the caller for an employee ID, then continue"], ok: 0,
      flags: ["Banks never ask you to install AnyDesk, TeamViewer or RustDesk.", "While your screen is shared, scammers read your live OTPs and move your money."],
      def: "Hang up at once. Call the official number on the back of your debit or credit card. Never lend your bank account to anyone: that makes you a money mule." }
  ];
  const STEPS = [
    ["Turn on WhatsApp Scam Alert", "Settings → Account → Scam Alert. It warns you on your own phone when an unknown number sends messages that look like a scam. It is new and still rolling out, so update WhatsApp first. If you can't see it yet, do the next steps and check again later."],
    ["Check your linked devices", "Settings → Linked devices. Log out of every browser or computer you don't recognise. This removes a Ghost Pairing attacker."],
    ["Turn on two-step verification and silence unknown callers", "Settings → Account → Two-step verification, and set a PIN. Then Settings → Privacy → Calls → Silence unknown callers."],
    ["Block APK and screen-sharing traps", "Never install .apk files such as wedding invites, e-challans or electricity bills. Never open AnyDesk or TeamViewer during a support call."],
    ["Save 1930 in your contacts now", "Save it as “Cyber Fraud Helpline”, for yourself and your parents."]
  ];

  function bubble(m, who) {
    const kids = [who && el("span", { class: "who" }, who)];
    if (m.file) kids.push(el("div", { class: "file" }, el("span", { class: "ext" }, m.file[0]), el("div", {}, el("b", {}, m.file[1]), el("small", {}, m.file[2])))); else kids.push(m.t);
    if (m.act) kids.push(el("span", { class: "act" }, ` (${m.act})`));
    return el("div", { class: "bub" + (m.me ? " me" : "") }, kids);
  }
  const phoneHead = (n, s, i) => el("div", { class: "phone-h" }, el("span", { class: "ava" }, i || n[0]), el("div", {}, el("b", {}, n), el("small", {}, s)));

  function roleplayTab() {
    return el("main", { class: "wrap" }, ROLEPLAYS.map((r, n) => {
      const chat = el("div", { class: "chat", role: "log" }), list = el(n ? "ul" : "ol", { hidden: true }, r.points.map(p => el("li", {}, p)));
      let i = 0;
      const next = el("button", { class: "btn", type: "button", onclick: () => { i++; draw(); } }), back = el("button", { class: "btn ghost", type: "button", onclick: () => { i = 0; list.hidden = true; reveal.hidden = false; draw(); } }, "Start again");
      const all = el("button", { class: "btn ghost", type: "button", onclick: () => { i = r.lines.length; draw(); } }, "Show whole script");
      const reveal = el("button", { class: "btn", type: "button", onclick: () => { list.hidden = false; reveal.hidden = true; } }, "Show the answer");
      function draw() {
        chat.replaceChildren(...(i ? r.lines.slice(0, i).map(([w, t, act], j) => { const b = bubble({ t, act, me: w === "y" }, w === "s" ? "Scammer (partner)" : "You"); if (j === i - 1) b.classList.add("in"); return b; }) : [el("div", { class: "bub sys" }, "Press “Start the call” and read each line aloud.")]));
        next.textContent = i ? "Next line" : "Start the call"; next.hidden = all.hidden = i >= r.lines.length; back.hidden = !i;
      }
      draw();
      return el("section", { class: "scene" }, el("h2", {}, r.title), el("p", { class: "lead" }, r.lead),
        el("div", { class: "phone" }, phoneHead(r.name, r.sub, r.ini), chat, el("div", { class: "ctl" }, next, all, back)),
        el("div", { class: "card askbox" }, el("h3", {}, "Pause and ask: " + r.ask), reveal, list));
    }));
  }

  function casesTab() {
    const list = el("div", { class: "caselist" }), play = el("div", { class: "play" });
    let cur = Math.max(0, CASES.findIndex((_, i) => !S.done.includes(i)));
    function draw() {
      const c = CASES[cur], solved = S.done.includes(cur), out = el("div", { role: "status" });
      list.replaceChildren(...CASES.map((x, i) => el("button", { type: "button", class: S.done.includes(i) ? "done" : "", "aria-current": i === cur ? "true" : null, onclick: () => { cur = i; draw(); } }, el("i", {}, S.done.includes(i) ? "✓" : ""), el("span", {}, x.tag))));
      const opts = c.opts.map((o, i) => el("button", { type: "button", disabled: solved, class: solved && i === c.ok ? "right" : "", onclick: e => {
        if (i !== c.ok) { e.currentTarget.className = "wrong"; e.currentTarget.disabled = true; return out.replaceChildren(el("div", { class: "note bad" }, "That is what the scammer hopes for. Look at the message again and pick another.")); }
        S.done.push(cur); save(); report(false); count(); draw();
      } }, o));
      if (solved) {
        const nxt = CASES.findIndex((_, i) => !S.done.includes(i));
        out.append(el("h3", { style: "margin:20px 0 10px" }, "Red flags"), el("ul", { class: "flags" }, c.flags.map(f => el("li", {}, f))), el("div", { class: "note ok" }, el("b", {}, "Protect yourself. "), c.def),
          el("p", { style: "margin-top:16px" }, nxt >= 0 ? el("button", { class: "btn", type: "button", onclick: () => { cur = nxt; draw(); } }, "Next case") : el("b", {}, "All 5 cases solved. Now try the message checker.")));
      }
      play.replaceChildren(el("div", { class: "phone" }, phoneHead(c.from, c.sub), el("div", { class: "chat" }, c.msg.map(m => bubble(m)))), el("div", {}, el("h2", { style: "font-size:1.3rem" }, "What should you do?"), el("div", { class: "opts" }, opts), out));
    }
    draw();
    return el("main", { class: "wrap" }, el("h1", {}, "Five scams going around India now"), el("p", { class: "lead" }, "Read each message as if it had just arrived on your phone. Choose what you would do, then see the red flags."), el("div", { class: "case" }, list, play));
  }

  /* Message checker. Pattern rules only, and it says so. */
  const SAMPLES = [
    ["Tirumala ticket", "Vaikunta Ekadasi VIP Darshan quota available! Send Aadhaar and Rs 2500 to personal UPI 9848xxxxxx@upi in 10 mins. Book: https://ttdevasthanams.ap.gov.in.vip-pass.example/book"],
    ["Wedding .APK", "You are invited! Open Wedding_Invitation_2026.apk to view venue details."],
    ["Boss .ZIP", "Urgent from CEO: Check https://lnkd.in/xxxxxxx and extract Compliance_2026.zip immediately. Don't tell anyone."],
    ["Normal message", "Hi, class starts at 10 tomorrow. Bring your laptop charger."]
  ];
  const RULES = [
    [2, /\.apk\b/i, "Contains an .apk file. This installs an Android app. It is the wedding card and e-challan malware trap."],
    [2, /\.(zip|rar|7z|exe|msi|scr|bat|js|vbs|iso)\b/i, "Contains a compressed or program file. Password-stealing malware often arrives this way."],
    [2, /linked devices?|link with phone|link a device|\b[A-Z0-9]{4}-[A-Z0-9]{4}\b/, "Asks about linked devices or shares a pairing code. This matches WhatsApp Ghost Pairing."],
    [2, /any ?desk|team ?viewer|rust ?desk|quick ?support|screen ?shar/i, "Asks for a screen-sharing app. Banks and companies never need this."],
    [2, /digital arrest|\b(cbi|customs|narcotics|enforcement directorate)\b/i, "Uses the name of the police or an agency. There is no such thing as a “digital arrest” in India."],
    [2, /\b(otp|cvv)\b|\b(upi|atm|your|share|send|enter|tell)\b[^.]{0,20}\b(pin|password)\b/i, "Mentions an OTP, PIN, CVV or password. Never share these with anyone."],
    [2, /(tirumala|\bttd|vaikunta|darshan).*(upi|quota|agent|vip|\bpay|\brs\b|₹)/is, "Matches the fake Tirumala darshan ticket scam. Book only on ttdevasthanams.ap.gov.in."],
    [1, /\b(upi|gpay|phonepe|paytm)\b|[\w.]{3,}@(upi|ybl|okaxis|oksbi|okhdfcbank|okicici|paytm|ibl|axl)\b/i, "Asks for a UPI payment. Check the name and the reason by calling a number you already know."],
    [1, /\b(aadhaar|aadhar|pan card|kyc)\b/i, "Asks for identity documents or KYC. Share these only on an official website you opened yourself."],
    [1, /\b(lnkd\.in|bit\.ly|tinyurl\.com|t\.me|cutt\.ly|rb\.gy|is\.gd|shorturl\.at)\b/i, "Uses a short link that hides the real destination."],
    [1, /\d+ ?min|urgent|immediately|blocked|suspend|slots? left|only \d+|today only|last chance|expire|right now|within \d+/i, "Creates urgency so that you act before you think."],
    [1, /don'?t tell|keep (this|it) (secret|confidential)|do not (call|disclose|tell)|can'?t talk/i, "Asks you to keep it secret or not to call. This stops you from checking."],
    [1, /work from home|part ?time job|daily income|double your|guaranteed return|you (have )?won|lottery|prize/i, "Promises easy money, a prize or an easy job."]
  ];
  const TWO = /\.(co|gov|ac|org|net|nic|edu|res|gen|firm)\.[a-z]{2}$|\.(com|co|org)\.[a-z]{2}$/;
  function links(text) {
    return [...text.matchAll(/https?:\/\/[^\s<>"']+/gi)].map(m => {
      let u; try { u = new URL(m[0].replace(/[),.]+$/, "")); } catch (e) { return null; }
      const h = u.hostname, p = h.split("."), gov = /(^|\.)(gov|nic)\.in$/.test(h);
      const owner = gov ? h : p.slice(TWO.test(h) ? -3 : -2).join(".");
      if (u.username) return [2, `The link has an @ sign. Everything before it is a trick. The real website is ${owner}.`];
      if (!gov && /gov[.-]?in|nic\.in|sbi|hdfc|icici|whatsapp|ttd|uidai|irctc/i.test(h + u.pathname) && !/^(onlinesbi\.sbi|sbi\.co\.in|sbi|hdfcbank\.com|icicibank\.com|whatsapp\.com|irctc\.co\.in)$/.test(owner)) return [2, `The link uses a well-known name, but the website really belongs to ${owner}.`];
      return [gov ? 0 : 1, gov ? `The link goes to ${h}, a real Indian government address.` : `The link goes to ${owner}. Open it only if you know and expect that website.`];
    }).filter(Boolean);
  }
  function check(text) {
    const f = [...links(text), ...RULES.filter(r => r[1].test(text)).map(r => [r[0], r[2]])];
    return { list: f.sort((a, b) => b[0] - a[0]), level: f.some(x => x[0] === 2) ? 2 : f.some(x => x[0] === 1) ? 1 : 0 };
  }
  function checkerTab() {
    const input = el("textarea", { class: "inp", id: "msg", placeholder: "Paste a message, a link or a file name" }), out = el("div", { class: "find", role: "status" });
    const run = () => {
      const t = input.value.trim(); if (!t) { out.replaceChildren(el("div", { class: "note warn" }, "Paste a message or link first.")); return input.focus(); }
      const r = check(t);
      out.replaceChildren(el("div", { class: "note " + ["ok", "warn", "bad"][r.level] }, el("b", {}, ["No known scam patterns found. ", "Be careful. ", "Very likely a scam. "][r.level]), ["That does not prove it is safe. If anything feels odd, call the sender.", "Check with the sender on a number you already have.", "Don't click, pay or reply. Block and report the sender."][r.level]),
        ...r.list.map(([l, m]) => el("div", { class: "note " + ["ok", "warn", "bad"][l] }, m)));
    };
    return el("main", { class: "wrap", style: "max-width:820px" }, el("h1", {}, "Message checker"), el("p", { class: "lead" }, "Paste a suspicious WhatsApp message, short link or file name. The check runs inside your browser, and nothing you paste is sent anywhere."),
      el("div", { class: "ctl", style: "border:0;padding:0" }, SAMPLES.map(([n, t]) => el("button", { type: "button", class: "btn ghost", onclick: () => { input.value = t; run(); } }, n))),
      el("label", { for: "msg", style: "position:absolute;left:-9999px" }, "Message to check"), input, el("button", { class: "btn", type: "button", onclick: run }, "Check for red flags"), out);
  }

  function protectTab() {
    return el("main", { class: "wrap", style: "max-width:860px" }, el("h1", {}, "Protect your WhatsApp and UPI"), el("p", { class: "lead" }, "Take out your phone and do these five steps now. Tick each one when it is done."),
      el("ul", { class: "steps" }, STEPS.map(([b, t], i) => el("li", {}, el("label", {}, el("input", { type: "checkbox", checked: S.steps.includes(i), onchange: e => { S.steps = e.target.checked ? [...S.steps, i] : S.steps.filter(x => x !== i); save(); } }), el("span", {}, el("b", {}, b), el("span", {}, t)))))),
      el("section", { class: "card sos" }, el("a", { class: "n", href: "tel:1930" }, "1930"), el("p", {}, el("b", {}, "Lost money? Call within the first hour. "), "The bank can still freeze the money. Then report at ", el("a", { href: "https://cybercrime.gov.in", target: "_blank", rel: "noopener" }, "cybercrime.gov.in"), ". Report suspicious calls and messages on Chakshu at ", el("a", { href: "https://sancharsaathi.gov.in", target: "_blank", rel: "noopener" }, "sancharsaathi.gov.in"), ".")));
  }

  const stat = el("b"), count = () => { stat.textContent = `${S.done.length} / ${CASES.length}`; };
  function lab() {
    const p = store.get("avniet.profile", {}), body = el("div"), tabs = [["Live roleplay", roleplayTab], ["Scam cases", casesTab], ["Message checker", checkerTab], ["Protect yourself", protectTab]];
    const btns = tabs.map(([n], i) => el("button", { type: "button", role: "tab", onclick: () => show(i) }, n));
    const show = i => { btns.forEach((b, j) => b.setAttribute("aria-selected", i === j)); body.replaceChildren(tabs[i][1]()); };
    count();
    app.replaceChildren(el("div", { class: "sim" }, "Training simulation. No real message is sent and no real account is used."),
      Lab.header("Indian WhatsApp Scam Lab", p.name || "", badge.node, el("div", { class: "stat" }, el("small", {}, "Cases solved"), stat)),
      el("div", { class: "tabbar", role: "tablist" }, btns), body,
      el("footer", { class: "foot" }, "DigiPlanet workshop at AVNIET, 28 and 29 December 2026. ", el("button", { type: "button", style: "background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer", onclick: Lab.clearDevice }, "Clear this device")));
    show(0); sync.flush();
  }
  function checkIn() {
    app.replaceChildren(Lab.header("Indian WhatsApp Scam Lab", "DigiPlanet Cybersecurity & AI Workshop"), el("main", { class: "wrap gate" },
      el("section", {}, el("h1", {}, "Would you fall for it?"), el("p", { class: "lead" }, "Watch two scams played live on stage. Then investigate five more yourself, check a suspicious message, and lock down your own WhatsApp."),
        el("div", { class: "facts" }, [["2", "live roleplays"], ["5", "scam cases"], ["5", "phone fixes"]].map(([a, b]) => el("div", {}, el("b", {}, a), el("span", { class: "muted" }, b))))),
      el("section", { class: "card" }, el("h2", { style: "font-size:1.35rem;margin-bottom:16px" }, "Check in"), Lab.regForm("Open the scam lab", () => { S.in = Date.now(); save(); report(true); lab(); }))));
  }
  if (S.in && store.get("avniet.profile", null)) lab(); else checkIn();
})();
