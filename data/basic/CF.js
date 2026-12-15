/* 基礎題: 中外野手 */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'cf-01', level: 'basic', stars: 1, positions: ['CF'], play: 'single-cf-0',
      situation: { score: [1, 0], inning: 2, half: 'top', outs: 0, batter: 7, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往前衝接球, 馬上傳回二壘', '壘上無人的安打, 外野手要積極往前接球, 立刻把球傳回二壘, 讓打者不敢多跑一個壘.', true),
        O('等球滾過來再接, 慢慢傳回內野', '動作慢, 打者會趁機衝二壘, 一支安打變成二壘安打.'),
        O('直接長傳一壘', '打者已經安全上一壘, 球要傳到他前面的二壘.'),
        O('傳三壘', '打者在一壘, 傳三壘反而讓他輕鬆上二壘.'),
      ],
    },
    {
      id: 'cf-02', level: 'basic', stars: 1, positions: ['CF'], play: 'single-lf-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 1, batter: 2, bats: 'L', count: [0, 0] },
      key: [], question: ASK,
      options: [
        O('往左外野方向補位', '外野手漏接時, 球會一路滾到牆邊. 你在左外野手後方補位, 就能把損失壓到最小.', true),
        O('跑過去和左外野手搶接', '球是左外野手的, 兩人搶接容易相撞, 後面也沒人補位.'),
        O('留在原位', '每一球都要動. 你不補位, 漏接時沒人撿球.'),
        O('往二壘後方移動', '二壘後方是右外野手的工作, 你要去最可能漏球的地方.'),
      ],
    },
    {
      id: 'cf-03', level: 'basic', stars: 1, positions: ['CF'], play: 'single-rf-0',
      situation: { score: [2, 2], inning: 3, half: 'top', outs: 2, batter: 9, bats: 'L', count: [2, 2] },
      key: [], question: ASK,
      options: [
        O('往右外野方向補位', '右外野安打時你要在右外野手的後方補位, 他漏接時馬上撿球.', true),
        O('跑去二壘補壘', '二壘由游擊手補, 你從中外野跑過去也來不及.'),
        O('留在原位', '漏接時沒人撿球, 打者會一路跑到三壘.'),
        O('往左外野方向移動', '球在右邊, 往左邊移動完全幫不上忙.'),
      ],
    },
    {
      id: 'cf-04', level: 'basic', stars: 1, positions: ['CF'], play: 'gb-ss-r1-dp',
      situation: { score: [3, 1], inning: 5, half: 'top', outs: 0, batter: 5, bats: 'R', count: [1, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('往二壘後方補位, 防雙殺傳球的暴傳', '一壘有人的內野滾地球, 二壘會有傳球. 你補在二壘後方, 暴傳時跑者就不能多推進.', true),
        O('往游擊手後方補位', '游擊手後方是左外野手的工作.'),
        O('留在原位', '內野滾地球外野手也要動. 二壘暴傳時沒人擋, 跑者會上三壘.'),
        O('往一壘後方補位', '一壘後方是捕手和右外野手的工作, 你距離太遠.'),
      ],
    },
    {
      id: 'cf-05', level: 'basic', stars: 1, positions: ['CF'], play: 'steal-r1-rhb',
      situation: { score: [1, 1], inning: 4, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('往二壘後方衝, 補位捕手的暴傳', '捕手傳二壘如果漏接, 球會滾向中外野. 你往前補位, 跑者就上不了三壘.', true),
        O('留在原位', '暴傳時球滾到外野沒人撿, 跑者會一路跑到三壘.'),
        O('往右外野方向補位', '球是從本壘傳向二壘, 漏掉會滾向中外野, 不是右外野.'),
        O('跑去三壘後方', '三壘後方離你太遠, 你要補的是二壘後方.'),
      ],
    },
    {
      id: 'cf-06', level: 'basic', stars: 1, positions: ['CF'], play: 'fly-lcgap',
      situation: { score: [0, 1], inning: 2, half: 'top', outs: 1, batter: 4, bats: 'R', count: [0, 1] },
      key: [], question: ASK,
      options: [
        O('能接就大喊 "我的" 接球', '中外野手是外野的指揮, 左右外野之間的飛球由中外野手優先. 大聲喊, 左外野手聽到就讓開.', true),
        O('讓左外野手接, 我在旁邊看', '兩個人都等對方, 球就會掉在中間. 你有優先權, 能接就要接.'),
        O('兩人都不喊, 誰先到誰接', '不喊聲最容易相撞受傷. 接球前一定要喊.'),
        O('停下來, 改去補位二壘', '你是最可能接到這球的人, 這時去補位反而沒人接球.'),
      ],
    },
    {
      id: 'cf-07', level: 'basic', stars: 1, positions: ['CF'], play: 'pop-behind-2b',
      situation: { score: [3, 3], inning: 4, half: 'top', outs: 2, batter: 6, bats: 'L', count: [1, 2] },
      key: [], question: ASK,
      options: [
        O('往前衝, 大喊 "我的" 接球', '往前跑的人看得到球和其他人, 比往後退的二壘手好接, 所以外野手優先.', true),
        O('讓二壘手接', '二壘手是往後退, 接球難度高. 你衝過來接比較安全.'),
        O('跑到一半停下來看', '猶豫最危險, 球很可能掉在兩人中間.'),
        O('往二壘補壘', '二壘由游擊手補. 你是接這球的最佳人選.'),
      ],
    },
    {
      id: 'cf-08', level: 'basic', stars: 2, positions: ['CF'], play: 'single-cf-r1',
      situation: { score: [2, 1], inning: 5, half: 'top', outs: 1, batter: 2, bats: 'L', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('接球後傳向三壘, 球經過游擊手的頭部高度', '一壘跑者想上三壘, 球要傳到領先跑者前方的壘. 球低而直, 中繼可以截下, 打者也不敢上二壘.', true),
        O('傳回二壘', '跑者已經繞過二壘, 傳二壘等於讓他輕鬆上三壘.'),
        O('高吊直接傳到三壘', '高吊球慢, 中繼也截不到, 打者會趁球在空中時跑上二壘.'),
        O('傳一壘', '打者已經安全上壘. 傳一壘讓領先跑者輕鬆上三壘.'),
      ],
    },
    {
      id: 'cf-09', level: 'basic', stars: 2, positions: ['CF'], play: 'single-cf-r2',
      situation: { score: [3, 3], inning: 6, half: 'top', outs: 2, batter: 5, bats: 'R', count: [3, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('接球後傳本壘, 球經過一壘手 (中繼) 的頭部高度', '二壘跑者要回本壘得分, 球要往本壘傳. 經過中繼的高度, 來不及時中繼可以截下, 抓推進的打者.', true),
        O('傳三壘', '跑者已經繞過三壘要回本壘, 傳三壘等於放掉這一分.'),
        O('高吊直接傳給捕手', '高吊球慢, 中繼不能截, 打者會趁機上二壘.'),
        O('傳回二壘', '二壘跑者要得分了, 傳二壘放掉本壘.'),
      ],
    },
    {
      id: 'cf-10', level: 'basic', stars: 2, positions: ['CF'], play: 'fly-cf-r3',
      situation: { score: [1, 1], inning: 5, half: 'top', outs: 1, batter: 8, bats: 'L', count: [0, 1] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('先退到落點後方一步, 往前移動接球, 順勢傳本壘', '1 出局三壘有人, 接殺後三壘跑者會觸壘起跑. 往前移動接球, 身體的力量可以直接帶到傳球上, 球更快到本壘.', true),
        O('站在落點等球掉下來再傳', '原地接球後才開始發力, 傳球沒力又慢.'),
        O('接球後先傳二壘', '三壘跑者會輕鬆回本壘得分.'),
        O('讓球落地彈一下再接, 比較好傳', '1 出局時接殺就是出局數. 讓球落地變安打, 跑者照樣得分.'),
      ],
    },
  ]);
})();
