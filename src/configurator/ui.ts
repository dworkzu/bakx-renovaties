/** Connects scrolling and the controls to the 3D viewer. The viewer (three.js) loads on the visitor's first interaction, so the page itself stays fast. */
import { categories, chapters, styles, order, HANDOFF_KEY, type State } from './options';
import type { createViewer } from './viewer';

const root = document.querySelector<HTMLElement>('[data-cfg]');
if (root) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = <T extends HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const stage = $('[data-stage]'), canvas = $<HTMLCanvasElement>('[data-canvas]'), poster = $<HTMLImageElement>('[data-poster]');
  const range = $<HTMLInputElement>('[data-range]'), panel = $('[data-panel]'), tools = $('[data-tools]'), story = $('[data-story]'), veil = $('[data-veil]');
  const split = $('[data-split]'), handle = $('[data-handle]'), status = $('[data-status]'), summary = $('[data-summary]');
  const header = document.querySelector<HTMLElement>('.site-header');
  const chapterEls = all('[data-chapter]'), navEls = all('[data-to]'), line = $('[data-line]'), nowEl = $('[data-now]');

  let plan: State = { ...styles[0].state }, state: State = { ...plan };
  let viewer: Awaited<ReturnType<typeof createViewer>> | null = null, loading = false, failed = false, touched = false;
  let shot = 'buiten', cut = 0.5, comparing = false, night = false, mode: 'story' | 'free' = 'story', chapter = 0;

  const chosen = () => categories.filter((c) => state[c.id] > 0);
  function save() {
    const list = chosen();
    try {
      if (!list.length || !touched) { sessionStorage.removeItem(HANDOFF_KEY); return; }
      sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
        werk: [...new Set(list.map((c) => c.werk))],
        tekst: 'Mijn keuzes uit de configurator:\n' + list.map((c) => `- ${c.label}: ${c.options[state[c.id]].label}`).join('\n'),
      }));
    } catch { /* storage blocked: the form simply starts empty */ }
  }
  function render() {
    const n = chosen().length;
    range.value = String(n); range.setAttribute('aria-valuetext', `${n} van ${order.length} onderdelen vernieuwd`);
    for (const c of categories) {
      const el = root!.querySelector<HTMLInputElement>(`input[name="cfg-${c.id}"][value="${state[c.id]}"]`); if (el) el.checked = true;
      $(`[data-cat="${c.id}"]`).classList.toggle('is-new', state[c.id] > 0);
    }
    summary.textContent = !touched ? 'Kies een stijl of onderdeel. Je keuzes gaan mee in je aanvraag.'
      : !n ? 'Nog niets gekozen.'
      : n === order.length ? 'Complete metamorfose: huis en tuin helemaal vernieuwd.'
      : `${n} van ${order.length} onderdelen vernieuwd: ${chosen().map((c) => c.label.toLowerCase()).join(', ')}.`;
    viewer?.set(state); if (touched) save();
  }
  const rooms = ['binnen', 'vloer', 'keuken', 'badkamer'];
  function look(name: string) {
    shot = name; viewer?.go(name);
    all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.view === 'binnen') === rooms.includes(name))));
  }
  function openCategory(id: string | null) {
    all('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === id)));
    all('[data-options]').forEach((f) => { f.hidden = f.dataset.options !== id; });
  }

  // ---------- Scroll story ----------
  /** Part of the picture that the panel covers */
  const cover = () => { const s = stage.getBoundingClientRect(), p = panel.getBoundingClientRect(); return p.width < s.width * 0.9 ? { right: p.width / s.width, bottom: 0 } : { right: 0, bottom: p.height / s.height }; };
  const FREE = chapters.length - 0.42;
  const position = () => Math.max(0, -root.getBoundingClientRect().top / stage.offsetHeight);
  function setMode(m: 'story' | 'free') {
    if (m === mode) return;
    mode = m; root!.dataset.mode = m; panel.inert = tools.inert = m === 'story'; story.inert = m === 'free';
    if (m === 'story' && comparing) compare(false);
    viewer?.setMode(m, cover()); if (m === 'free') { viewer?.setNight(night); viewer?.set(state); viewer?.go(shot); }
  }
  function onScroll() {
    if (!stage.offsetHeight) { header?.classList.add('is-scrolled'); return; } // hidden
    const s = position(), last = chapters.length - 1;
    setMode(s >= FREE ? 'free' : 'story');
    const now = Math.min(last, Math.floor(s + 0.35));
    if (now !== chapter) {
      chapter = now; nowEl.textContent = chapters[now].nav;
      navEls.forEach((b, i) => { if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (failed) poster.closest('picture')!.classList.toggle('is-new', now > 4);
    }
    chapterEls.forEach((el, i) => el.classList.toggle('is-on', i === now && s - i < 0.6 && mode === 'story'));
    line.style.transform = `scaleX(${Math.min(1, s / FREE)})`;
    viewer?.story(Math.min(s, last));
    header?.classList.toggle('is-scrolled', mode === 'free' || root!.getBoundingClientRect().bottom < 90);
  }
  const to = (s: number) => scrollTo({ top: root.offsetTop + s * stage.offsetHeight + 1 });
  navEls.forEach((b) => b.addEventListener('click', () => to(+b.dataset.to! + (+b.dataset.to! > 0 && +b.dataset.to! < chapters.length ? 0.3 : 0))));
  $('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); to(chapters.length + 0.15); });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { onScroll(); if (mode === 'free') viewer?.resize(cover()); });

  // ---------- Loading ----------
  async function load() {
    if (loading) return;
    loading = true; status.textContent = '3D laden…';
    try {
      const { createViewer } = await import('./viewer');
      await new Promise((r) => setTimeout(r, 30));
      viewer = await createViewer(canvas, (o) => { veil.style.opacity = String(o); });
      viewer.set(state); viewer.story(Math.min(position(), chapters.length - 1));
      if (mode === 'free') { viewer.setMode('free', cover()); viewer.setNight(night); viewer.go(shot, false); }
      stage.classList.add('is-live'); status.textContent = '';
    } catch (e) {
      failed = true; stage.classList.add('is-static'); status.textContent = 'Je browser ondersteunt de 3D-weergave niet. Je kunt wel gewoon je keuzes maken.';
      console.warn('Configurator 3D unavailable', e);
    }
  }
  const first = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll', 'wheel'];
  const start = () => { first.forEach((t) => removeEventListener(t, start)); void load(); };
  first.forEach((t) => addEventListener(t, start, { passive: true, once: true }));

  // ---------- Controls ----------
  range.addEventListener('input', () => {
    const n = +range.value; touched = true; openCategory(null); if (!['buiten', 'binnen'].includes(shot)) look('buiten');
    state = Object.fromEntries(order.map((id, i) => [id, i < n ? plan[id] || 1 : 0])); render();
  });
  all<HTMLInputElement>('input[name="cfg-style"]').forEach((el) => {
    // click also fires when the style is already selected
    el.addEventListener('click', () => { touched = true; plan = { ...styles.find((s) => s.id === el.value)!.state }; state = { ...plan }; openCategory(null); look(shot === 'binnen' ? 'binnen' : 'buiten'); render(); });
  });
  all('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.cat!, open = b.getAttribute('aria-pressed') === 'true';
    openCategory(open ? null : id); look(open ? (rooms.includes(id) ? 'binnen' : 'buiten') : id);
    if (!open) $(`[data-options="${id}"]`).scrollIntoView({ block: 'nearest' });
  }));
  for (const c of categories) all<HTMLInputElement>(`input[name="cfg-${c.id}"]`).forEach((el) => el.addEventListener('change', () => {
    touched = true; state = { ...state, [c.id]: +el.value }; if (+el.value) plan[c.id] = +el.value; render();
  }));
  all('[data-view]').forEach((b) => b.addEventListener('click', () => { openCategory(null); look(b.dataset.view!); }));
  $('[data-night]').addEventListener('click', (e) => { night = !night; (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(night)); viewer?.setNight(night); });

  function setCut(x: number) { const max = 0.95 - cover().right; cut = Math.min(max, Math.max(0.05, x)); split.style.left = `${cut * 100}%`; handle.setAttribute('aria-valuenow', String(Math.round(cut * 100))); if (comparing) viewer?.compare(cut); }
  function compare(on: boolean) { comparing = on; split.hidden = !on; $('[data-compare]').setAttribute('aria-pressed', String(on)); viewer?.compare(on ? cut : null); }
  $('[data-compare]').addEventListener('click', () => { setCut((1 - cover().right) / 2); if (!comparing && !chosen().length) { state = { ...plan }; render(); } compare(!comparing); });
  handle.addEventListener('pointerdown', (e) => { handle.setPointerCapture(e.pointerId); e.preventDefault(); handle.focus(); });
  handle.addEventListener('pointermove', (e) => { if (!handle.hasPointerCapture(e.pointerId)) return; const r = stage.getBoundingClientRect(); setCut((e.clientX - r.left) / r.width); });
  handle.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05 }[e.key]; if (d) { e.preventDefault(); setCut(cut + d); } });
  // The HTML already shows the start state; only catch up when the browser restores a scroll position or form values
  addEventListener('pageshow', () => setTimeout(() => { if (scrollY > 0) { onScroll(); render(); } save(); }, 0), { once: true });
  if (location.hash === '#samenstellen') to(chapters.length + 0.15);
}
