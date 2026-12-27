"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const press = (all, on) => all.forEach(b => b.setAttribute("aria-pressed", b === on));

const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const near = (e, f, margin = "0px") => new IntersectionObserver(all => all.forEach(x => f(x.isIntersecting)), { rootMargin: margin }).observe(e);
const once = (e, f, part = .45) => { const o = new IntersectionObserver(all => { if (all.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { threshold: part }); o.observe(e); };

/* top bar */
{
  const bar = $("[data-bar]"), menu = $(".bar-menu"), links = $$("nav a", bar), shut = () => { bar.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); };
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", bar.classList.toggle("open")));
  links.forEach(a => a.addEventListener("click", shut)); addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
  near($("[data-hero]"), on => bar.classList.toggle("solid", !on), "-35% 0px 0px 0px");
  const mark = new IntersectionObserver(all => all.forEach(x => { if (x.isIntersecting) links.forEach(a => a.hash === "#" + x.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }), { rootMargin: "-50% 0px -50% 0px" });
  $$("main > section[id]").forEach(s => mark.observe(s));
}

/* embers over the first scene and the weather of the seasons: a canvas that only runs while it is on the screen */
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
drift($("[data-embers]"), w => clamp(Math.round(w / 13), 36, 130),
  (w, h, first) => ({ x: any(0, w), y: first ? any(0, h) : h + 8, r: any(.8, 3), v: any(40, 170), s: any(.6, 2), a: any(0, 6), life: any(.4, 1) }),
  (g, p, dt, w, h) => {
    p.y -= p.v * dt; p.a += p.s * dt; p.x += Math.sin(p.a) * 22 * dt; const f = clamp(p.y / h) * p.life; g.globalAlpha = f; g.globalCompositeOperation = "lighter";
    g.fillStyle = p.r > 2 ? "#ff6a32" : "#ffb27a"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.globalAlpha = f * .25; g.beginPath(); g.arc(p.x, p.y, p.r * 3.2, 0, 7); g.fill(); return p.y > -10;
  });

/* the long rows fetch their pictures two screens early, so a jump from the menu never lands on an empty one */
$$(".era, .faces, .bond").forEach(part => near(part, on => { if (on) $$("img", part).forEach(i => i.loading = "eager"); }, "200% 0px"));

/* what follows the scroll */
{
  const hero = $("[data-hero]"), battle = $("[data-paint]"), steps = $$("[data-step]", battle), era = $("[data-rail]"), box = $(".rail-box", era), rail = $(".rail", era);
  let way = 0, asked = false;
  const lay = () => {
    const wide = !STILL && innerWidth > 900 && innerWidth > innerHeight * 1.15 && innerHeight >= 600;
    battle.classList.toggle("pinned", wide); if (!wide) steps.forEach(s => s.removeAttribute("style")); era.classList.toggle("pinned", wide); rail.style.transform = ""; box.tabIndex = wide ? -1 : 0;
    way = wide ? Math.max(0, rail.scrollWidth - innerWidth) : 0; era.style.height = wide ? `${innerHeight + way * .75}px` : ""; draw();
  };
  const at = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
  const draw = () => {
    asked = false; if (STILL) return;
    hero.style.setProperty("--s", clamp(scrollY / innerHeight).toFixed(4));
    if (!battle.classList.contains("pinned")) return;
    const p = at(battle) * (steps.length - .6);
    const inked = i => i ? clamp((p - i + .75) / .55) : 1;   // a scene not begun or painted over is not drawn, a finished one needs no mask
    steps.forEach((s, i) => { const w = inked(i); s.style.opacity = w <= 0 || (i + 1 < steps.length && inked(i + 1) >= 1) ? 0 : 1; s.style.maskImage = s.style.webkitMaskImage = w >= 1 ? "none" : ""; s.style.setProperty("--w", `${((1 - w) * 100).toFixed(2)}%`); s.style.setProperty("--z", (1 + .1 * clamp(1 - (p - i + .75) / 1.6)).toFixed(4)); });
    box.scrollLeft = 0; rail.style.transform = `translate3d(${(-at(era) * way).toFixed(1)}px,0,0)`;
  };
  addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener("resize", lay); lay(); document.fonts?.ready.then(lay);
}

/* the finishing move of the chosen officer; the pictures are ready before the stroke begins */
{
  const stage = $("[data-stage]"), picks = $$("[data-strike]", stage), man = $("[data-man]"), light = $("[data-light]"), name = $("[data-name]"), house = $("[data-house]"); let turn = 0;
  const strike = async b => {
    const n = b.dataset.strike, mine = ++turn, src = [`img/fig-${n}.webp`, `img/light-${n}.webp`, `img/name-${n}.webp`]; press(picks, b);
    await Promise.all(src.map(s => { const i = new Image(); i.src = s; return i.decode().catch(() => {}); })); if (mine !== turn) return;
    stage.classList.remove("strike"); [man.src, light.src, name.src] = src; man.alt = b.textContent; name.alt = b.dataset.move; house.textContent = b.dataset.by; stage.style.setProperty("--tint", b.dataset.tint);
    void stage.offsetWidth; stage.classList.add("strike");
  };
  picks.forEach(b => b.addEventListener("click", () => strike(b))); once(stage, () => { if (!turn) strike(picks[0]); });
}

/* the film loads when it comes near and stops when it leaves */
{
  const film = $("[data-film]"), stop = $("[data-pause]"); let held = STILL;
  const show = () => { stop.textContent = held ? "재생" : "멈춤"; stop.setAttribute("aria-pressed", held); };
  const play = () => { if (!film.src) film.src = film.dataset.film; film.play().catch(() => { held = true; show(); }); };
  near(film, on => { if (on && !held) play(); else film.pause(); }, "120px");
  stop.addEventListener("click", () => { held = !held; show(); if (held) film.pause(); else play(); }); show();
}

/* original and remastered */
{
  const part = $("[data-swap]"), swap = $(".swap", part), looks = $$("[data-look]", part), scenes = $$("[data-scene]", part), under = $("[data-under]"), over = $("[data-over]");
  const look = f => { swap.classList.toggle("old", f === "f2"); press(looks, looks.find(b => b.dataset.look === f)); };
  looks.forEach(b => b.addEventListener("click", () => look(b.dataset.look)));
  scenes.forEach(b => b.addEventListener("click", () => {
    press(scenes, b); for (const [i, f, word] of [[under, "f2", "원작"], [over, "f3", "리마스터"]]) { i.src = `img/compare-${b.dataset.scene}-${f}.webp`; i.alt = `${word} 그래픽의 ${b.textContent}`; }
  }));
  if (!STILL) { look("f2"); once(swap, () => setTimeout(() => look("f3"), 700), .6); }
}

/* four seasons, each with its own weather */
{
  const part = $("[data-season]"), picks = $$(".season-picks button", part); let now = 0;
  const born = (w, h, first) => ({ x: any(-.1, 1.05) * w, y: first ? any(0, h) : -12, r: any(0, 6), k: any(.5, 1), kind: now, tint: Math.random() });
  const step = (g, p, dt, w, h) => {
    if (p.kind !== now) return false;
    const v = [58, 980, 74, 66][now] * (.5 + p.k); p.y += v * dt; p.r += dt * (1 + p.k); p.x += [26 + 30 * Math.sin(p.r), 160, 34 * Math.sin(p.r * 1.3) + 14, 18 * Math.sin(p.r)][now] * dt;
    g.globalAlpha = .35 + .5 * p.k;
    if (now === 1) { g.strokeStyle = "#dcecff"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 4, p.y - 26 * p.k); g.stroke(); }
    else if (now === 3) { g.fillStyle = "#fff"; g.beginPath(); g.arc(p.x, p.y, 1.2 + 2.8 * p.k, 0, 7); g.fill(); }
    else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .5 * Math.abs(Math.sin(p.r * 1.7))); g.fillStyle = now ? (p.tint > .5 ? "#d9481c" : "#a82a17") : (p.tint > .5 ? "#ffd3e0" : "#ffb0c9"); g.beginPath(); const s = (now ? 9 : 6) * (.6 + p.k); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .9, s, 0); g.quadraticCurveTo(0, s * .9, -s, 0); g.fill(); g.restore(); }
    return p.y < h + 30;
  };
  const again = drift($("[data-weather]"), w => clamp(Math.round(w / (now === 1 ? 7 : 14)), 30, 220), born, step);
  picks.forEach((b, i) => b.addEventListener("click", () => { press(picks, b); part.dataset.season = now = i; again?.(); }));
}

