"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const press = (all, on) => all.forEach(b => b.setAttribute("aria-pressed", b === on));

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches, SAVE = !!navigator.connection?.saveData, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const near = (e, f, margin = "0px") => new IntersectionObserver(all => all.forEach(x => f(x.isIntersecting)), { rootMargin: margin }).observe(e);
const once = (e, f, part = .45) => { const o = new IntersectionObserver(all => { if (all.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: part }); o.observe(e); };

/* the chapter on the screen is marked on the plate */
{
  const links = $$(".rail nav a"), row = $(".rail nav");
  const mark = new IntersectionObserver(all => all.forEach(x => {
    if (!x.isIntersecting) return;
    links.forEach(a => { const on = a.hash === "#" + (x.target.id === "features" ? "about" : x.target.id); if (on) { a.setAttribute("aria-current", "true"); if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: a.offsetLeft - 60, behavior: STILL ? "auto" : "smooth" }); } else a.removeAttribute("aria-current"); });
  }), { rootMargin: "-40% 0px -55% 0px" });
  $$("main > section[id], .home").forEach(s => mark.observe(s));
}

/* a click on a screen shows it as large as the window */
{
  const box = $("[data-dialog]"), big = $("img", box), words = $("p", box);
  $$("[data-zoom]").forEach(s => s.addEventListener("click", () => { const i = $("img", s); big.src = i.src; big.alt = words.textContent = i.alt; box.showModal(); }));
  box.addEventListener("click", () => box.close());
}

/* the weather of the seasons: a canvas that only runs while it is on the screen */
function drift(canvas, count, born, step) {
  if (STILL) return;
  const g = canvas.getContext("2d"); let w = 0, h = 0, on = false, last = 0, all = [];
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); all = Array.from({ length: count(w) }, () => born(w, h, true)); };
  const run = t => {
    if (!on) return;
    const dt = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, w, h);
    all.forEach((p, i) => { if (!step(g, p, dt, w, h)) all[i] = born(w, h, false); }); requestAnimationFrame(run);
  };
  size(); new ResizeObserver(size).observe(canvas);
  near(canvas, v => { if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(run); } else if (!v) on = false; });
  return size;
}
const any = (a, b) => a + Math.random() * (b - a);

/* sparks over the title */
drift($("[data-embers]"), w => clamp(Math.round(w / 14), 30, 110),
  (w, h, first) => ({ x: any(0, 1.05) * w, y: first ? any(0, h) : h + 6, r: any(0, 6), k: any(.3, 1) }),
  (g, p, dt, w, h) => {
    p.y -= (26 + 60 * p.k) * dt; p.r += dt * 1.4; p.x += (-14 + 16 * Math.sin(p.r)) * dt;
    g.globalAlpha = clamp(p.y / h, 0, .9) * (.55 + .35 * Math.sin(p.r * 3)); g.fillStyle = p.k > .65 ? "#ffd08a" : "#ff8a3c"; g.beginPath(); g.arc(p.x, p.y, .8 + 1.5 * p.k, 0, 7); g.fill();
    return p.y > -8;
  });

/* the finishing move of the chosen officer; the pictures are ready before the stroke begins */
{
  const stage = $("[data-stage]"), picks = $$("[data-strike]", stage), man = $("[data-man]"), light = $("[data-light]"), name = $("[data-name]"), house = $("[data-house]"); let turn = 0;
  const strike = async b => {
    const n = b.dataset.strike, mine = ++turn, src = [`img/fig-${n}.webp`, `img/light-${n}.avif`, `img/name-${n}.webp`]; press(picks, b);
    await Promise.all(src.map(s => { const i = new Image(); i.src = s; return i.decode().catch(() => {}); })); if (mine !== turn) return;
    stage.classList.remove("strike"); [man.src, light.src, name.src] = src; man.alt = b.textContent; name.alt = b.dataset.move; house.textContent = b.dataset.by; stage.style.setProperty("--tint", b.dataset.tint);
    void stage.offsetWidth; stage.classList.add("strike");
  };
  picks.forEach(b => b.addEventListener("click", () => strike(b))); once(stage, () => { if (!turn) strike(picks[0]); });
}

