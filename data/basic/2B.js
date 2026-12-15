/* 基礎題: 二壘手 */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: '2b-01', level: 'basic', stars: 1, positions: ['2B'], play: 'single-rf-0',
      situation: { score: [1, 0], inning: 2, half: 'top', outs: 1, batter: 8, bats: 'L', count: [0, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到右外野與二壘的連線上當中繼', '壘上無人的右外野安打, 二壘手離右外野最近, 出去當中繼目標. 二壘交給游擊手補.', true),
        O('補二壘', '右外野安打時由游擊手補二壘, 你出去當中繼. 兩個人都在二壘, 中間就沒人接應.'),
        O('回一壘補壘', '一壘手確認打者踩壘後會自己回一壘.'),
        O('往右外野後方補位', '右外野後方是中外野手的工作.'),
      ],
    },
    {
      id: '2b-02', level: 'basic', stars: 1, positions: ['2B'], play: 'single-lf-0',
      situation: { score: [0, 1], inning: 1, half: 'top', outs: 2, batter: 3, bats: 'R', count: [3, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('進二壘壘包接球', '左外野安打由游擊手出去當中繼, 二壘就由你補, 防打者衝二壘.', true),
        O('出去當中繼', '左外野離游擊手比較近, 中繼是游擊手的工作. 你也出去, 二壘就沒人.'),
        O('回一壘補壘', '一壘手會回一壘. 二壘比較需要你.'),
        O('跑到左外野後方補位', '左外野後方是中外野手的工作, 你也趕不到.'),
      ],
    },
    {
      id: '2b-03', level: 'basic', stars: 1, positions: ['2B'], play: 'gb-ss-r1-dp',
      situation: { score: [2, 2], inning: 4, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 2] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('補二壘, 踩壘接球後轉傳一壘', '游擊方向的滾地球, 由二壘手補二壘. 1 出局一壘有人, 雙殺就能結束這一局.', true),
        O('往游擊手後方補位', '游擊手後方是左外野手的工作. 二壘沒人補, 游擊手只能傳一壘.'),
        O('回一壘', '一壘手自己會回一壘接第二傳.'),
        O('等球傳過來再跑去二壘', '雙殺要搶時間, 看到滾地球就要立刻進壘包, 等球來才跑一定來不及.'),
      ],
    },
    {
      id: '2b-04', level: 'basic', stars: 1, positions: ['2B'], play: 'steal-r1-rhb',
      situation: { score: [0, 0], inning: 3, half: 'top', outs: 1, batter: 4, bats: 'R', count: [0, 0] },
      key: ['runners', 'bats'], question: ASK,
      options: [
        O('進二壘接捕手的傳球', '右打者容易把球拉向左半邊, 游擊手要留在原位守備, 所以由二壘手補二壘.', true),
        O('往二壘後方補位', '這是左打者時二壘手的工作. 右打者時由游擊手在後方補位.'),
        O('留在原位不動', '二壘沒人接球, 跑者會輕鬆盜壘成功.'),
        O('回一壘', '跑者已經離開一壘往二壘跑, 一壘不需要人.'),
      ],
    },
    {
      id: '2b-05', level: 'basic', stars: 1, positions: ['2B'], play: 'bunt-r1',
      situation: { score: [1, 2], inning: 5, half: 'top', outs: 0, batter: 8, bats: 'R', count: [0, 0] },
      key: ['runners', 'outs'], question: ASK,
      options: [
        O('補一壘', '一壘手往前衝防觸擊, 一壘空了, 由二壘手補一壘接傳球.', true),
        O('補二壘', '二壘由游擊手補. 你們兩個都去二壘, 一壘就沒人.'),
        O('往前衝去接球', '你離本壘太遠, 投手和一三壘手會處理. 一壘沒人補才是大問題.'),
        O('往一壘後方補位', '一壘後方是右外野手的工作. 一壘上要有人接球.'),
      ],
    },
    {
      id: '2b-06', level: 'basic', stars: 2, positions: ['2B'], play: 'single-cf-r2',
      situation: { score: [4, 4], inning: 6, half: 'top', outs: 2, batter: 1, bats: 'L', count: [2, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('補一壘', '中外野傳本壘時一壘手去當中繼, 一壘空了由二壘手補, 打者繞壘太大時可以觸殺.', true),
        O('補二壘', '二壘由游擊手補.'),
        O('出去當中繼', '中外野傳本壘的中繼是一壘手, 他站在投手丘前方的連線上.'),
        O('跑到本壘後方補位', '本壘後方是投手的工作.'),
      ],
    },
    {
      id: '2b-07', level: 'basic', stars: 2, positions: ['2B'], play: 'double-rf-gap-0',
      situation: { score: [2, 0], inning: 4, half: 'top', outs: 0, batter: 4, bats: 'L', count: [1, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('當第一中繼, 跑到外野與三壘的連線上', '右中外野長打由二壘手當第一中繼, 舉雙手大喊讓外野手看到. 游擊手在你後面當第二中繼.', true),
        O('當第二中繼, 站在游擊手後面', '球在右半邊, 你比游擊手近, 應該是第一中繼.'),
        O('補二壘', '二壘由一壘手跟著打者補.'),
        O('回一壘補壘', '打者已經過了一壘, 一壘不需要人.'),
      ],
    },
    {
      id: '2b-08', level: 'basic', stars: 2, positions: ['2B'], play: 'double-lf-gap-0',
      situation: { score: [1, 1], inning: 2, half: 'top', outs: 2, batter: 6, bats: 'R', count: [3, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('當第二中繼, 站在游擊手後方 4 ~ 5 公尺', '左中外野長打由游擊手當第一中繼, 你跟在後面接傳偏或漏掉的球.', true),
        O('當第一中繼', '球在左半邊, 游擊手比較近, 由他當第一中繼.'),
        O('補二壘', '二壘由一壘手跟著打者補. 你要跟著游擊手出去.'),
        O('留在一壘附近', '打者已經跑向二壘, 一壘不需要人.'),
      ],
    },
    {
      id: '2b-09', level: 'basic', stars: 1, positions: ['2B'], play: 'steal-r1-lhb',
      situation: { score: [3, 0], inning: 6, half: 'top', outs: 2, batter: 2, bats: 'L', count: [1, 1] },
      key: ['runners', 'bats'], question: ASK,
      options: [
        O('往二壘後方補位, 防捕手暴傳', '左打者時由游擊手補二壘, 二壘手留在後方擋暴傳.', true),
        O('進二壘接球', '左打者容易拉打到右半邊, 二壘手要留在原位守備, 所以二壘由游擊手補.'),
        O('留在原位不動', '捕手暴傳時沒人擋球, 跑者會直接衝三壘.'),
        O('跑去補一壘', '跑者已經離開一壘, 一壘不需要人.'),
      ],
    },
    {
      id: '2b-10', level: 'basic', stars: 1, positions: ['2B'], play: 'pop-behind-2b',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 1, batter: 2, bats: 'R', count: [2, 1] },
      key: [], question: ASK,
      options: [
        O('往後追, 聽到中外野手喊 "我的" 就讓開', '往前衝的中外野手面對來球, 比往後退的你好接, 所以外野手優先.', true),
        O('不管怎樣都自己接', '往後退接球很難, 中外野手也全速衝過來, 很容易相撞受傷.'),
        O('站著不動, 等別人接', '在有人喊 "我的" 之前, 每個人都要追.'),
        O('回二壘補壘', '二壘由游擊手補. 你離球最近之一, 要先追.'),
      ],
    },
  ]);
})();
