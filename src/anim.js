/* 俯視跑位動畫. 座標全部來自題目資料, 這裡只負責內插移動.
 * 階段格式: { label, moves: "SS 62,50; R1 50,62>36,76; ball 62,50", out: "R1", t: 1.6 }
 * 也接受 [label, moves, out] 陣列. 有 ">" 的代表沿著多個點移動. */
(function () {
  'use strict';
  const YQ = (window.YQ = window.YQ || {});
  const Fd = () => YQ.Field;
  const NS = 'http://www.w3.org/2000/svg';

  function parseMoves(str) {
    const out = {};
    if (!str) return out;
    String(str).split(';').forEach((part) => {
      const m = part.trim().match(/^(\S+)\s+(.+)$/);
      if (!m) return;
      out[m[1]] = m[2].split('>').map((pt) => pt.split(',').map(Number));
    });
    return out;
  }
  function normPhase(ph) {
    if (Array.isArray(ph)) return { label: ph[0], moves: parseMoves(ph[1]), out: (ph[2] || '').split(/\s+/).filter(Boolean), t: ph[3] };
    return { label: ph.label, moves: typeof ph.moves === 'string' ? parseMoves(ph.moves) : ph.moves || {}, out: (ph.out || '').split(/\s+/).filter(Boolean), t: ph.t };
  }

  /* 計算每個階段開始時的狀態 */
  function build(play) {
    const F = Fd();
    const ents = {};
    F.POSITIONS.forEach((p) => { ents[p] = { kind: 'fielder', label: F.POS_SHORT[p] }; });
    ents.B = { kind: 'runner', label: '打' };
    (play.runners || []).forEach((r) => { ents['R' + r] = { kind: 'runner', label: String(r) }; });
    ents.ball = { kind: 'ball', label: '' };
    const s0 = {};
    F.POSITIONS.forEach((p) => { s0[p] = F.HOME_POS[p].slice(); });
    s0.B = F.RUNNER_START.B.slice();
    (play.runners || []).forEach((r) => { s0['R' + r] = F.RUNNER_START['R' + r].slice(); });
    s0.ball = (play.ballStart || play.from || [50, 89]).slice();
    // 起始站位調整 (例如內野前進守備)
    const st = parseMoves(play.start);
    Object.keys(st).forEach((k) => { if (k in s0) s0[k] = st[k][st[k].length - 1]; });
    const phases = (play.anim || []).map(normPhase);
    const states = [{ pos: s0, out: {} }];
    phases.forEach((ph) => {
      const prev = states[states.length - 1];
      const pos = {};
      Object.keys(prev.pos).forEach((k) => { pos[k] = prev.pos[k]; });
      ph.paths = {};
      Object.keys(ph.moves).forEach((k) => {
        if (!(k in pos)) return;
        const path = [prev.pos[k]].concat(ph.moves[k]);
        ph.paths[k] = path;
        pos[k] = path[path.length - 1];
      });
      const out = Object.assign({}, prev.out);
      ph.out.forEach((k) => { out[k] = true; });
      states.push({ pos, out });
    });
    return { ents, phases, states };
  }

  function along(path, t) {
    if (path.length === 1) return path[0];
    const segs = [];
    let total = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const l = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
      segs.push(l); total += l;
    }
    if (total === 0) return path[path.length - 1];
    let d = t * total;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const k = segs[i] ? Math.min(1, d / segs[i]) : 1;
        return [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
      }
      d -= segs[i];
    }
    return path[path.length - 1];
  }
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function el(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
    return e;
  }

  function Anim(root, play, myPos) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const { ents, phases, states } = build(play);
    const n = phases.length;
    let cur = 0, p = 0, playing = false, speed = 1, raf = 0, last = 0, hold = 0;

    root.innerHTML =
      '<svg class="anim-svg" viewBox="0 6 100 94" role="img" aria-label="俯視跑位動畫">' + Fd().fieldBaseSVG() +
      '<g class="a-paths"></g><g class="a-ents"></g></svg>' +
      '<div class="anim-label" aria-live="polite"></div>' +
      '<div class="anim-ctrl">' +
      '<button type="button" data-a="prev" aria-label="上一步">⏮</button>' +
      '<button type="button" data-a="toggle" class="a-play" aria-label="播放或暫停">▶</button>' +
      '<button type="button" data-a="next" aria-label="下一步">⏭</button>' +
      '<button type="button" data-a="replay" aria-label="重播">↻</button>' +
      '<button type="button" data-a="speed" class="a-speed" aria-pressed="false">0.5x</button>' +
      '</div>' +
      '<div class="anim-legend"><span class="lg lg-f"></span>守備員 <span class="lg lg-r"></span>跑者 <span class="lg lg-b"></span>球</div>';
    const svg = root.querySelector('svg');
    const gPaths = svg.querySelector('.a-paths');
    const gEnts = svg.querySelector('.a-ents');
    const label = root.querySelector('.anim-label');
    const btnPlay = root.querySelector('.a-play');
    const btnSpeed = root.querySelector('.a-speed');

    const nodes = {};
    const order = Object.keys(ents).sort((a, b) => (ents[a].kind === 'ball') - (ents[b].kind === 'ball'));
    order.forEach((k) => {
      const e = ents[k];
      const g = el('g', { class: 'a-ent a-' + e.kind + (k === myPos ? ' a-me' : '') });
      if (k === myPos) g.appendChild(el('circle', { r: 4.1, class: 'a-ring' }));
      g.appendChild(el('circle', { r: e.kind === 'ball' ? 1.1 : 2.7 }));
      if (e.label) {
        const t = el('text', { y: 0.95, 'font-size': 2.7 });
        t.textContent = e.label;
        g.appendChild(t);
      }
      gEnts.appendChild(g);
      nodes[k] = g;
    });

    function drawPaths() {
      gPaths.innerHTML = '';
      const k = Math.min(cur, n - 1);
      if (k < 0 || !phases[k]) return;
      const ph = phases[k];
      Object.keys(ph.paths).forEach((key) => {
        const kind = ents[key] ? ents[key].kind : 'fielder';
        gPaths.appendChild(el('polyline', {
          class: 'a-trail a-trail-' + kind,
          points: ph.paths[key].map((q) => q[0] + ',' + q[1]).join(' '),
        }));
      });
    }
    function render() {
      const st = states[cur];
      const ph = cur < n ? phases[cur] : null;
      Object.keys(nodes).forEach((k) => {
        let q = st.pos[k];
        if (!q) { nodes[k].style.display = 'none'; return; }
        if (ph && ph.paths[k] && p > 0) q = along(ph.paths[k], reduced ? (p >= 1 ? 1 : 0) : ease(p));
        nodes[k].setAttribute('transform', 'translate(' + q[0].toFixed(2) + ' ' + q[1].toFixed(2) + ')');
        const isOut = (ph && p >= 1 && ph.out.indexOf(k) >= 0) || st.out[k];
        nodes[k].classList.toggle('a-out', !!isOut);
      });
      const shown = cur < n ? cur : n - 1;
      label.textContent = n ? (shown + 1) + ' / ' + n + '  ' + phases[shown].label : '';
      btnPlay.textContent = playing ? '⏸' : '▶';
    }
    function setPhase(k) {
      cur = Math.max(0, Math.min(n, k)); p = 0;
      drawPaths(); render();
    }
    function tick(ts) {
      if (!playing) return;
      const dt = last ? (ts - last) / 1000 : 0;
      last = ts;
      const dur = ((phases[cur] && phases[cur].t) || 1.5) / speed;
      if (hold > 0) {
        hold -= dt;
        if (hold <= 0) {
          if (cur >= n - 1) { cur = n; p = 0; playing = false; render(); return; }
          setPhase(cur + 1);
        }
      } else {
        p = Math.min(1, p + dt / dur);
        if (p >= 1) hold = 0.55 / speed;
        render();
      }
      raf = requestAnimationFrame(tick);
    }
    function startPlay() {
      if (!n) return;
      if (cur >= n) setPhase(0);
      playing = true; last = 0; hold = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function pause() { playing = false; cancelAnimationFrame(raf); render(); }

    root.querySelector('.anim-ctrl').addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const a = b.getAttribute('data-a');
      if (a === 'toggle') { playing ? pause() : startPlay(); }
      else if (a === 'next') { pause(); if (cur < n) { cur = Math.min(n, cur + 1); p = 0; drawPaths(); render(); } }
      else if (a === 'prev') { pause(); setPhase(p > 0 ? cur : cur - 1); }
      else if (a === 'replay') { pause(); setPhase(0); startPlay(); }
      else if (a === 'speed') {
        speed = speed === 1 ? 0.5 : 1;
        btnSpeed.setAttribute('aria-pressed', speed === 0.5 ? 'true' : 'false');
      }
    });

    setPhase(0);
    if (!reduced) setTimeout(startPlay, 350);
    return { destroy() { pause(); } };
  }

  YQ.Anim = Anim;
  YQ.AnimBuild = { parseMoves, normPhase, build };
})();
