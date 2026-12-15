// 題庫格式檢查 + 抽題規則測試. 執行: npm test (Node.js 18 以上)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const files = ['src/field.js', 'src/anim.js', 'src/store.js', 'data/plays.js',
  'data/basic/SS.js', 'data/basic/2B.js', 'data/basic/CF.js', 'data/basic/C.js', 'data/advanced.js'];
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of files) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx, { filename: f });
const YQ = ctx.window.YQ;
const Q = YQ.QUESTIONS, PLAYS = YQ.PLAYS, POS = YQ.Field.POSITIONS;
const ENT = new Set([...POS, 'B', 'R1', 'R2', 'R3', 'ball']);
const KEYS = new Set(['score', 'inning', 'outs', 'runners', 'batter', 'bats', 'count', 'clock']);

test('題目 id 不重複', () => {
  const ids = Q.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('每題欄位齊全, 4 個選項, 剛好一個正解, 每個選項都有 why', () => {
  for (const q of Q) {
    const m = q.id + ': ';
    assert.ok(['basic', 'advanced'].includes(q.level), m + 'level');
    assert.ok(q.stars >= 1 && q.stars <= 3, m + 'stars');
    assert.ok(PLAYS[q.play], m + '找不到 play ' + q.play);
    assert.ok(q.question, m + 'question');
    assert.equal(q.options.length, 4, m + '選項數');
    assert.equal(q.options.filter((o) => o.correct).length, 1, m + '正解數');
    q.options.forEach((o) => { assert.ok(o.text && o.why, m + '選項缺 text/why'); });
    assert.equal(new Set(q.options.map((o) => o.text)).size, 4, m + '選項重複');
    (q.key || []).forEach((k) => assert.ok(KEYS.has(k), m + '未知 key ' + k));
    const s = q.situation;
    assert.ok(s && s.score && s.inning && s.count && s.batter && s.bats, m + 'situation');
    assert.ok(s.outs >= 0 && s.outs <= 2, m + 'outs');
    assert.ok(s.inning <= 7, m + '乙組最多 7 局');
    if ((q.key || []).includes('clock')) assert.ok(s.clock, m + 'key 有 clock 但沒有 clock');
  }
});

test('基礎題: 1 個守位, 1 ~ 2 星, 每個開放守位剛好 10 題', () => {
  const basic = Q.filter((q) => q.level === 'basic');
  const count = {};
  for (const q of basic) {
    assert.equal(q.positions.length, 1, q.id);
    assert.ok(q.stars <= 2, q.id + ' 基礎題最多 2 星');
    count[q.positions[0]] = (count[q.positions[0]] || 0) + 1;
  }
  for (const p of Object.keys(count)) assert.equal(count[p], 10, p + ' 基礎題數');
});

test('進階題: 50 題, 3 個不重複守位標籤, 2 ~ 3 星, 每個守位至少 10 題', () => {
  const adv = Q.filter((q) => q.level === 'advanced');
  assert.equal(adv.length, 50);
  const count = Object.fromEntries(POS.map((p) => [p, 0]));
  for (const q of adv) {
    assert.equal(new Set(q.positions).size, 3, q.id + ' 標籤數');
    q.positions.forEach((p) => { assert.ok(POS.includes(p), q.id + ' 守位代碼'); count[p]++; });
    assert.ok(q.stars >= 2, q.id + ' 進階題至少 2 星');
  }
  for (const p of POS) assert.ok(count[p] >= 10, p + ' 只有 ' + count[p] + ' 題');
});

test('每個情境: 9 個守位都有任務, 動畫座標合法', () => {
  for (const [id, p] of Object.entries(PLAYS)) {
    for (const pos of POS) assert.ok(p.roles[pos], id + ' 缺 ' + pos + ' 的任務');
    assert.ok(p.text && p.ball && p.type, id + ' text/ball/type');
    assert.ok(p.anim.length >= 2 && p.anim.length <= 4, id + ' 動畫 2 ~ 4 階段');
    const runners = new Set((p.runners || []).map((r) => 'R' + r));
    for (const ph of p.anim) {
      const n = YQ.AnimBuild.normPhase(ph);
      for (const [k, pts] of Object.entries(n.moves)) {
        assert.ok(ENT.has(k), id + ' 未知代號 ' + k);
        if (/^R\d$/.test(k)) assert.ok(runners.has(k), id + ' 動畫用到不存在的跑者 ' + k);
        pts.forEach((pt) => {
          assert.equal(pt.length, 2, id + ' 座標格式 ' + k);
          assert.ok(pt[0] >= 0 && pt[0] <= 100 && pt[1] >= 6 && pt[1] <= 100, id + ' 座標超出球場 ' + k + ' ' + pt);
        });
      }
    }
  }
});

test('沒有用不到的情境', () => {
  const used = new Set(Q.map((q) => q.play));
  for (const id of Object.keys(PLAYS)) assert.ok(used.has(id), id + ' 沒有題目使用');
});

test('視野圖每個守位都畫得出來', () => {
  for (const id of Object.keys(PLAYS)) for (const pos of POS) {
    const svg = YQ.Field.viewSVG(pos, PLAYS[id]);
    assert.ok(svg.startsWith('<svg') && !svg.includes('NaN'), id + ' ' + pos);
  }
});

test('抽題: 基礎題 10 題, 進階題先抽有標籤且沒做過的', () => {
  const S = YQ.Store;
  assert.equal(S.pickBasic(Q, 'SS').length, 10);
  const adv = S.pickAdvanced(Q, 'P', {});
  assert.equal(adv.length, 10);
  assert.ok(adv.every((x) => x.q.positions.includes('P')));
  // 做過的放後面
  const tagged = Q.filter((q) => q.level === 'advanced' && q.positions.includes('LF'));
  const recs = {};
  tagged.slice(0, tagged.length - 3).forEach((q, i) => { recs[q.id + '|LF'] = { n: 1, ok: 1, last: i + 1 }; });
  const pick = S.pickAdvanced(Q, 'LF', recs).map((x) => x.q.id);
  tagged.slice(-3).forEach((q) => assert.ok(pick.includes(q.id), '沒做過的 ' + q.id + ' 要被抽到'));
});

test('錯題本: 答錯加入, 連續答對 2 次移出, 找不到的題目忽略', () => {
  const S = YQ.Store;
  S._setMem({ records: {}, wrong: {} });
  S.record('ss-01', 'SS', false, 1, 1);
  assert.equal(S.wrongCount(Q), 1);
  S.record('ss-01', 'SS', true, 0, 2);
  assert.equal(S.wrongCount(Q), 1);
  S.record('ss-01', 'SS', true, 0, 3);
  assert.equal(S.wrongCount(Q), 0);
  S._setMem({ records: {}, wrong: { 'gone-999|SS': { streak: 0, added: 1, last: 1 } } });
  assert.equal(S.pickReview(Q, S.load().wrong).length, 0);
});