/* films load after the page and only play while they are seen; whoever saves data or wants no motion starts them by hand */
$$("[data-film]").forEach(film => {
  const stop = $("[data-pause]", film.parentElement); let held = STILL || SAVE, seen = false, ready = document.readyState === "complete";
  const show = () => { stop.textContent = held ? "재생" : "멈춤"; stop.setAttribute("aria-pressed", held); };
  const play = () => { if (!film.src) film.src = film.dataset.film; film.play().catch(() => { if (seen && !document.hidden) { held = true; show(); } }); };
  const follow = () => { if (seen && ready && !held) play(); else film.pause(); };
  near(film, on => { seen = on; follow(); }, "80px"); if (!ready) addEventListener("load", () => { ready = true; follow(); });
  stop.addEventListener("click", () => { held = !held; show(); if (held) film.pause(); else play(); }); show();
});

/* one map in four seasons: every slip has its own weather */
{
  const canvas = $("[data-weather]");
  const born = (w, h, first) => { const now = Math.floor(any(0, 4)) || 0; return { x: any(now, now + 1) * w / 4, y: first ? any(0, h) : -12, r: any(0, 6), k: any(.5, 1), now, tint: Math.random() }; };
  const step = (g, p, dt, w, h) => {
    const now = p.now, a = now * w / 4, b = a + w / 4; p.y += [58, 980, 74, 66][now] * (.5 + p.k) * dt; p.r += dt * (1 + p.k); p.x += [26 + 30 * Math.sin(p.r), 160, 34 * Math.sin(p.r * 1.3) + 14, 18 * Math.sin(p.r)][now] * dt;
    if (p.x < a + 6 || p.x > b - 6) p.x = p.x < a + 6 ? b - 6 : a + 6;
    g.globalAlpha = .35 + .5 * p.k;
    if (now === 1) { g.strokeStyle = "#dcecff"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 4, p.y - 26 * p.k); g.stroke(); }
    else if (now === 3) { g.fillStyle = "#fff"; g.beginPath(); g.arc(p.x, p.y, 1.2 + 2.8 * p.k, 0, 7); g.fill(); }
    else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .5 * Math.abs(Math.sin(p.r * 1.7))); g.fillStyle = now ? (p.tint > .5 ? "#d9481c" : "#a82a17") : (p.tint > .5 ? "#ffd3e0" : "#ffb0c9"); g.beginPath(); const s = (now ? 9 : 6) * (.6 + p.k); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .9, s, 0); g.quadraticCurveTo(0, s * .9, -s, 0); g.fill(); g.restore(); }
    return p.y < h + 30;
  };
  drift(canvas, w => w ? clamp(Math.round(w / 9), 60, 190) : 0, born, step);
}

