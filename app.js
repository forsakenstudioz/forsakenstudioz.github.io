{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// All text from projects.js is shown as plain text, never as HTML. Only pic holds drawings.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = p => typeof p.icon === 'string'
  ? `<span class="ic"><img src="img/${esc(p.icon)}" alt="" width="256" height="256" draggable="false"></span>`
  : `<span class="ic" style="background:${p.icon[0]}"><svg viewBox="18 18 72 72" fill="#fff" aria-hidden="true">${p.icon[1]}</svg></span>`;
const link = p => `<a href="#${p.id}" aria-label="${esc(p.name)}" draggable="false">${icon(p)}</a>`;

const picture = p => p.pic || (p.shot
  ? `<img class="shot" loading="lazy" src="img/${esc(p.shot)}" alt="Screenshot of ${esc(p.name)}">`
  : icon(p).replace('class="ic"', 'class="ic huge"'));

// ---- Page content ----
$('#pile').innerHTML = $('#dock').innerHTML = PROJECTS.map(link).join('');
$('#index').innerHTML = PROJECTS.map(p =>
  `<a href="#${p.id}" data-on="${esc(p.on.join())}">${icon(p)}<span><b>${esc(p.name)}</b><small>${esc(p.tag)}</small></span></a>`).join('');
$('#details').innerHTML = PROJECTS.map(p => `
  <article id="${p.id}" style="--c:${p.c}">
    <div class="stage">${picture(p)}</div>
    <div>
      <div class="head">${icon(p)}<div><h2>${esc(p.name)}</h2><p>${esc(p.needs)}</p></div></div>
      <p class="tag">${esc(p.tag)}</p><p>${esc(p.text)}</p>
      <ul>${p.feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      <p class="note">${esc(p.note)}</p>
      <div class="links">${p.links.map(([t, u]) => `<a class="btn main" href="${esc(u)}">${esc(t)}</a>`).join('')}${p.repo ? `<a class="btn" href="${esc(p.repo)}">${esc(p.name)} on GitHub</a>` : ''}</div>
    </div>
  </article>`).join('');

const kinds = ['All', ...new Set(PROJECTS.flatMap(p => p.on))];
$('#chips').innerHTML = kinds.map((k, i) => `<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
$('#chips').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('#index a').forEach(a => a.hidden = b.textContent !== 'All' && !a.dataset.on.split(',').includes(b.textContent));
};

// ---- Small live pictures ----
if ($('.rain')) $('.rain').innerHTML = Array.from({ length: 11 }, (_, i) => icon(PROJECTS[(i % 4 * 3 + 1) % PROJECTS.length])).join('');
$$('.rain .ic').forEach((e, i) => {
  const s = 26 + i * 17 % 34, st = e.style;
  st.setProperty('--s', s + 'px'); st.left = (i * 37 % 86) + '%'; st.opacity = .45 + s / 110;
  st.setProperty('--d', 5.6 - s / 18 + 's'); st.setProperty('--w', -i * .73 + 's');
  st.setProperty('--r', (i * 53 % 80 - 40) + 'deg'); st.setProperty('--y', i * 36 + 'px');
});
$$('.wave b').forEach((b, i) => b.style.setProperty('--h', 40 + 40 * Math.sin(i * .9) * Math.cos(i * .37)));
const tick = () => {
  const d = new Date();
  $('#now').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false });
  $('#day').textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
};
if ($('#now')) { tick(); setInterval(tick, 5000); }
if ($('#sheet')) $('#sheet').innerHTML = [1, 2, 3, 4, 5, 6].map((q, i) => `<div><span>${q}</span>${[...'ABCD'].map((l, j) =>
  `<button type="button" aria-label="Question ${q}, ${l}" aria-pressed="${i < 4 && j === [1, 3, 0, 2][i]}">${l}</button>`).join('')}</div>`).join('');
if ($('#sheet')) $('#sheet').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const on = b.getAttribute('aria-pressed') === 'true';
  b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b && !on));
};

// ---- Smooth scrolling ----
let lenis;
if (!calm && window.Lenis) {
  lenis = new Lenis({ lerp: .11 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || !lenis || e.defaultPrevented) return;
  const to = $(a.getAttribute('href')); if (!to) return;
  e.preventDefault();
  history.replaceState(null, '', a.getAttribute('href'));
  lenis.scrollTo(to, { offset: to.id === 'top' ? 0 : -24, duration: 1.2, onComplete: () => { to.tabIndex = -1; to.focus({ preventScroll: true }); } });
});
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

// ---- Dock: appears after the first screen and marks the app in view ----
const dock = $('#dock');
const heroSeen = new IntersectionObserver(([e]) => dock.classList.toggle('up', !e.isIntersecting), { rootMargin: '-40% 0px 0px' });
heroSeen.observe($('header'));
const inView = new IntersectionObserver(es => es.forEach(e => {
  const a = dock.querySelector(`[href="#${e.target.id}"]`);
  if (!e.isIntersecting) return a.removeAttribute('aria-current');
  a.setAttribute('aria-current', 'true');
  dock.scrollTo({ left: a.offsetLeft - dock.clientWidth / 2 + 25, behavior: calm ? 'auto' : 'smooth' });
}), { rootMargin: '-50% 0px -50% 0px' });
$$('article').forEach(a => inView.observe(a));

// Name above the icon under the mouse (or keyboard focus). It sits outside the dock,
// because the dock scrolls sideways and would cut it off.
const tip = document.body.appendChild(document.createElement('div'));
tip.id = 'tip'; tip.setAttribute('aria-hidden', 'true');
let tipFor = null;
const showTip = a => {
  tipFor = a; tip.classList.toggle('on', !!a);
  if (!a) return;
  tip.textContent = a.getAttribute('aria-label');
  const r = a.getBoundingClientRect(), half = tip.offsetWidth / 2 + 8;
  tip.style.left = Math.max(half, Math.min(document.documentElement.clientWidth - half, r.left + r.width / 2)) + 'px';
  tip.style.top = dock.getBoundingClientRect().top - 10 + 'px';
};
dock.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') showTip(e.target.closest('a')); });
dock.addEventListener('pointerleave', () => showTip(null));
dock.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) showTip(e.target); });
dock.addEventListener('focusout', () => showTip(null));
dock.addEventListener('scroll', () => tipFor && showTip(tipFor));

// ---- Falling icons: circles with gravity that bump, settle and can be thrown ----
const pile = $('#pile');
let W, H, S, R;
const size = () => {
  W = pile.clientWidth; H = pile.clientHeight; S = Math.max(62, Math.min(116, W / 9.5)); R = S * .54;
  pile.style.setProperty('--s', S + 'px');
};
size();
if (!calm) {
  pile.classList.add('live');
  const bs = [...pile.children].map((el, i) => ({ el, x: R + (i * .381966 % 1) * (W - 2 * R), y: -R - i * S * .75, vx: (i % 5 - 2) * 40, vy: 0, a: (i * 47 % 60) - 30 }));
  let held = null, moved = 0, visible = true, still = 0, last = 0, running = false;
  const step = dt => {
    for (const b of bs) {
      if (b === held) continue;
      b.vy += 2000 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .995;
      if (b.y > H - R) { b.y = H - R; b.vy *= -.32; b.vx *= .97; if (Math.abs(b.vy) < 40) b.vy = 0; }
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .5; }
      if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .5; }
    }
    for (let k = 0; k < 4; k++) for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const p = bs[i], q = bs[j], dx = q.x - p.x || .01, dy = q.y - p.y, d = Math.hypot(dx, dy), o = 2 * R - d;
      if (o <= 0) continue;
      const nx = dx / d, ny = dy / d, mp = p === held ? 0 : q === held ? 1 : .5;
      p.x -= nx * o * mp; p.y -= ny * o * mp; q.x += nx * o * (1 - mp); q.y += ny * o * (1 - mp);
      const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (v < 0) { const m = v * .62; if (p !== held) { p.vx += m * nx; p.vy += m * ny; } if (q !== held) { q.vx -= m * nx; q.vy -= m * ny; } }
    }
    for (const b of bs) { b.x = Math.max(R, Math.min(W - R, b.x)); b.y = Math.min(H - R, b.y); }
  };
  const draw = () => bs.forEach(b => b.el.style.transform = `translate(${b.x - S / 2}px,${b.y - S / 2}px) rotate(${b.a}deg)`);
  const loop = t => {
    if (!visible) { running = false; return; }
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    const was = bs.map(b => [b.x, b.y]);
    step(dt / 2); step(dt / 2);
    let most = 0;
    bs.forEach((b, i) => { const dx = b.x - was[i][0]; most = Math.max(most, Math.abs(dx), Math.abs(b.y - was[i][1])); if (Math.abs(dx) > .15) b.a += dx / R * 40; });
    draw();
    still = most < .25 && !held ? still + 1 : 0;
    if (still > 30) { running = false; return; }          // settled: stop using the processor
    requestAnimationFrame(loop);
  };
  // Most of the pile is already there on arrival; the last few drop in.
  const late = bs.splice(-5);
  for (let i = 0; i < 700; i++) step(.008);
  late.forEach((b, i) => { b.y = -R - i * S * 1.6; bs.push(b); });
  draw();
  const wake = () => { still = 0; if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const onScreen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
  onScreen.observe(pile);
  new ResizeObserver(() => { size(); wake(); }).observe(pile);

  let px, py, pt;
  pile.addEventListener('pointerdown', e => {
    const b = bs.find(b => b.el.contains(e.target)); if (!b || e.button) return;
    held = b; moved = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp; b.vx = b.vy = 0; wake();
  });
  addEventListener('pointermove', e => {
    if (!held) return;
    const dx = e.clientX - px, dy = e.clientY - py, dt = Math.max(8, e.timeStamp - pt) / 1000;
    moved += Math.hypot(dx, dy); held.x += dx; held.y += dy;
    held.vx = Math.max(-2200, Math.min(2200, dx / dt)); held.vy = Math.max(-2200, Math.min(2200, dy / dt));
    px = e.clientX; py = e.clientY; pt = e.timeStamp; still = 0;
  });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { held = null; });
  pile.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } });
}
}