/* faces: the walls move only while they are seen */
{
  const walls = $(".walls"), tabs = $$("[data-face]"), names = { original: "원작", remaster: "리마스터", "3ds": "3DS" };
  near(walls, on => walls.classList.toggle("near", on));
  tabs.forEach(b => b.addEventListener("click", () => {
    press(tabs, b); $$("[data-set]").forEach(i => { i.src = `img/face-${b.dataset.face}-${i.dataset.set}.webp`; i.alt = `${b.textContent}, ${names[i.dataset.set]} 얼굴`; });
  }));
}

/* eight doors */
{
  const doors = $$("[data-panels] button"), open = d => doors.forEach(x => x.setAttribute("aria-expanded", x === d));
  doors.forEach(d => { d.addEventListener("click", () => open(d)); d.addEventListener("focus", () => open(d)); d.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") open(d); }); });
}

/* release.js decides what the download part shows */
const R = window.RELEASE || {}, files = (R.files || []).filter(f => f.url && f.sha256);
const size = n => n >= 1e9 ? (n / 1e9).toFixed(2) + "GB" : Math.round(n / 1e6) + "MB";
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
if (files.length) {
  $("[data-soon]").hidden = true; $("[data-ready]").hidden = false;
  $("[data-version]").textContent = [R.version, R.date].filter(Boolean).join(", ");
  $("[data-state]").textContent = `${R.version}, ${size(files.reduce((n, f) => n + f.size, 0))}, Windows 10, 11 (64비트)`;
  for (const f of files) {
    const li = el("li"), a = el("a", "내려받기", "button"); a.href = f.url;
    li.append(el("strong", f.name), el("small", `${f.file}, ${size(f.size)}`), el("small", `SHA-256 ${f.sha256}`, "hash"), a); $("[data-files]").append(li);
  }
  $$("[data-release]").forEach(e => { e.hidden = false; });
}
if (/^[\w-]{11}$/.test(R.youtube || "")) {
  const f = el("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${R.youtube}`; f.title = "삼국지 V User Remake 트레일러"; f.allow = "fullscreen; picture-in-picture"; f.allowFullscreen = true; f.loading = "lazy";
  $("[data-video]").append(f); $("#trailer").hidden = false;
}
if (R.issues && files.length) { const p = $("[data-issues]"); p.hidden = false; $("a", p).href = R.issues; }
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
