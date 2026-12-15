/* 畫面與流程: 首頁 → 選守位 → 答題/解答 → 結算, 以及錯題複習與設定.
 * 用網址 # 切換畫面, 手機的返回鍵也能用. */
(function () {
  'use strict';
  const YQ = (window.YQ = window.YQ || {});
  const F = YQ.Field, S = YQ.Store;
  const REPO = 'YiLongSun/YakyuIQ';
  const SITE = 'https://yilongsun.github.io/YakyuIQ/';
  const NAME = '野球智慧';
  const app = document.getElementById('app');

  const ALL = (YQ.QUESTIONS || []).slice();
  const PLAYS = YQ.PLAYS || {};
  const MODE_NAME = { basic: '基礎題', advanced: '進階題', review: '錯題複習', single: '指定題目' };

  /* 題目編號: YQ-<題目 id>-<守位>, 例如 YQ-ADV-014-SS. 同一題不同守位的視野不同, 所以編號包含守位. */
  const codeOf = (q, pos) => 'YQ-' + q.id.toUpperCase() + '-' + pos;
  function parseCode(raw) {
    let c = String(raw || '').trim().toUpperCase().replace(/[\s_]+/g, '-').replace(/^YQ-?/, '');
    if (!c) return null;
    let pos = null;
    const m = c.match(/-(P|C|1B|2B|3B|SS|LF|CF|RF)$/);
    const tryId = (id) => ALL.find((q) => q.id.toUpperCase() === id);
    let q = m ? tryId(c.slice(0, -m[0].length)) : null;
    if (q) pos = m[1];
    else q = tryId(c); // 沒有守位時, 用這題問的守位
    if (!q) return null;
    // 每題只問特定守位; 舊編號帶了別的守位時, 改用這題問的守位
    if (!pos || q.positions.indexOf(pos) < 0) pos = q.positions[0];
    return { q, pos };
  }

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
  const openPositions = (level) => F.POSITIONS.filter((p) => ALL.some((q) => q.level === level && q.positions.indexOf(p) >= 0));
  const videosOf = (q) => { const v = q.video || (PLAYS[q.play] || {}).video; return v ? [].concat(v) : []; };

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
      '<div class="hero"><img src="assets/logo.svg" alt="" class="logo"><h1>YakyuIQ</h1><p class="cname">' + NAME + '</p>' +
      '<p class="sub">乙組棒球守備觀念練習: 看狀況, 做判斷, 看全場怎麼跑位.</p></div>' +
      '<div class="menu">' +
      '<button class="big" data-go="#/pick/basic"><b>基礎題</b><small>依你的守位, 每輪 10 題, ★ ~ ★★</small></button>' +
      '<button class="big" data-go="#/pick/advanced"><b>進階題</b><small>依你的守位, 共 ' + nAdv + ' 題, 每輪 10 題, ★★ ~ ★★★</small></button>' +
      '<button class="big alt" data-go="#/review"' + (nWrong ? '' : ' disabled') + '><b>錯題複習</b><small>' + (nWrong ? '錯題本有 ' + nWrong + ' 題, 連續答對 2 次就移出' : '目前沒有錯題') + '</small></button>' +
      '</div>' +
      '<form class="find" autocomplete="off"><label for="code">輸入題目編號, 直接作答那一題</label>' +
      '<div class="find-row"><input id="code" name="code" placeholder="例如 YQ-ADV-014-SS" autocapitalize="characters" spellcheck="false">' +
      '<button class="btn primary" type="submit">前往</button></div><p class="find-err" hidden>找不到這個題目編號, 請再確認一次.</p></form>' +
      (hasStats
        ? '<h2>我的答對率</h2><table class="stats"><thead><tr><th>守位</th><th>基礎</th><th>進階</th></tr></thead><tbody>' +
          F.POSITIONS.filter((p) => st[p]).map((p) => '<tr><td>' + F.POS_NAME[p] + '</td><td>' + pct(st[p].basic) + '</td><td>' + pct(st[p].advanced) + '</td></tr>').join('') +
          '</tbody></table>'
        : '') +
      '<div class="howto"><h2>怎麼玩</h2><ol>' +
      '<li>選基礎題或進階題, 再選你的守位.</li>' +
      '<li>畫面上方是你守位看出去的視野, 圓圈是球的落點.</li>' +
      '<li>讀記分板與打擊狀況, 從 4 個選項選出正確的動作.</li>' +
      '<li>看解答, 全員任務表與俯視跑位動畫: 每一球, 9 個人都要動.</li>' +
      '<li>對答案有疑問? 按題目上方的 "複製題目", 貼到 LINE 和隊友討論. 隊友在首頁輸入題目編號, 就能做同一題.</li></ol>' +
      '<p class="rules">題目依乙組常見規則設計: 打 7 局或比賽滿 2.5 小時不進新局, 沒有延長賽, 使用指定打擊.</p></div>' +
      '<p class="note">作答紀錄只存在這台裝置的瀏覽器裡, 換手機或清除瀏覽器資料就會消失. <a href="#/settings">設定</a></p>' +
      footer() +
      '</section>';
    const form = app.querySelector('.find');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const hit = parseCode(form.code.value);
      if (!hit) { form.querySelector('.find-err').hidden = false; return; }
      go('#/q/' + codeOf(hit.q, hit.pos));
    });
  }
  function footer() {
    return '<footer class="foot">' + NAME + ' 採用 <a href="https://github.com/' + REPO + '/blob/main/LICENSE" target="_blank" rel="noopener">MIT</a> 授權. 示範影片連結到 MLB.com, 影片版權屬於 MLB. ' +
      '<a href="https://github.com/' + REPO + '" target="_blank" rel="noopener">GitHub</a></footer>';
  }

  /* ---------------- 選守位 ---------------- */
  function renderPick(mode) {
    const open = openPositions(mode);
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
      (open.length < 9 ? '<p class="note">灰色守位的題目還在製作中.</p>' : '') +
      (mode === 'advanced' ? '<p class="note">進階題只問你選的守位, 沒做過的題目先出. 解答一律說明 9 個人怎麼跑.</p>' : '') +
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
    else if (location.hash === '#/review' || location.hash.indexOf('#/q/') === 0) location.replace('#/quiz');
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
      '<div class="qcode"><span>題目編號 <b>' + codeOf(q, pos) + '</b></span><button type="button" class="copy" data-act="copy">複製題目</button></div>' +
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
      (videosOf(q).length ? '<div class="videos">' + videosOf(q).map(videoLink).join('') + '</div>' : '') +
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
  /* 示範影片: 題目的 video 優先, 沒有就用情境 (play) 的 video. 一支 { url, title, start } 或多支 [...] (start = 從第幾秒開始, 只支援 YouTube) */
  function videoLink(v) {
    if (!v || !v.url || !/^https:\/\//.test(v.url)) return '';
    let url = v.url;
    if (v.start && /youtu\.?be/.test(url)) url += (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + (v.start | 0);
    return '<a class="btn video" href="' + esc(url) + '" target="_blank" rel="noopener"><span class="v-txt"><b>🎬 看 MLB 怎麼守 🎬</b>' + (v.title ? ' ' + esc(v.title) : '') + '</span><span class="v-play" aria-hidden="true">▶</span></a>';
  }
  function keyName(k) {
    return { score: '比分', inning: '局數', outs: '出局數', runners: '壘上跑者', batter: '棒次', bats: '左右打', count: '球數', clock: '比賽時間' }[k] || k;
  }
  function issueUrl(q, pos) {
    const title = '[題目回報] ' + q.id;
    const body = '題目: ' + q.id + '\n守位: ' + pos + '\n\n哪裡有錯:\n\n正確應該是:\n';
    return 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
  }
  function situationText(q, play) {
    const s = q.situation || {};
    const r = play.runners || [];
    const parts = [];
    if (s.score) parts.push('比分 我隊 ' + s.score[0] + ' : ' + s.score[1] + ' 對手');
    if (s.inning) parts.push(s.inning + ' 局' + (s.half === 'bottom' ? '下' : '上'));
    parts.push((s.outs || 0) + ' 出局');
    parts.push(r.length ? r.join(', ') + ' 壘有人' : '壘上無人');
    if (s.batter) parts.push('第 ' + s.batter + ' 棒 ' + (s.bats === 'L' ? '左打' : '右打'));
    if (s.count) parts.push(s.count[1] + ' 好 ' + s.count[0] + ' 壞');
    if (s.clock) parts.push(s.clock);
    return parts.join(' | ');
  }
  function questionText() {
    const item = quiz.list[quiz.i];
    const q = item.q, pos = item.pos, play = playOf(q);
    const code = codeOf(q, pos);
    const lines = [
      '[' + NAME + '] 題目編號 ' + code,
      '守位: ' + F.POS_NAME[pos] + ' (' + (q.level === 'basic' ? '基礎題' : '進階題') + ' ' + '★'.repeat(q.stars) + ')',
      '狀況: ' + situationText(q, play),
      '打擊: ' + (q.text || play.text),
      '問題: ' + q.question,
    ];
    quiz.order.forEach((oi, k) => lines.push((k + 1) + '. ' + q.options[oi].text));
    const a = quiz.answers[quiz.i];
    if (quiz.answered && a) {
      const ci = q.options.findIndex((o) => o.correct);
      lines.push('我選了 ' + (quiz.order.indexOf(a.choice) + 1) + ', 網站的正解是 ' + (quiz.order.indexOf(ci) + 1) + '.');
    }
    const base = /^https?:/.test(location.protocol) ? location.href.split('#')[0] : SITE;
    lines.push('在首頁輸入題目編號, 或打開這個連結作答: ' + base + '#/q/' + code);
    return lines.join('\n');
  }
  function copyQuestion(btn) {
    const text = questionText();
    const done = (ok) => {
      btn.textContent = ok ? '已複製 ✓' : '複製失敗';
      setTimeout(() => { btn.textContent = '複製題目'; }, 1800);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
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
      (quiz.mode === 'single'
        ? '<button class="big" data-go="#/pick/' + quiz.list[0].q.level + '"><b>繼續練習' + MODE_NAME[quiz.list[0].q.level] + '</b></button>'
        : quiz.mode === 'review'
        ? '<button class="big" data-act="again"><b>再複習一輪</b></button>'
        : '<button class="big" data-act="again"><b>再來一輪</b><small>' + F.POS_NAME[quiz.pos] + '</small></button>' +
          '<button class="big alt" data-go="#/pick/' + quiz.mode + '"><b>換守位</b></button>') +
      '<button class="big alt" data-go="#/"><b>回首頁</b></button>' +
      '</div></section>';
    const btnW = app.querySelector('[data-act="redo-wrong"]');
    if (btnW) btnW.addEventListener('click', () => startQuiz(quiz.mode === 'single' ? 'review' : quiz.mode, quiz.pos, wrongItems));
    const again = app.querySelector('[data-act="again"]');
    if (again) again.addEventListener('click', () => startQuiz(quiz.mode, quiz.pos));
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
    else if (h.indexOf('#/q/') === 0) {
      const hit = parseCode(decodeURIComponent(h.slice(4)));
      if (hit) startQuiz('single', hit.pos, [hit]); else go('#/');
    }
    else if (h === '#/settings') renderSettings();
    else renderHome();
    document.title = 'YakyuIQ ' + NAME;
  }

  app.addEventListener('click', (ev) => {
    const g = ev.target.closest('[data-go]');
    if (g && !g.disabled) { ev.preventDefault(); go(g.getAttribute('data-go')); return; }
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    const act = a.getAttribute('data-act');
    if (act === 'next') next();
    else if (act === 'copy') copyQuestion(a);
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
