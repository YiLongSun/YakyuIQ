/* 基礎題: 右外野手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'rf-01', level: 'basic', stars: 1, positions: ['RF'], play: 'single-rf-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 2, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往前衝接球, 傳回二壘. 打者繞過一壘太遠時直接傳一壘', '壘上無人, 要防打者上二壘. 你離一壘很近, 打者繞壘太大時, 傳一壘就有機會觸殺.', true),
        O('接球後傳三壘', '打者只在一壘, 傳三壘沒有意義.'),
        O('接球後高吊傳回本壘', '沒有跑者要回本壘, 高吊球讓打者輕鬆上二壘.'),
        O('等球停下來再慢慢撿', '你慢一步, 打者就會挑戰二壘.'),
      ],
    },
    {
      id: 'rf-02', level: 'basic', stars: 2, positions: ['RF'], play: 'single-rf-r2',
      situation: { score: [0, 1], inning: 3, half: 'top', outs: 1, batter: 9, bats: 'L', count: [0, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('接球傳本壘, 球經過一壘手 (中繼) 的頭部高度', '二壘跑者衝本壘. 右外野傳本壘時一壘手是中繼, 來不及時他可以截下抓打者.', true),
        O('傳給二壘手當中繼', '二壘手在補一壘. 往本壘的中繼是一壘手.'),
        O('高吊直接傳本壘', '高吊球慢又不準, 中繼也截不到, 打者會趁機上二壘.'),
        O('傳三壘', '二壘跑者已經繞過三壘, 要阻止的是得分.'),
      ],
    },
    {
      id: 'rf-03', level: 'basic', stars: 1, positions: ['RF'], play: 'single-lf-0',
      situation: { score: [2, 1], inning: 3, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 1] },
      key: [], question: ASK,
      options: [
        O('往二壘後方移動, 預防傳往二壘的暴傳', '左外野的球會傳回二壘, 暴傳時球會往右半邊滾. 你補在後面, 打者就不能多推進.', true),
        O('留在原位', '每一球 9 個人都要動. 暴傳時沒人補.'),
        O('跑去左外野補位', '左外野的補位是中外野手的工作, 你太遠.'),
        O('跑到一壘後方補位', '這球是傳二壘, 一壘後方由捕手負責.'),
      ],
    },
    {
      id: 'rf-04', level: 'basic', stars: 1, positions: ['RF'], play: 'gb-ss-r1-dp',
      situation: { score: [1, 0], inning: 3, half: 'top', outs: 0, batter: 2, bats: 'R', count: [0, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往二壘右後方補位, 防游擊手傳二壘的暴傳', '游擊手傳二壘的球是往你的方向飛, 漏掉時會滾向右外野. 你補在後面, 跑者就上不了三壘.', true),
        O('留在原位', '內野滾地球外野手也要動.'),
        O('往游擊手後方補位', '游擊手後方是左外野手的工作.'),
        O('跑進一壘補壘', '一壘由一壘手守.'),
      ],
    },
    {
      id: 'rf-05', level: 'basic', stars: 1, positions: ['RF'], play: 'bunt-r1',
      situation: { score: [1, 2], inning: 4, half: 'top', outs: 0, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('往一壘後方補位', '觸擊後最常見的傳球是傳一壘, 暴傳時球會滾到一壘後方. 你補在後面, 跑者不能多推進.', true),
        O('留在原位', '觸擊時外野手也要動.'),
        O('衝進內野防觸擊', '你太遠了, 觸擊由投手, 一壘手和三壘手處理.'),
        O('往三壘方向補位', '三壘方向是左外野手的工作.'),
      ],
    },
    {
      id: 'rf-06', level: 'basic', stars: 1, positions: ['RF'], play: 'gb-1b-0',
      situation: { score: [2, 1], inning: 4, half: 'top', outs: 1, batter: 8, bats: 'R', count: [0, 2] },
      key: [], question: ASK,
      options: [
        O('往一壘手後方補位', '一壘手往右移動接球, 漏接時球會滾到右外野. 一壘手拋給投手的球漏掉時, 你也要補.', true),
        O('留在原位', '內野滾地球外野手也要動.'),
        O('往二壘後方移動', '二壘後方是中外野手的工作.'),
        O('跑進一壘補壘', '一壘由投手補.'),
      ],
    },
    {
      id: 'rf-07', level: 'basic', stars: 2, positions: ['RF'], play: 'double-rf-gap-0',
      situation: { score: [2, 0], inning: 4, half: 'top', outs: 0, batter: 4, bats: 'L', count: [1, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('追到牆邊撿球, 轉身傳給二壘手 (第一中繼)', '右半邊的長打由二壘手當第一中繼, 游擊手在他後方. 從牆邊直接傳三壘太遠.', true),
        O('撿到球後直接長傳三壘', '從牆邊傳三壘太遠, 一定慢又偏.'),
        O('傳給游擊手', '游擊手是第二中繼, 站在二壘手後方. 你要傳給最前面的第一中繼.'),
        O('撿到球後先轉頭看跑者, 再決定傳哪', '你背對內野, 轉頭找跑者浪費時間. 中外野手會喊傳哪, 你聽他的.'),
      ],
    },
    {
      id: 'rf-08', level: 'basic', stars: 1, positions: ['RF'], play: 'single-cf-r1',
      situation: { score: [1, 1], inning: 5, half: 'top', outs: 0, batter: 5, bats: 'L', count: [2, 1] },
      key: [], question: ASK,
      options: [
        O('往中外野方向補位, 防漏接', '球在中外野正前方, 中外野手漏接時球會一路滾到牆邊. 你和左外野手要往他後方補.', true),
        O('留在原位', '每一球都要動. 漏接時沒人補, 跑者都能多推進.'),
        O('跑到一壘後方補位', '這球是傳三壘, 不是一壘.'),
        O('跑到三壘後方補位', '你太遠了, 三壘後方是投手的工作.'),
      ],
    },
    {
      id: 'rf-09', level: 'basic', stars: 2, positions: ['RF'], play: 'steal-r1-lhb',
      situation: { score: [0, 2], inning: 2, half: 'top', outs: 0, batter: 1, bats: 'L', count: [0, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往二壘右後方移動補位', '捕手傳二壘暴傳時, 球可能往右半邊滾. 你和中外野手一起補位, 跑者就上不了三壘.', true),
        O('留在原位', '盜壘時外野手也要動.'),
        O('往一壘後方補位', '球是從本壘傳二壘, 不會往一壘去.'),
        O('跑進二壘接球', '二壘由游擊手補 (左打者). 外野手跑不到.'),
      ],
    },
    {
      id: 'rf-10', level: 'basic', stars: 1, positions: ['RF'], play: 'pop-1b-foul',
      situation: { score: [0, 1], inning: 3, half: 'top', outs: 0, batter: 3, bats: 'L', count: [1, 2] },
      key: [], question: ASK,
      options: [
        O('往一壘後方補位', '一壘手去接球了, 漏接或之後的傳球漏掉時, 球會往一壘後方滾.', true),
        O('留在原位', '每一球都要動.'),
        O('衝過去接球', '你太遠了, 球是一壘手的.'),
        O('跑進一壘補壘', '一壘由二壘手補.'),
      ],
    },
  ]);
})();