/* release.js decides what the download part shows */
const R = window.RELEASE || {}, files = (R.files || []).filter(f => f.sha256), ready = files.every(f => f.url);
const size = n => n >= 1e9 ? (n / 1e9).toFixed(2) + "GB" : Math.round(n / 1e6) + "MB";
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
if (files.length) {
  $("[data-soon]").hidden = true; $("[data-ready]").hidden = false;
  $("[data-version]").textContent = `버전 ${R.version}, ${R.date}`; $("[data-later]").hidden = ready;
  $$("[data-state]").forEach(e => { e.textContent = `버전 ${R.version}, ${ready ? size(files.reduce((n, f) => n + f.size, 0)) : "다운로드 준비 중"}`; });
  if (ready && files.length === 1) $$("[data-get]").forEach(a => { a.href = files[0].url; });   // one file: the first screen's button starts it at once
  for (const f of files) {
    const li = el("li"); li.append(el("strong", f.name), el("small", `${f.file}, ${size(f.size)}`), el("small", `SHA-256 ${f.sha256}`, "hash")); $("[data-files]").append(li);
    if (f.url) { const a = el("a", "다운로드", "button"); a.href = f.url; li.append(a); }
  }
  $$("[data-release]").forEach(e => { e.hidden = false; });
}
if (/^[\w-]{11}$/.test(R.youtube || "")) {
  const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${R.youtube}`; f.title = "삼국지 V User Remake 트레일러"; f.allow = "fullscreen; picture-in-picture"; f.allowFullscreen = true; f.loading = "lazy";
  $("[data-video]").append(f); $("#trailer").hidden = false;
}
if (R.report) {
  const form = $("[data-report]"), list = $("[data-attached]"), said = $("[data-sent]"), send = $("button", form), MB = 1048576; let files = [], busy = false;
  $("#report").hidden = false; $$("[data-report-link]").forEach(a => { a.hidden = false; }); $("[data-issues]").href = R.issues;
  const say = (text, bad) => { said.textContent = text; said.classList.toggle("bad", !!bad); };
  const show = () => {
    list.replaceChildren(...files.map(f => {
      const li = el("li"), out = el("button", "빼기"); out.type = "button"; out.setAttribute("aria-label", `${f.name} 빼기`);
      if (f.image) { const i = el("img"); i.src = f.image; i.alt = ""; li.append(i); }
      out.onclick = () => { if (busy) return; if (f.image) URL.revokeObjectURL(f.image); files = files.filter(x => x !== f); show(); };
      li.append(el("span", `${f.name}, ${f.blob.size < MB ? Math.ceil(f.blob.size / 1024) + "KB" : (f.blob.size / MB).toFixed(1) + "MB"}`), out); return li;
    }));
  };
  const lighter = async file => {   // a picture over 4MB is saved again as WebP in the same size
    const bitmap = await createImageBitmap(file), c = el("canvas"); c.width = bitmap.width; c.height = bitmap.height; c.getContext("2d").drawImage(bitmap, 0, 0);
    const blob = await new Promise(done => c.toBlob(done, "image/webp", .92)); return blob && blob.type === "image/webp" && blob.size < file.size ? blob : file;
  };
  const add = async given => {
    if (busy) return;
    for (const file of given) {
      let blob = file, name = file.name || "paste.png"; const image = /\.(png|jpe?g|webp)$/i.test(name);
      if (!image && !/\.(s5|json|zip)$/i.test(name)) { say(`${name}: 그림(PNG, JPG, WebP), 저장 파일(S5, JSON), ZIP만 첨부할 수 있습니다.`, true); continue; }
      if (image && file.size > 4 * MB) { try { blob = await lighter(file); if (blob !== file) name = name.replace(/\.\w+$/, ".webp"); } catch { } }
      if (files.length >= 6) { say("첨부는 여섯 개까지 받습니다.", true); break; }
      if (blob.size > (/\.zip$/i.test(name) ? 20 : 8) * MB || files.reduce((n, f) => n + f.blob.size, blob.size) > 20 * MB) { say(`${name}: 파일 하나는 8MB(ZIP은 20MB), 모두 합쳐 20MB까지 받습니다.`, true); continue; }
      files.push({ name, blob, image: image && URL.createObjectURL(blob) }); say("");
    }
    show();
  };
  const base64 = blob => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result.split(",")[1] || ""); r.onerror = () => fail(r.error); r.readAsDataURL(blob); });
  $("[data-files-in]").addEventListener("change", e => { const given = [...e.target.files]; e.target.value = ""; add(given); });
  form.addEventListener("paste", e => { const given = [...(e.clipboardData?.files || [])]; if (given.length) { e.preventDefault(); add(given); } });
  const drop = $("[data-drop]");
  ["dragenter", "dragover"].forEach(t => form.addEventListener(t, e => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); drop.classList.add("over"); } }));
  form.addEventListener("dragleave", e => { if (!form.contains(e.relatedTarget)) drop.classList.remove("over"); });
  form.addEventListener("drop", e => { if (!e.dataTransfer.files.length) return; e.preventDefault(); drop.classList.remove("over"); add([...e.dataTransfer.files]); });
  const REASON = { size: "첨부가 너무 큽니다. 몇 개를 빼고 다시 보내 주세요.", type: "받을 수 없는 파일이 있습니다. 그림, 저장 파일, ZIP만 첨부해 주세요.", storage: "지금은 첨부를 받을 수 없습니다. 첨부를 빼고 글만 보내 주세요.", full: "오늘 받을 수 있는 신고가 모두 찼습니다. 내일 다시 보내 주세요.", busy: "신고가 몰리고 있습니다. 잠시 뒤 다시 보내 주세요." };
  form.addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    busy = send.disabled = true; say("보내는 중입니다. 이 페이지를 닫지 말아 주세요.");
    try {
      const report = Object.fromEntries(new FormData(form)); report.files = [];
      report.version = files.map(f => /^S5UR-bug-([\d.]+)_/.exec(f.name)).find(Boolean)?.[1] || "";   // the game puts its version into the name of the F10 bundle
      for (const f of files) report.files.push({ name: f.name, data: await base64(f.blob) });
      const answer = await (await fetch(R.report, { method: "POST", body: JSON.stringify(report), signal: AbortSignal.timeout(120000) })).json();   // a plain text body: the web app cannot answer a preflight
      if (answer.ok) {
        files.forEach(f => f.image && URL.revokeObjectURL(f.image)); files = []; show(); form.reset();
        say(`접수했습니다. 접수 번호는 ${answer.number}번입니다.`);
      } else say(REASON[answer.reason] || "보내지 못했습니다. 잠시 뒤 다시 보내 주세요.", true);
    } catch { say("보냈는지 확인하지 못했습니다. 인터넷 연결을 확인하고 다시 보내 주세요.", true); }
    busy = send.disabled = false;
  });
}
if ((R.notes || []).length) {
  const box = $("[data-notes]"); box.hidden = false;
  for (const n of R.notes) { const u = el("ul"); n.items.forEach(t => u.append(el("li", t))); box.append(el("strong", `${n.version}, ${n.date}`), u); }
}

/* SHA-256 of a file of any size, read piece by piece (crypto.subtle needs the whole file in memory) */
class Sha256 {
  static K = (() => { const k = [], prime = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }; for (let n = 2; k.length < 64; n++) if (prime(n)) k.push((Math.cbrt(n) % 1) * 2 ** 32 | 0); return new Int32Array(k); })();
  h = new Int32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]); w = new Int32Array(64); rest = new Uint8Array(0); length = 0;
  blocks(d) {
    const { h, w } = this, K = Sha256.K, n = d.length - d.length % 64;
    for (let o = 0; o < n; o += 64) {
      for (let i = 0, p = o; i < 16; i++, p += 4) w[i] = d[p] << 24 | d[p + 1] << 16 | d[p + 2] << 8 | d[p + 3];
      for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) | 0; }
      let [a, b, c, e4, e, f, g, k] = h;
      for (let i = 0; i < 64; i++) {
        const t = k + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + w[i] | 0;
        const u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
        k = g; g = f; f = e; e = e4 + t | 0; e4 = c; c = b; b = a; a = t + u | 0;
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += e4; h[4] += e; h[5] += f; h[6] += g; h[7] += k;
    }
    return d.subarray(n);
  }
  add(d) { this.length += d.length; if (this.rest.length) { const j = new Uint8Array(this.rest.length + d.length); j.set(this.rest); j.set(d, this.rest.length); d = j; } this.rest = this.blocks(d).slice(); }
  end() {
    const r = this.rest, p = new Uint8Array(r.length < 56 ? 64 : 128), v = new DataView(p.buffer); p.set(r); p[r.length] = 0x80;
    v.setUint32(p.length - 8, Math.floor(this.length / 2 ** 29)); v.setUint32(p.length - 4, this.length * 8 % 2 ** 32); this.blocks(p);
    return [...this.h].map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
}
window.Sha256 = Sha256;
$("[data-check]").addEventListener("change", async e => {
  const file = e.target.files[0], out = $("[data-result]"); if (!file) return;
  const hash = new Sha256(), step = 8 << 20;
  try {
    for (let at = 0; at < file.size; at += step) { hash.add(new Uint8Array(await file.slice(at, at + step).arrayBuffer())); out.textContent = `${file.name} 파일을 확인하고 있습니다. ${Math.floor(Math.min(at + step, file.size) / file.size * 100)}%`; await new Promise(r => setTimeout(r)); }
    const got = hash.end(), same = files.find(f => f.sha256.toLowerCase() === got);
    out.textContent = same ? `일치합니다. ${same.name} (${same.file})` : `일치하지 않습니다. 실행하지 말고 다시 내려받아 주세요. 받은 파일의 값: ${got}`;
  } catch { out.textContent = "파일을 읽지 못했습니다. 다시 골라 주세요."; }
  e.target.value = "";
});
