/** Connects the controls to the 3D viewer. The viewer (three.js) loads on the visitor's first interaction, so the page itself stays fast. */
import { categories, styles, order, oldState, HANDOFF_KEY, type State } from './options';
import type { createViewer } from './viewer';

const root = document.querySelector<HTMLElement>('[data-cfg]');
if (root) {
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = <T extends HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const stage = $('[data-stage]'), canvas = $<HTMLCanvasElement>('[data-canvas]'), poster = $<HTMLImageElement>('[data-poster]');
  const range = $<HTMLInputElement>('[data-range]'), play = $<HTMLButtonElement>('[data-play]'), playLabel = $('[data-play-label]');
  const split = $('[data-split]'), handle = $('[data-handle]'), status = $('[data-status]'), summary = $('[data-summary]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let state: State = { ...oldState }, plan: State = { ...styles[0].state };
  let viewer: ReturnType<typeof createViewer> | null = null, loading = false, failed = false, timer = 0, shot = 'buiten', cut = 0.5, comparing = false, night = false;

  const count = () => order.filter((id) => state[id] > 0).length;
  const chosen = () => categories.filter((c) => state[c.id] > 0);

  function save() {
    const list = chosen();
    try {
      if (!list.length) { sessionStorage.removeItem(HANDOFF_KEY); return; }
      sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
        werk: [...new Set(list.map((c) => c.werk))],
        tekst: 'Mijn keuzes uit de configurator:\n' + list.map((c) => `- ${c.label}: ${c.options[state[c.id]].label}`).join('\n'),
      }));
    } catch { /* storage blocked: the form simply starts empty */ }
  }
  function render() {
    const n = count();
    range.value = String(n); range.setAttribute('aria-valuetext', `${n} van ${order.length} onderdelen vernieuwd`);
    stage.dataset.touched = n ? 'true' : stage.dataset.touched ?? '';
    for (const c of categories) {
      const el = root!.querySelector<HTMLInputElement>(`input[name="cfg-${c.id}"][value="${state[c.id]}"]`); if (el) el.checked = true;
      $(`[data-cat="${c.id}"]`).classList.toggle('is-new', state[c.id] > 0);
    }
    summary.textContent = !n ? 'Nog niets gekozen. Sleep de schuif of kies een stijl.'
      : n === order.length ? 'Complete metamorfose: huis en tuin helemaal vernieuwd.'
      : `${n} van ${order.length} onderdelen vernieuwd: ${chosen().map((c) => c.label.toLowerCase()).join(', ')}.`;
    playLabel.textContent = timer ? 'Pauzeer' : n === order.length ? 'Speel opnieuw af' : 'Start de metamorfose';
    if (failed) poster.src = poster.srcset = n > order.length / 2 ? '/images/configurator/nieuw-1400.webp' : '/images/configurator/oud-1400.webp';
    viewer?.set(state); save();
  }
  function look(name: string) {
    shot = name; viewer?.go(name);
    const inside = ['binnen', 'vloer', 'keuken', 'badkamer'].includes(name);
    all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.view === 'binnen') === inside)));
  }
  function openCategory(id: string | null) {
    all('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === id)));
    all('[data-options]').forEach((f) => { f.hidden = f.dataset.options !== id; });
  }
  /** Renovate the first n parts and keep the rest as it is now */
  function step(n: number) { state = Object.fromEntries(order.map((id, i) => [id, i < n ? plan[id] || 1 : 0])); render(); }
  function stop() { clearTimeout(timer); timer = 0; render(); }

  async function load() {
    if (loading) return;
    loading = true; status.textContent = '3D-model laden…';
    try {
      // Give the browser a moment to paint the message before the heavy work starts
      const { createViewer } = await import('./viewer');
      await new Promise((r) => setTimeout(r, 30));
      viewer = createViewer(canvas);
      viewer.go(shot, false); viewer.setNight(night); viewer.set(state); if (comparing) viewer.compare(cut);
      stage.classList.add('is-live');
      status.textContent = '';
    } catch (e) {
      failed = true; stage.classList.add('is-static'); status.textContent = 'Je browser ondersteunt de 3D-weergave niet. Je kunt wel gewoon je keuzes maken.';
      console.warn('Configurator 3D unavailable', e); render();
    }
  }
  const first = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll', 'wheel'];
  const start = () => { first.forEach((t) => removeEventListener(t, start)); void load(); };
  first.forEach((t) => addEventListener(t, start, { passive: true, once: true }));
  const touched = () => { stage.dataset.touched = 'true'; };

  range.addEventListener('input', () => { const n = +range.value; clearTimeout(timer); timer = 0; touched(); openCategory(null); if (!['buiten', 'binnen'].includes(shot)) look('buiten'); step(n); });
  play.addEventListener('click', async () => {
    touched();
    if (timer) { stop(); return; }
    await load(); while (!viewer && !failed) await new Promise((r) => setTimeout(r, 60));
    openCategory(null); compare(false);
    if (calm) { look('buiten'); step(order.length); return; }
    let n = count() === order.length ? 0 : count();
    if (n) { const done = order.findIndex((id) => !state[id]); n = done < 0 ? 0 : done; }
    look('buiten'); step(n);
    const next = () => {
      n++; const id = order[n - 1], zone = categories.find((c) => c.id === id)!.zone;
      const view = zone === 'binnen' ? 'binnen' : 'buiten', turn = shot !== view;
      if (turn) look(view);
      timer = window.setTimeout(() => {
        const last = n >= order.length;
        if (last) { timer = window.setTimeout(() => { timer = 0; look('buiten'); render(); }, 1700); step(n); }
        else { timer = window.setTimeout(next, 750); step(n); }
      }, turn ? 1000 : 50);
    };
    timer = window.setTimeout(next, 500); render();
  });

  all<HTMLInputElement>('input[name="cfg-style"]').forEach((el) => {
    // click also fires when the style is already selected
    el.addEventListener('click', () => { clearTimeout(timer); timer = 0; touched(); plan = { ...styles.find((s) => s.id === el.value)!.state }; state = { ...plan }; openCategory(null); look(shot === 'binnen' ? 'binnen' : 'buiten'); render(); });
  });
  all('[data-cat]').forEach((b) => b.addEventListener('click', () => {
    if (timer) stop();
    touched(); const id = b.dataset.cat!, open = b.getAttribute('aria-pressed') === 'true';
    openCategory(open ? null : id); b.scrollIntoView({ inline: 'center', block: 'nearest' }); look(open ? (['vloer', 'keuken', 'badkamer'].includes(id) ? 'binnen' : 'buiten') : id);
  }));
  for (const c of categories) all<HTMLInputElement>(`input[name="cfg-${c.id}"]`).forEach((el) => el.addEventListener('change', () => {
    touched(); state = { ...state, [c.id]: +el.value }; if (+el.value) plan[c.id] = +el.value; render();
  }));
  all('[data-view]').forEach((b) => b.addEventListener('click', () => { if (timer) stop(); touched(); openCategory(null); look(b.dataset.view!); }));
  $('[data-night]').addEventListener('click', (e) => { night = !night; (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(night)); stage.classList.toggle('is-night', night); viewer?.setNight(night); });

  function setCut(x: number) { cut = Math.min(0.95, Math.max(0.05, x)); split.style.left = `${cut * 100}%`; handle.setAttribute('aria-valuenow', String(Math.round(cut * 100))); if (comparing) viewer?.compare(cut); }
  function compare(on: boolean) { comparing = on; split.hidden = !on; $('[data-compare]').setAttribute('aria-pressed', String(on)); viewer?.compare(on ? cut : null); }
  $('[data-compare]').addEventListener('click', () => { if (timer) stop(); touched(); setCut(0.5); if (!comparing && !count()) step(order.length); compare(!comparing); });
  handle.addEventListener('pointerdown', (e) => { handle.setPointerCapture(e.pointerId); e.preventDefault(); handle.focus(); });
  handle.addEventListener('pointermove', (e) => { if (!handle.hasPointerCapture(e.pointerId)) return; const r = stage.getBoundingClientRect(); setCut((e.clientX - r.left) / r.width); });
  handle.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05 }[e.key]; if (d) { e.preventDefault(); setCut(cut + d); } });
  canvas.addEventListener('pointerdown', touched);
  // Phone: let the intro scroll away and keep the house right below the header
  const stick = () => { const h = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0; stage.style.setProperty('--stick', `${h - canvas.offsetTop}px`); };
  new ResizeObserver(stick).observe(stage); addEventListener('scroll', stick, { passive: true });
  save();
}
