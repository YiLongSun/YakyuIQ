/* 球場幾何, 俯視球場底圖, 守位視野圖 (透視投影).
 * 座標系: 0 ~ 100 方格, x 往右, y 往下. 本壘 (50, 90), 二壘 (50, 62).
 * 一般 <script> 載入 (不用 ES modules), 才能直接雙擊 index.html 開啟. */
(function () {
  'use strict';
  const YQ = (window.YQ = window.YQ || {});

  const POSITIONS = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
  const POS_NAME = {
    P: '投手', C: '捕手', '1B': '一壘手', '2B': '二壘手', '3B': '三壘手',
    SS: '游擊手', LF: '左外野手', CF: '中外野手', RF: '右外野手',
  };
  const POS_SHORT = { P: '投', C: '捕', '1B': '一', '2B': '二', '3B': '三', SS: '游', LF: '左', CF: '中', RF: '右' };
  const BASE = { H: [50, 90], '1B': [64, 76], '2B': [50, 62], '3B': [36, 76], M: [50, 77] };
  const HOME_POS = {
    P: [50, 77], C: [50, 93.5], '1B': [66, 71], '2B': [58, 61], '3B': [34, 72],
    SS: [42, 61], LF: [26, 42], CF: [50, 31], RF: [74, 42],
  };
  const RUNNER_START = { B: [52, 90.5], R1: [64, 76], R2: [50, 62], R3: [36, 76] };

  // 全壘打牆: 兩側邊線 68, 中外野 78
  function fencePoint(phi) {
    const r = 68 + 10 * Math.cos(2 * phi);
    return [50 + r * Math.sin(phi), 90 - r * Math.cos(phi)];
  }
  function fencePts(n) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(fencePoint(-Math.PI / 4 + (Math.PI / 2) * (i / n)));
    return pts;
  }
  // 內野紅土: 以投手丘為圓心的弧, 接回本壘
  function dirtPts(n) {
    const pts = [];
    const R = 20.5;
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 4 - 0.12 + (Math.PI / 2 + 0.24) * (i / n);
      pts.push([50 + R * Math.sin(a), 77.5 - R * Math.cos(a)]);
    }
    return [[39, 84.5]].concat(pts, [[61, 84.5]]);
  }
  function circlePts(cx, cy, r, n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  }
  function basePts(c, s) {
    return [[c[0], c[1] - s], [c[0] + s, c[1]], [c[0], c[1] + s], [c[0] - s, c[1]]];
  }
  const P2 = (pts) => pts.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');

  /* ---------- 俯視球場底圖 (viewBox 0 6 100 94) ---------- */
  function fieldBaseSVG() {
    const fence = fencePts(48);
    const fair = [BASE.H].concat(fence);
    const grassIn = [[50, 85.5], [61.5, 76], [50, 64.5], [38.5, 76]];
    return (
      '<rect x="-10" y="0" width="120" height="110" class="f-foul"/>' +
      '<polygon class="f-grass" points="' + P2(fair) + '"/>' +
      '<polygon class="f-dirt" points="' + P2(dirtPts(24)) + '"/>' +
      '<polygon class="f-grass2" points="' + P2(grassIn) + '"/>' +
      '<circle class="f-dirt" cx="50" cy="89.5" r="4.2"/>' +
      '<circle class="f-dirt" cx="50" cy="77" r="2.6"/>' +
      '<polyline class="f-line" points="' + P2([fence[0], BASE.H, fence[fence.length - 1]]) + '"/>' +
      '<polyline class="f-fence" points="' + P2(fence) + '"/>' +
      '<polyline class="f-path" points="' + P2([BASE.H, BASE['1B'], BASE['2B'], BASE['3B'], BASE.H]) + '"/>' +
      ['1B', '2B', '3B'].map((b) => '<polygon class="f-base" points="' + P2(basePts(BASE[b], 1.1)) + '"/>').join('') +
      '<polygon class="f-base" points="' + P2([[49, 89.4], [51, 89.4], [51, 90.4], [50, 91.2], [49, 90.4]]) + '"/>'
    );
  }

  /* ---------- 透視視野圖 ---------- */
  const W = 360, H = 190, NEAR = 0.6;
  let F = 175;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const W3 = (x, y, z) => [x, -y, z || 0];

  function camera(pos) {
    let eye, look;
    if (pos === 'C') {
      eye = W3(50, 97, 2.4); look = W3(50, 58, 0);
    } else {
      const p = HOME_POS[pos];
      const dx = p[0] - 50, dy = p[1] - 90, d = Math.hypot(dx, dy);
      const out = pos === 'LF' || pos === 'CF' || pos === 'RF';
      const back = out ? 4 : 3;
      const h = out ? 7 : pos === 'P' ? 3.2 : 4.2;
      eye = W3(p[0] + (dx / d) * back, p[1] + (dy / d) * back, h);
      const t = out ? 0.6 : 0.8;
      look = W3(p[0] + (50 - p[0]) * t, p[1] + (88 - p[1]) * t, 0);
    }
    const fl = pos === 'C' ? 190 : pos === 'LF' || pos === 'CF' || pos === 'RF' ? 300 : 210;
    const f = norm(sub(look, eye));
    const r = norm(cross(f, [0, 0, 1]));
    const u = cross(r, f);
    return { eye, f, r, u, fl };
  }
  function toCam(cam, p3) {
    const d = sub(p3, cam.eye);
    return [dot(d, cam.r), dot(d, cam.u), dot(d, cam.f)];
  }
  const proj = (c) => [W / 2 + (F * c[0]) / c[2], H / 2 - (F * c[1]) / c[2]];
  function lerpC(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function clipPoly(cs) {
    const out = [];
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i], b = cs[(i + 1) % cs.length];
      const ain = a[2] >= NEAR, bin = b[2] >= NEAR;
      if (ain) out.push(a);
      if (ain !== bin) out.push(lerpC(a, b, (NEAR - a[2]) / (b[2] - a[2])));
    }
    return out;
  }
  function clipLine(cs) {
    // 回傳多段折線
    const segs = [];
    let cur = [];
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i];
      if (a[2] >= NEAR) {
        if (!cur.length && i > 0) cur.push(lerpC(cs[i - 1], a, (NEAR - cs[i - 1][2]) / (a[2] - cs[i - 1][2])));
        cur.push(a);
      } else if (cur.length) {
        const p = cs[i - 1];
        cur.push(lerpC(p, a, (NEAR - p[2]) / (a[2] - p[2])));
        segs.push(cur); cur = [];
      }
    }
    if (cur.length) segs.push(cur);
    return segs;
  }
  function polyEl(cam, pts2, cls, z) {
    const cs = clipPoly(pts2.map((p) => toCam(cam, W3(p[0], p[1], z))));
    if (cs.length < 3) return '';
    return '<polygon class="' + cls + '" points="' + P2(cs.map(proj)) + '"/>';
  }
  function lineEl(cam, pts3, cls) {
    return clipLine(pts3.map((p) => toCam(cam, p)))
      .filter((s) => s.length > 1)
      .map((s) => '<polyline class="' + cls + '" points="' + P2(s.map(proj)) + '"/>')
      .join('');
  }

  const APEX = { fly: 0.32, pop: 0.9, liner: 0.06, ground: 0, bunt: 0.03, throw: 0.04 };

  /* pos: 自己的守位; play: 題目的打擊資料 (含 runners, ball, type) */
  function viewSVG(pos, play) {
    const cam = camera(pos);
    F = cam.fl;
    let s = '';
    s += '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#sky)"/>';
    // 地面 (界外與看台前方)
    s += polyEl(cam, [[-300, -300], [400, -300], [400, 400], [-300, 400]], 'v-foul', 0);
    const fence = fencePts(48);
    s += polyEl(cam, [BASE.H].concat(fence), 'v-grass', 0);
    s += polyEl(cam, dirtPts(24), 'v-dirt', 0);
    s += polyEl(cam, [[50, 85.5], [61.5, 76], [50, 64.5], [38.5, 76]], 'v-grass2', 0);
    s += polyEl(cam, circlePts(50, 89.5, 4.2, 20), 'v-dirt', 0);
    s += polyEl(cam, circlePts(50, 77, 2.6, 16), 'v-dirt', 0);
    s += lineEl(cam, [W3(fence[0][0], fence[0][1]), W3(50, 90), W3(fence[48][0], fence[48][1])], 'v-line');
    s += lineEl(cam, [BASE['1B'], BASE['2B'], BASE['3B']].map((b) => W3(b[0], b[1])), 'v-path');
    ['1B', '2B', '3B'].forEach((b) => { s += polyEl(cam, basePts(BASE[b], 1.1), 'v-base', 0.02); });
    s += polyEl(cam, [[49, 89.4], [51, 89.4], [51, 90.4], [50, 91.2], [49, 90.4]], 'v-base', 0.02);
    // 全壘打牆 (由遠到近畫)
    const walls = [];
    for (let i = 0; i < fence.length - 1; i++) {
      const a = fence[i], b = fence[i + 1];
      const cs = clipPoly([toCam(cam, W3(a[0], a[1], 0)), toCam(cam, W3(b[0], b[1], 0)), toCam(cam, W3(b[0], b[1], 3.2)), toCam(cam, W3(a[0], a[1], 3.2))]);
      if (cs.length >= 3) walls.push({ z: cs.reduce((m, c) => m + c[2], 0) / cs.length, el: '<polygon class="v-wall" points="' + P2(cs.map(proj)) + '"/>' });
    }
    walls.sort((a, b) => b.z - a.z).forEach((w) => { s += w.el; });

    // 隊友與跑者
    const people = [];
    const start = play.start && YQ.AnimBuild ? YQ.AnimBuild.parseMoves(play.start) : {};
    const at = (p) => (start[p] ? start[p][start[p].length - 1] : HOME_POS[p]);
    POSITIONS.forEach((p) => { if (p !== pos) people.push({ x: at(p)[0], y: at(p)[1], cls: 'v-mate', label: POS_SHORT[p] }); });
    (play.runners || []).forEach((r) => {
      const k = 'R' + r; people.push({ x: RUNNER_START[k][0] + 1.4, y: RUNNER_START[k][1] - 1, cls: 'v-runner', label: '' });
    });
    if (pos !== 'C') people.push({ x: 52.5, y: 90.5, cls: 'v-runner', label: '' });
    people.forEach((pp) => {
      const c = toCam(cam, W3(pp.x, pp.y, 1.4));
      pp.z = c[2]; pp.c = c;
    });
    people.filter((pp) => pp.z > NEAR + 1).sort((a, b) => b.z - a.z).forEach((pp) => {
      const q = proj(pp.c);
      const r = Math.max(2.5, Math.min(13, (F * 0.9) / pp.z));
      s += '<circle class="' + pp.cls + '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + r.toFixed(1) + '"/>';
      if (pp.label && r >= 5) s += '<text class="v-lab" x="' + q[0].toFixed(1) + '" y="' + (q[1] + r * 0.36).toFixed(1) + '" font-size="' + (r * 1.05).toFixed(1) + '">' + pp.label + '</text>';
    });

    // 球的軌跡與落點
    if (play.ball) {
      const L = play.ball, from = play.from || [50, 89];
      const dist = Math.hypot(L[0] - from[0], L[1] - from[1]);
      const apex = (play.type in APEX ? APEX[play.type] : 0.2) * dist + (play.type === 'pop' ? 6 : 0);
      const pts = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        pts.push(W3(from[0] + (L[0] - from[0]) * t, from[1] + (L[1] - from[1]) * t, 1 * (1 - t) + 4 * apex * t * (1 - t) + 0.05));
      }
      s += lineEl(cam, pts, 'v-ball-path');
      const lc = toCam(cam, W3(L[0], L[1], 0));
      if (lc[2] > NEAR) {
        s += polyEl(cam, circlePts(L[0], L[1], 2.2, 18), 'v-land', 0.03);
        const q = proj(lc);
        s += '<circle class="v-ball" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.2"/>';
        if (q[1] > H - 4) s += '<text class="v-note" x="' + W / 2 + '" y="' + (H - 10) + '">↓ 球朝你這邊過來</text>';
        else if (q[0] < 0) s += '<text class="v-note" x="70" y="' + (H - 10) + '">← 球往左邊</text>';
        else if (q[0] > W) s += '<text class="v-note" x="' + (W - 70) + '" y="' + (H - 10) + '">球往右邊 →</text>';
      } else {
        s += '<text class="v-note" x="' + W / 2 + '" y="' + (H - 10) + '">↓ 球往你身後飛</text>';
      }
    }
    s += '<text class="v-tag" x="8" y="18">' + POS_NAME[pos] + '的視野</text>';
    return '<svg class="view-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + POS_NAME[pos] + '看向本壘的視野, 圓圈是球的落點">' + s + '</svg>';
  }

  YQ.Field = { POSITIONS, POS_NAME, POS_SHORT, BASE, HOME_POS, RUNNER_START, fieldBaseSVG, viewSVG };
})();
