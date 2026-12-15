/* 畫面與流程: 首頁 → 選守位 → 答題/解答 → 結算, 以及錯題複習與設定.
 * 用網址 # 切換畫面, 手機的返回鍵也能用. */
(function () {
  'use strict';
  const YQ = (window.YQ = window.YQ || {});
  const F = YQ.Field, S = YQ.Store;
  const REPO = 'YiLongSun/YakyuIQ';
  const app = document.getElementById('app');

  const ALL = (YQ.QUESTIONS || []).slice();
  const PLAYS = YQ.PLAYS || {};
  const MODE_NAME = { basic: '基礎題', advanced: '進階題', review: '錯題複習' };

  // 選守位畫面的按鈕位置 (比實際站位分散一點, 手機上才不會重疊)
  const PICK_XY = { P: [50, 77], C: [50, 93], '1B': [74, 72], '2B': [62, 55], '3B': [26, 72], SS: [38, 55], LF: [20, 36], CF: [50, 24], RF: [80, 36] };
  let quiz = null; // 目前這一輪
  let anim = null;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stars = (n) => '<span class="stars" aria-label="難度 ' + n + ' 顆星">' + '★'.repeat(n) + '<span class="dim">' + '★'.repeat(3 - n) + '</span></span>';
  const playOf = (q) => {
    const p = PLAYS[q.play] || {};
    return Object.assign({}, p, q.override || {});
  };
  const basicPositions = () => F.POSITIONS.filter((p) => ALL.some((q) => q.level === 'basic' && q.positions[0] === p));

  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function stopAnim() { if (anim) { anim.destroy(); anim = null; } }

  /* ---------------- 首頁 ---------------- */
  function renderHome() {
    const st = S.stats(ALL);
    const nWrong = S.wrongCount(ALL);
    const nAdv = ALL.filter((q) => q.level === 'advanced').length;
    const pct = (a) => (a[1] ? Math.round((a[0] / a[1]) * 100) + '%' : '-');
    const hasStats = Object.keys(st).length > 0;
    app.innerHTML =
      '<section class="home">' +
      '<div class="hero"><img src="assets/logo.svg" alt="" class="logo"><h1>YakyuIQ</h1>' +
      '<p class="sub">乙組棒球守備觀念練習: 看狀況, 做判斷, 看全場怎麼跑位.</p></div>' +
      '<div class="menu">' +
      '<button class="big" data-go="#/pick/basic"><b>基礎題</b><small>依你的守位, 每輪 10 題, ★ ~ ★★</small></button>' +
      '<button class="big" data-go="#/pick/advanced"><b>進階題</b><small>' + nAdv + ' 題共用題庫, 每輪抽 10 題, ★★ ~ ★★★</small></button>' +
      '<button class="big alt" data-go="#/review"' + (nWrong ? '' : ' disabled') + '><b>錯題複習</b><small>' + (nWrong ? '錯題本有 ' + nWrong + ' 題, 連續答對 2 次就移出' : '目前沒有錯題') + '</small></button>' +
      '</div>' +
      (hasStats
        ? '<h2>我的答對率</h2><table class="stats"><thead><tr><th>守位</th><th>基礎</th><th>進階</th></tr></thead><tbody>' +
          F.POSITIONS.filter((p) => st[p]).map((p) => '<tr><td>' + F.POS_NAME[p] + '</td><td>' + pct(st[p].basic) + '</td><td>' + pct(st[p].advanced) + '</td></tr>').join('') +
          '</tbody></table>'
        : '') +
      '<div class="howto"><h2>怎麼玩</h2><ol>' +
      '<li>選基礎題或進階題, 再選你的守位.</li>' +
      '<li>畫面上方是你守位看出去的視野, 圓圈是球的落點.</li>' +
      '<li>讀記分板與打擊狀況, 從 4 個選項選出正確的動作.</li>' +
      '<li>看解答, 全員任務表與俯視跑位動畫: 每一球, 9 個人都要動.</li></ol>' +
      '<p class="rules">題目依乙組常見規則設計: 打 7 局或比賽滿 2.5 小時不進新局, 沒有延長賽, 使用指定打擊.</p></div>' +
      '<p class="note">作答紀錄只存在這台裝置的瀏覽器裡, 換手機或清除瀏覽器資料就會消失. <a href="#/settings">設定</a></p>' +
      footer() +
      '</section>';
  }
  function footer() {
    return '<footer class="foot">題目內容 <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hant" target="_blank" rel="noopener">CC BY-NC 4.0</a>, 程式碼 MIT. ' +
      '<a href="https://github.com/' + REPO + '" target="_blank" rel="noopener">GitHub</a></footer>';
  }

  /* ---------------- 選守位 ---------------- */
  function renderPick(mode) {
    const open = mode === 'basic' ? basicPositions() : F.POSITIONS.slice();
    const btns = F.POSITIONS.map((p) => {
      const xy = PICK_XY[p];
      const ok = open.indexOf(p) >= 0;
      const left = xy[0], top = ((xy[1] - 6) / 94) * 100;
      return '<button class="pos-btn" style="left:' + left + '%;top:' + top + '%"' +
        (ok ? ' data-pos="' + p + '"' : ' disabled title="即將推出"') + '>' +
        '<b>' + F.POS_SHORT[p] + '</b><small>' + F.POS_NAME[p] + '</small></button>';
    }).join('');
    app.innerHTML =
      '<section class="pick">' +
      '<div class="topbar"><button class="icon" data-go="#/" aria-label="回首頁">←</button><h1>' + MODE_NAME[mode] + ': 選你的守位</h1></div>' +
      '<div class="pick-field"><svg viewBox="0 6 100 94" aria-hidden="true">' + F.fieldBaseSVG() + '</svg>' + btns + '</div>' +
      (mode === 'basic' && open.length < 9 ? '<p class="note">灰色守位的基礎題還在製作中, 可以先玩進階題.</p>' : '') +
      (mode === 'advanced' ? '<p class="note">進階題每題都標了主要處理球的 3 個守位, 會先抽和你守位有關的題目. 解答一律說明 9 個人怎麼跑.</p>' : '') +
      '</section>';
    app.querySelectorAll('[data-pos]').forEach((b) => b.addEventListener('click', () => startQuiz(mode, b.getAttribute('data-pos'))));
  }

  /* ---------------- 答題 ---------------- */
  function startQuiz(mode, pos, list) {
    const db = S.load();
    if (!list) {
      if (mode === 'basic') list = S.pickBasic(ALL, pos);
      else if (mode === 'advanced') list = S.pickAdvanced(ALL, pos, db.records);
      else list = S.pickReview(ALL, db.wrong);
    }
    if (!list.length) { go('#/'); return; }
    quiz = { mode, pos, list, i: 0, answers: [] };
    if (location.hash === '#/quiz') renderQuiz();
    else if (location.hash === '#/review') location.replace('#/quiz');
    else location.hash = '#/quiz';
  }

  function scoreboard(q, showAll, play) {
    const s = q.situation || {};
    const keys = q.key || [];
    const runners = play.runners || [];
    const items = [];
    const add = (k, label, html) => {
      if (!showAll && keys.indexOf(k) < 0) return;
      items.push('<div class="sb-item" data-k="' + k + '"><small>' + label + '</small><b>' + html + '</b></div>');
    };
    if (s.score) add('score', '比分', '我隊 ' + s.score[0] + ' : ' + s.score[1] + ' 對手');
    if (s.inning) add('inning', '局數', s.inning + ' 局' + (s.half === 'bottom' ? '下' : '上'));
    add('outs', '出局', '<span class="outs">' + [0, 1, 2].map((i) => '<i class="' + (i < (s.outs || 0) ? 'on' : '') + '"></i>').join('') + '</span><span class="sr">' + (s.outs || 0) + ' 出局</span>');
    add('runners', '壘上', diamond(runners));
    if (s.batter) add('batter', '棒次', '第 ' + s.batter + ' 棒');
    if (s.bats) add('bats', '打者', s.bats === 'L' ? '左打' : '右打');
    if (s.count) add('count', '球數', s.count[1] + ' 好 ' + s.count[0] + ' 壞');
    if (s.clock) add('clock', '比賽時間', esc(s.clock));
    if (!items.length) return '<div class="sb sb-empty">這題的記分板資訊不影響答案</div>';
    return '<div class="sb">' + items.join('') + '</div>';
  }
  function diamond(r) {
    const on = (b) => (r.indexOf(b) >= 0 ? ' on' : '');
    const txt = r.length ? r.map((b) => b + ' 壘').join(', ') + '有人' : '壘上無人';
    return '<svg class="dia" viewBox="0 0 30 22" aria-hidden="true">' +
      '<rect class="b' + on(2) + '" x="11" y="1" width="8" height="8" transform="rotate(45 15 5)"/>' +
      '<rect class="b' + on(3) + '" x="3" y="9" width="8" height="8" transform="rotate(45 7 13)"/>' +
      '<rect class="b' + on(1) + '" x="19" y="9" width="8" height="8" transform="rotate(45 23 13)"/>' +
      '</svg><span class="sr">' + txt + '</span><span class="dia-t">' + (r.length ? r.join(' ') + ' 壘' : '無人') + '</span>';
  }

  function renderQuiz() {
    stopAnim();
    if (!quiz) { go('#/'); return; }
    const item = quiz.list[quiz.i];
    const q = item.q, pos = item.pos, play = playOf(q);
    const showAll = q.level === 'advanced';
    quiz.order = S.shuffle(q.options.map((_, i) => i));
    quiz.answered = false;
    app.innerHTML =
      '<section class="quiz">' +
      '<div class="qbar"><button class="icon" data-act="quit" aria-label="結束這一輪">✕</button>' +
      '<span class="prog">' + MODE_NAME[quiz.mode] + ' · ' + F.POS_NAME[pos] + ' · ' + (quiz.i + 1) + ' / ' + quiz.list.length + '</span>' + stars(q.stars) + '</div>' +
      '<div class="view">' + F.viewSVG(pos, play) + '</div>' +
      scoreboard(q, showAll, play) +
      '<p class="play-text">' + esc(q.text || play.text) + '</p>' +
      '<p class="ask">' + esc(q.question) + '</p>' +
      '<div class="opts">' + quiz.order.map((oi, k) =>
        '<button class="opt" data-oi="' + oi + '"><span class="num">' + (k + 1) + '</span><span class="t">' + esc(q.options[oi].text) + '</span><span class="mark" aria-hidden="true"></span></button>').join('') +
      '</div>' +
      '<div class="answer" hidden></div>' +
      '</section>';
    app.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => answer(+b.getAttribute('data-oi'))));
    window.scrollTo(0, 0);
  }

  function answer(oi) {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;
    const item = quiz.list[quiz.i];
    const q = item.q, pos = item.pos, play = playOf(q);
    const ci = q.options.findIndex((o) => o.correct);
    const ok = oi === ci;
    S.record(q.id, pos, ok, oi);
    quiz.answers[quiz.i] = { ok, choice: oi };

    app.querySelectorAll('.opt').forEach((b) => {
      const i = +b.getAttribute('data-oi');
      b.disabled = true;
      if (i === ci) { b.classList.add('right'); b.querySelector('.mark').textContent = '✓'; }
      else if (i === oi) { b.classList.add('wrong'); b.querySelector('.mark').textContent = '✗'; }
    });
    // 進階題記分板已全部顯示, 基礎題補上完整記分板; 關鍵欄位標亮
    const sbOld = app.querySelector('.sb');
    if (sbOld) sbOld.outerHTML = scoreboard(q, true, play);
    app.querySelectorAll('.sb-item').forEach((it) => { if ((q.key || []).indexOf(it.getAttribute('data-k')) >= 0) it.classList.add('key'); });

    const roles = play.roles || {};
    const others = q.options.map((o, i) => ({ o, i })).filter((x) => x.i !== ci);
    const ans = app.querySelector('.answer');
    const last = quiz.i === quiz.list.length - 1;
    ans.innerHTML =
      '<div class="verdict ' + (ok ? 'ok' : 'ng') + '">' + (ok ? '✓ 答對了' : '✗ 答錯了') + '</div>' +
      '<div class="explain"><p class="correct-t">正解: ' + esc(q.options[ci].text) + '</p><p>' + esc(q.options[ci].why) + '</p>' +
      (q.note ? '<p class="tip">' + esc(q.note) + '</p>' : '') +
      ((q.key || []).length ? '<p class="keyhint">關鍵資訊: ' + q.key.map(keyName).join(', ') + ' (記分板上標亮的欄位)</p>' : '') +
      '</div>' +
      '<div class="whys"><h3>其他選項為什麼不對</h3>' + others.map((x) =>
        '<details' + (x.i === oi ? ' open' : '') + '><summary>' + (x.i === oi ? '✗ ' : '') + esc(x.o.text) + '</summary><p>' + esc(x.o.why) + '</p></details>').join('') +
      '</div>' +
      '<h3>全員任務表</h3><table class="roles"><tbody>' +
      [pos].concat(F.POSITIONS.filter((p) => p !== pos)).map((p) =>
        '<tr class="' + (p === pos ? 'me' : '') + '"><th>' + F.POS_NAME[p] + '</th><td>' + esc(roles[p] || '') + '</td></tr>').join('') +
      '</tbody></table>' +
      '<h3>跑位動畫</h3><div class="anim"></div>' +
      (q.video && q.video.url ? '<a class="btn video" href="' + esc(q.video.url) + '" target="_blank" rel="noopener">▶ 看真實比賽' + (q.video.title ? ': ' + esc(q.video.title) : '') + '</a>' : '') +
      '<p class="report"><a href="' + issueUrl(q, pos) + '" target="_blank" rel="noopener">這題有錯?</a> <span class="qid">' + esc(q.id) + '</span>' +
      (q.ref ? ' <span class="ref">參考: ' + esc(q.ref) + '</span>' : '') + '</p>' +
      '<div class="next-wrap"><button class="btn primary next" data-act="next">' + (last ? '看結算' : '下一題') + ' →</button></div>';
    ans.hidden = false;
    anim = YQ.Anim(ans.querySelector('.anim'), play, pos);
    setTimeout(() => {
      const v = app.querySelector('.verdict');
      if (v) v.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }, 60);
  }
  function keyName(k) {
    return { score: '比分', inning: '局數', outs: '出局數', runners: '壘上跑者', batter: '棒次', bats: '左右打', count: '球數', clock: '比賽時間' }[k] || k;
  }
  function issueUrl(q, pos) {
    const title = '[題目回報] ' + q.id;
    const body = '題目: ' + q.id + '\n守位: ' + pos + '\n\n哪裡有錯:\n\n正確應該是:\n';
    return 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
  }
  function next() {
    if (!quiz || !quiz.answered) return;
    stopAnim();
    if (quiz.i < quiz.list.length - 1) { quiz.i += 1; renderQuiz(); }
    else go('#/result');
  }

  /* ---------------- 結算 ---------------- */
  function renderResult() {
    stopAnim();
    if (!quiz || quiz.answers.length === 0) { go('#/'); return; }
    const done = quiz.answers.filter(Boolean);
    const nOk = done.filter((a) => a.ok).length;
    const wrongItems = quiz.list.filter((_, i) => quiz.answers[i] && !quiz.answers[i].ok);
    app.innerHTML =
      '<section class="result">' +
      '<div class="topbar"><button class="icon" data-go="#/" aria-label="回首頁">←</button><h1>' + MODE_NAME[quiz.mode] + ' 結算</h1></div>' +
      '<div class="score"><b>' + nOk + '</b> / ' + done.length + ' 題答對</div>' +
      '<ol class="rlist">' + quiz.list.map((it, i) => {
        const a = quiz.answers[i];
        if (!a) return '';
        const p = playOf(it.q);
        return '<li class="' + (a.ok ? 'ok' : 'ng') + '"><span class="m">' + (a.ok ? '✓' : '✗') + '</span><span>' + esc(it.q.text || p.text) + '</span>' + stars(it.q.stars) + '</li>';
      }).join('') + '</ol>' +
      '<div class="menu">' +
      (wrongItems.length ? '<button class="big" data-act="redo-wrong"><b>複習本輪錯題</b><small>' + wrongItems.length + ' 題</small></button>' : '') +
      (quiz.mode === 'review'
        ? '<button class="big" data-act="again"><b>再複習一輪</b></button>'
        : '<button class="big" data-act="again"><b>再來一輪</b><small>' + F.POS_NAME[quiz.pos] + '</small></button>' +
          '<button class="big alt" data-go="#/pick/' + quiz.mode + '"><b>換守位</b></button>') +
      '<button class="big alt" data-go="#/"><b>回首頁</b></button>' +
      '</div></section>';
    const btnW = app.querySelector('[data-act="redo-wrong"]');
    if (btnW) btnW.addEventListener('click', () => startQuiz(quiz.mode, quiz.pos, wrongItems));
    app.querySelector('[data-act="again"]').addEventListener('click', () => startQuiz(quiz.mode, quiz.pos));
    window.scrollTo(0, 0);
  }

  /* ---------------- 設定 ---------------- */
  function renderSettings() {
    app.innerHTML =
      '<section class="settings">' +
      '<div class="topbar"><button class="icon" data-go="#/" aria-label="回首頁">←</button><h1>設定</h1></div>' +
      '<p>作答紀錄存在這台裝置瀏覽器的 localStorage (<code>' + S.KEY + '</code>), 不會上傳到任何地方.</p>' +
      '<button class="btn danger" data-act="reset">重設所有紀錄</button>' +
      '<p class="note">匯出 / 匯入紀錄會在之後的版本加入.</p>' +
      '<h2>關於</h2><p>YakyuIQ 用情境選擇題教乙組棒球選手守備時的跑位與補位. 題目沒有事前審核, 發現錯誤請按解答下方的 "這題有錯?" 回報.</p>' +
      '<p>題目共 ' + ALL.length + ' 題 (基礎 ' + ALL.filter((q) => q.level === 'basic').length + ', 進階 ' + ALL.filter((q) => q.level === 'advanced').length + ').</p>' +
      footer() + '</section>';
    const b = app.querySelector('[data-act="reset"]');
    b.addEventListener('click', () => {
      if (b.dataset.armed) { S.reset(); b.textContent = '已重設'; b.disabled = true; return; }
      b.dataset.armed = '1'; b.textContent = '再按一次確認重設';
    });
  }

  /* ---------------- 路由 ---------------- */
  function route() {
    const h = location.hash || '#/';
    if (h !== '#/quiz' && h !== '#/result') stopAnim();
    if (h.indexOf('#/pick/') === 0) renderPick(h.slice(7) === 'advanced' ? 'advanced' : 'basic');
    else if (h === '#/quiz') renderQuiz();
    else if (h === '#/result') renderResult();
    else if (h === '#/review') startQuiz('review', null);
    else if (h === '#/settings') renderSettings();
    else renderHome();
    document.title = 'YakyuIQ 守備觀念練習';
  }

  app.addEventListener('click', (ev) => {
    const g = ev.target.closest('[data-go]');
    if (g && !g.disabled) { ev.preventDefault(); go(g.getAttribute('data-go')); return; }
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    const act = a.getAttribute('data-act');
    if (act === 'next') next();
    else if (act === 'quit') { quiz && quiz.answers.length ? go('#/result') : go('#/'); }
  });
  document.addEventListener('keydown', (ev) => {
    if (location.hash !== '#/quiz' || !quiz || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (!quiz.answered && /^[1-4]$/.test(ev.key)) {
      const oi = quiz.order[+ev.key - 1];
      if (oi != null) answer(oi);
    } else if (quiz.answered && (ev.key === 'Enter' || ev.key === 'ArrowRight')) {
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.anim-ctrl, details, a')) return;
      ev.preventDefault(); next();
    }
  });
  window.addEventListener('hashchange', route);
  route();
})();
