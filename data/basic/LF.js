/* 基礎題: 左外野手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'lf-01', level: 'basic', stars: 1, positions: ['LF'], play: 'single-lf-0',
      situation: { score: [2, 1], inning: 3, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往前衝接球, 用最快速度傳回二壘', '壘上無人, 要防的是打者衝二壘. 往前衝縮短距離, 傳二壘 (或傳給游擊手中繼) 最快.', true),
        O('接球後傳三壘', '打者只在一壘, 傳三壘沒有意義, 還讓他趁機上二壘.'),
        O('接球後高吊傳回本壘', '沒有跑者要回本壘, 高吊球讓打者輕鬆上二壘.'),
        O('等球停下來再慢慢撿', '你慢一步, 打者就會挑戰二壘.'),
      ],
    },
    {
      id: 'lf-02', level: 'basic', stars: 2, positions: ['LF'], play: 'single-lf-r2',
      situation: { score: [3, 3], inning: 6, half: 'top', outs: 1, batter: 2, bats: 'L', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('接球傳本壘, 球經過三壘手 (中繼) 的頭部高度', '二壘跑者衝本壘, 要阻止的是得分. 球低平經過中繼, 來不及時中繼可以截下抓打者.', true),
        O('高吊直接傳本壘', '高吊球慢又不準, 中繼也截不到, 打者會趁機上二壘.'),
        O('傳給游擊手', '游擊手在補三壘. 往本壘的中繼是三壘手.'),
        O('傳回二壘', '二壘跑者已經繞過三壘, 傳二壘等於直接送他一分.'),
      ],
    },
    {
      id: 'lf-03', level: 'basic', stars: 1, positions: ['LF'], play: 'single-rf-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 2, bats: 'L', count: [2, 1] },
      key: [], question: ASK,
      options: [
        O('往二壘後方 (左中外野) 移動, 補位傳往二壘的暴傳', '右外野的球會傳回二壘, 暴傳時球會往左中外野滾. 你補在後面, 打者就不能多推進.', true),
        O('留在原位', '每一球 9 個人都要動. 暴傳時沒人補, 打者會直接上三壘.'),
        O('跑去右外野補位', '右外野的補位是中外野手的工作, 你太遠.'),
        O('跑到三壘後方', '壘上無人, 這球的傳球是往二壘.'),
      ],
    },
    {
      id: 'lf-04', level: 'basic', stars: 1, positions: ['LF'], play: 'single-cf-0',
      situation: { score: [1, 0], inning: 2, half: 'top', outs: 0, batter: 7, bats: 'R', count: [1, 1] },
      key: [], question: ASK,
      options: [
        O('往中外野方向補位, 防中外野手漏接', '球在中外野偏左, 你離球很近. 中外野手漏接時, 你在後面馬上撿球.', true),
        O('留在原位', '中外野手漏接時球會一路滾到牆邊, 變成長打.'),
        O('跑到三壘後方補位', '這球是傳二壘, 三壘後方不需要人.'),
        O('跑進內野當中繼', '中繼是游擊手的工作.'),
      ],
    },
    {
      id: 'lf-05', level: 'basic', stars: 1, positions: ['LF'], play: 'gb-ss-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 1, bats: 'R', count: [1, 1] },
      key: [], question: ASK,
      options: [
        O('往游擊手後方補位, 防漏接', '內野滾地球外野手也要動. 游擊手漏接時, 你在後面撿球, 打者只能停在一壘.', true),
        O('留在原位', '游擊手漏接時球會滾到外野深處, 打者能上二壘.'),
        O('往一壘後方補位', '一壘後方是捕手和右外野手的工作, 你太遠.'),
        O('往三壘壘包跑', '三壘由三壘手守. 外野手不進內野補壘.'),
      ],
    },
    {
      id: 'lf-06', level: 'basic', stars: 1, positions: ['LF'], play: 'bunt-r1',
      situation: { score: [1, 2], inning: 4, half: 'top', outs: 0, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('往三壘方向移動補位', '三壘手往前衝防觸擊, 三壘一時沒人. 傳三壘或往三壘的暴傳, 都需要你在後面補.', true),
        O('留在原位', '觸擊時外野手也要動. 球漏到三壘線外時沒人撿.'),
        O('往二壘後方補位', '二壘後方是中外野手的工作.'),
        O('衝進內野防觸擊', '你太遠了, 觸擊由投手, 一壘手和三壘手處理.'),
      ],
    },
    {
      id: 'lf-07', level: 'basic', stars: 2, positions: ['LF'], play: 'double-lf-gap-0',
      situation: { score: [0, 2], inning: 3, half: 'top', outs: 1, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('追到牆邊撿球, 轉身傳給游擊手 (第一中繼)', '從牆邊直接傳三壘太遠. 游擊手站在你和三壘的連線上, 傳給他最快最準.', true),
        O('撿到球後直接長傳三壘', '從牆邊傳三壘太遠, 一定慢又偏.'),
        O('傳給二壘手', '左半邊的長打, 第一中繼是游擊手, 二壘手在他後方.'),
        O('撿到球後先轉頭看跑者, 再決定傳哪', '你背對內野, 轉頭找跑者浪費時間. 中外野手會喊傳哪, 你聽他的.'),
      ],
    },
    {
      id: 'lf-08', level: 'basic', stars: 2, positions: ['LF'], play: 'double-rf-gap-0',
      situation: { score: [2, 0], inning: 4, half: 'top', outs: 0, batter: 4, bats: 'L', count: [1, 0] },
      key: [], question: ASK,
      options: [
        O('往內野左後方移動, 補位中繼的暴傳', '球從右中外野經過中繼傳三壘, 暴傳時會往三壘和游擊之間滾. 你在後面補, 打者就不能回本壘.', true),
        O('跑去右中外野幫忙撿球', '右外野手和中外野手已經在追球, 你太遠.'),
        O('留在原位', '每一球都要動. 傳三壘暴傳時沒人補.'),
        O('跑進三壘補壘', '三壘由三壘手補.'),
      ],
    },
    {
      id: 'lf-09', level: 'basic', stars: 2, positions: ['LF'], play: 'steal-r1-rhb',
      situation: { score: [1, 1], inning: 4, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('往前移動, 準備支援三壘', '捕手暴傳時, 跑者可能一路衝三壘. 你往前, 三壘的傳球漏掉時就能補位.', true),
        O('留在原位', '盜壘時外野手也要動.'),
        O('往二壘後方衝', '二壘後方是中外野手的工作.'),
        O('跑進三壘', '三壘由三壘手守.'),
      ],
    },
    {
      id: 'lf-10', level: 'basic', stars: 1, positions: ['LF'], play: 'bases-loaded-gb-3b',
      situation: { score: [2, 2], inning: 6, half: 'top', outs: 0, batter: 3, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往三壘後方補位', '球在三壘手面前, 三壘手漏接或後續的傳球漏掉時, 球會往三壘後方滾. 滿壘時多一個壘就是多一分.', true),
        O('留在原位', '滿壘時任何漏球都會失分, 外野手一定要動.'),
        O('往一壘後方補位', '太遠了, 一壘後方是右外野手的工作.'),
        O('跑進內野幫忙', '內野已經有人, 你要在後方補位.'),
      ],
    },
  ]);
})();
