/* 基礎題: 游擊手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'ss-01', level: 'basic', stars: 1, positions: ['SS'], play: 'single-lf-0',
      situation: { score: [2, 1], inning: 3, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到左外野與二壘的連線上當中繼', '壘上無人的左外野安打, 游擊手離左外野最近, 出去當中繼目標, 讓左外野手有明確的傳球方向. 二壘交給二壘手補.', true),
        O('進二壘壘包等傳球', '球在左邊, 游擊手應該出去當中繼, 二壘交給二壘手. 兩個人都擠在二壘, 中間就沒人接應.'),
        O('回三壘補壘', '三壘有三壘手自己回去, 你去三壘等於重複補位.'),
        O('留在原地看球', '每一球 9 個人都要動. 你不動, 左外野手的傳球就少了一個目標.'),
      ],
    },
    {
      id: 'ss-02', level: 'basic', stars: 1, positions: ['SS'], play: 'single-rf-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 2, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('補二壘, 接右外野的回傳', '右外野安打由二壘手出去當中繼, 二壘空了, 就由游擊手補二壘.', true),
        O('跑到右外野與二壘之間當中繼', '右外野離二壘手比較近, 中繼是二壘手的工作. 你也出去, 二壘就沒人.'),
        O('跑到一壘後方補位', '一壘後方是捕手的工作. 你離一壘太遠, 也趕不到.'),
        O('回三壘', '三壘手自己會回三壘. 二壘沒人補, 打者就能輕鬆上二壘.'),
      ],
    },
    {
      id: 'ss-03', level: 'basic', stars: 1, positions: ['SS'], play: 'gb-2b-r1-dp',
      situation: { score: [3, 1], inning: 4, half: 'top', outs: 0, batter: 7, bats: 'R', count: [0, 1] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('補二壘, 踩壘接球後轉傳一壘', '二壘方向的滾地球, 補二壘是游擊手的工作. 0 出局一壘有人, 有機會就完成雙殺.', true),
        O('往二壘手後方補位', '二壘沒人補, 二壘手只能傳一壘, 失去封殺領先跑者和雙殺的機會. 後方補位是外野手的工作.'),
        O('回三壘補壘', '三壘有三壘手. 你應該去最需要人的二壘.'),
        O('衝過去幫二壘手接球', '球是二壘手的, 你去搶只會撞在一起, 而且二壘沒人補.'),
      ],
    },
    {
      id: 'ss-04', level: 'basic', stars: 1, positions: ['SS'], play: 'steal-r1-lhb',
      situation: { score: [1, 1], inning: 2, half: 'top', outs: 1, batter: 3, bats: 'L', count: [1, 0] },
      key: ['runners', 'bats'], question: ASK,
      options: [
        O('進二壘接捕手的傳球', '左打者容易把球拉向右半邊, 二壘手要留在原位守備, 所以由游擊手補二壘.', true),
        O('往二壘後方補位, 防暴傳', '這是右打者時游擊手的工作. 左打者時由二壘手在後方補位.'),
        O('留在原位不動', '二壘會沒人接捕手的球, 跑者直接盜壘成功.'),
        O('往三壘移動', '跑者盜的是二壘, 三壘有三壘手守著.'),
      ],
      note: '很多球隊會在投球前由二游用手套遮住嘴巴互相確認誰補壘, 不一定只看左右打.',
    },
    {
      id: 'ss-05', level: 'basic', stars: 1, positions: ['SS'], play: 'steal-r1-rhb',
      situation: { score: [2, 3], inning: 5, half: 'top', outs: 0, batter: 4, bats: 'R', count: [1, 1] },
      key: ['runners', 'bats'], question: ASK,
      options: [
        O('往二壘後方補位, 防捕手暴傳', '右打者時由二壘手補二壘, 游擊手留在後方擋暴傳. 球漏掉時你能馬上撿球, 不讓跑者上三壘.', true),
        O('進二壘接球', '右打者容易拉打到左半邊, 游擊手要留在原位守備, 所以二壘由二壘手補. 兩人一起搶壘包也會撞在一起.'),
        O('跑去補三壘', '跑者盜的是二壘, 三壘有三壘手.'),
        O('留在原位不動', '捕手暴傳時沒人擋球, 跑者會直接衝上三壘.'),
      ],
    },
    {
      id: 'ss-06', level: 'basic', stars: 2, positions: ['SS'], play: 'single-rf-r1',
      situation: { score: [3, 2], inning: 6, half: 'top', outs: 0, batter: 3, bats: 'L', count: [1, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到右外野與三壘的連線上當中繼', '一壘跑者要衝三壘, 右外野傳三壘距離很長, 游擊手是最接近這條線的內野手, 由你當中繼.', true),
        O('補二壘', '二壘由二壘手補. 你去當往三壘的中繼.'),
        O('跑到三壘後方補位', '三壘後方是投手的工作.'),
        O('跑到右外野與二壘之間當中繼', '領先跑者往三壘跑, 球要傳三壘, 中繼必須站在通往三壘的線上.'),
      ],
    },
    {
      id: 'ss-07', level: 'basic', stars: 2, positions: ['SS'], play: 'double-lf-gap-0',
      situation: { score: [0, 2], inning: 3, half: 'top', outs: 1, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('當第一中繼, 跑到外野與三壘的連線上', '左中外野的長打由游擊手當第一中繼, 二壘手跟在你後面當第二中繼, 一壘手跟著打者補二壘.', true),
        O('補二壘', '二壘由一壘手跟著打者補. 長打時你要出去接應.'),
        O('當第二中繼, 站在二壘手後面', '球在左半邊時游擊手比較近, 是第一中繼. 右半邊的長打才由二壘手當第一中繼.'),
        O('補三壘', '三壘手自己回三壘接球.'),
      ],
    },
    {
      id: 'ss-08', level: 'basic', stars: 2, positions: ['SS'], play: 'double-rf-gap-0',
      situation: { score: [5, 5], inning: 5, half: 'top', outs: 2, batter: 1, bats: 'L', count: [2, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('當第二中繼, 站在二壘手後方 4 ~ 5 公尺', '右中外野長打由二壘手當第一中繼. 你跟在後面, 接住傳偏或漏掉的球, 並大聲告訴二壘手要傳哪.', true),
        O('當第一中繼', '球在右半邊, 二壘手比較近, 由他當第一中繼.'),
        O('補二壘', '一壘手會跟著打者補二壘. 你要跟著二壘手出去.'),
        O('補三壘', '三壘手自己回三壘.'),
      ],
    },
    {
      id: 'ss-09', level: 'basic', stars: 2, positions: ['SS'], play: 'single-lf-r2',
      situation: { score: [3, 3], inning: 6, half: 'top', outs: 1, batter: 2, bats: 'L', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('補三壘', '左外野傳本壘時由三壘手當中繼, 三壘空了, 就由游擊手補三壘.', true),
        O('出去當中繼', '左外野傳本壘的中繼是三壘手. 你也去當中繼, 三壘就沒人, 打者跑者能趁機推進.'),
        O('補二壘', '二壘由二壘手補.'),
        O('跑到本壘後方補位', '本壘後方是投手的工作.'),
      ],
      note: '有些球隊的做法是一壘手當所有傳本壘的中繼, 這時三壘手留在三壘, 游擊手補二壘.',
    },
    {
      id: 'ss-10', level: 'basic', stars: 1, positions: ['SS'], play: 'pop-shallow-lf',
      situation: { score: [4, 0], inning: 2, half: 'top', outs: 0, batter: 6, bats: 'R', count: [0, 2] },
      key: [], question: ASK,
      options: [
        O('往後追, 聽到左外野手喊 "我的" 就讓開', '往前跑的外野手面對來球, 視野比往後退的內野手好, 所以外野手優先. 你要追, 但聽到喊聲就讓開.', true),
        O('不管怎樣都自己接', '往後退接球本來就難, 外野手也全速衝過來, 很容易撞在一起.'),
        O('站著不動, 等別人接', '在有人喊 "我的" 之前, 每個人都要追. 都不追球就會掉.'),
        O('回二壘補壘', '二壘由二壘手補. 你最接近球, 要先追.'),
      ],
    },
  ]);
})();
