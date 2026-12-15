/* 作答紀錄 (localStorage) 與抽題規則 */
(function () {
  'use strict';
  const YQ = (window.YQ = window.YQ || {});
  const KEY = 'yakyuiq.v1';
  const ROUND = 10;

  function blank() { return { records: {}, wrong: {} }; }
  let mem = null;
  function load() {
    if (mem) return mem;
    try {
      const raw = window.localStorage && window.localStorage.getItem(KEY);
      mem = raw ? Object.assign(blank(), JSON.parse(raw)) : blank();
    } catch (e) { mem = blank(); }
    return mem;
  }
  function save() {
    try { window.localStorage && window.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 無法儲存時只保留在記憶體 */ }
  }
  const rk = (id, pos) => id + '|' + pos;

  function record(id, pos, correct, choice, now) {
    const db = load();
    now = now || Date.now();
    const k = rk(id, pos);
    const r = db.records[k] || { n: 0, ok: 0 };
    r.n += 1; if (correct) r.ok += 1;
    r.last = now; r.choice = choice;
    db.records[k] = r;
    if (!correct) {
      db.wrong[k] = { streak: 0, added: (db.wrong[k] && db.wrong[k].added) || now, last: now };
    } else if (db.wrong[k]) {
      db.wrong[k].streak += 1; db.wrong[k].last = now;
      if (db.wrong[k].streak >= 2) delete db.wrong[k];
    }
    save();
  }
  function reset() { mem = blank(); save(); }

  function shuffle(arr, rnd) {
    const a = arr.slice();
    rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* 回傳 [{ q, pos }] */
  function pickBasic(all, pos, rnd) {
    return shuffle(all.filter((q) => q.level === 'basic' && q.positions[0] === pos), rnd).slice(0, ROUND).map((q) => ({ q, pos }));
  }
  /* 進階題只出 "問你這個守位" 的題目 (positions 有這個守位), 不拿別的守位的題目來補.
   * 沒做過的先出, 做過的依最後作答時間由舊到新. */
  function pickAdvanced(all, pos, records, rnd) {
    const tagged = all.filter((q) => q.level === 'advanced' && q.positions.indexOf(pos) >= 0);
    const seen = (q) => !!records[rk(q.id, pos)];
    const unseen = shuffle(tagged.filter((q) => !seen(q)), rnd);
    const seenT = shuffle(tagged.filter(seen), rnd).sort((a, b) => records[rk(a.id, pos)].last - records[rk(b.id, pos)].last);
    return shuffle(unseen.concat(seenT).slice(0, ROUND), rnd).map((q) => ({ q, pos }));
  }
  // 錯題紀錄的守位必須是這題問的守位 (舊版進階題可以用任何守位作答, 那些紀錄直接忽略)
  const validRec = (q, pos) => !!q && q.positions.indexOf(pos) >= 0;
  function pickReview(all, wrong) {
    const byId = {};
    all.forEach((q) => { byId[q.id] = q; });
    return Object.keys(wrong)
      .map((k) => ({ k, w: wrong[k], id: k.split('|')[0], pos: k.split('|')[1] }))
      .filter((x) => validRec(byId[x.id], x.pos)) // 題目已刪除, 或守位不符就忽略
      .sort((a, b) => a.w.last - b.w.last)
      .slice(0, ROUND)
      .map((x) => ({ q: byId[x.id], pos: x.pos }));
  }
  function wrongCount(all) {
    return pickReviewAll(all).length;
  }
  function pickReviewAll(all) {
    const byId = {};
    all.forEach((q) => { byId[q.id] = q; });
    return Object.keys(load().wrong).filter((k) => validRec(byId[k.split('|')[0]], k.split('|')[1]));
  }

  /* 首頁統計: { pos: { basic: [ok, n], advanced: [ok, n] } } */
  function stats(all) {
    const byId = {};
    all.forEach((q) => { byId[q.id] = q; });
    const out = {};
    const recs = load().records;
    Object.keys(recs).forEach((k) => {
      const [id, pos] = k.split('|');
      const q = byId[id];
      if (!q) return;
      out[pos] = out[pos] || { basic: [0, 0], advanced: [0, 0] };
      out[pos][q.level][0] += recs[k].ok;
      out[pos][q.level][1] += recs[k].n;
    });
    return out;
  }

  YQ.Store = { KEY, ROUND, load, record, reset, shuffle, pickBasic, pickAdvanced, pickReview, wrongCount, stats, _setMem(m) { mem = m; } };
})();
