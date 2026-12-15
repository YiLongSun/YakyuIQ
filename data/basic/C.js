/* 基礎題: 捕手 */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'c-01', level: 'basic', stars: 1, positions: ['C'], play: 'gb-ss-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 1, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('沿一壘線跑到一壘後方補位', '壘上無人, 本壘不會有人跑回來. 游擊手傳一壘時, 你在一壘後方擋暴傳, 打者就上不了二壘.', true),
        O('留在本壘', '壘上無人時沒有跑者會回本壘, 站著不動浪費一個人.'),
        O('跑去幫忙接球', '球是游擊手的, 你距離太遠.'),
        O('跑去補三壘', '三壘手自己會回三壘, 而且你跑不到.'),
      ],
    },
    {
      id: 'c-02', level: 'basic', stars: 1, positions: ['C'], play: 'single-rf-0',
      situation: { score: [1, 2], inning: 3, half: 'top', outs: 1, batter: 4, bats: 'L', count: [0, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('沿一壘線跑到一壘後方補位', '右外野手可能回傳一壘抓繞壘太大的打者. 這球如果暴傳, 你就是最後一道防線.', true),
        O('留在本壘', '壘上無人, 本壘不需要人.'),
        O('跑去二壘', '二壘由游擊手補, 你從本壘跑過去太遠.'),
        O('站到投手丘上', '投手丘附近已經有投手, 一壘後方才需要你.'),
      ],
    },
    {
      id: 'c-03', level: 'basic', stars: 2, positions: ['C'], play: 'single-cf-r2',
      situation: { score: [2, 2], inning: 5, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('守本壘, 大聲喊 "截" 或 "讓過" 指揮中繼', '你是全場唯一面向整個球場的人. 來得及抓跑者就喊讓過, 來不及就喊截並指示傳哪一壘, 抓推進的打者.', true),
        O('跑出去當中繼', '中繼是一壘手. 你出去了, 本壘就沒人接球.'),
        O('安靜等球過來', '中繼背對本壘, 看不到跑者. 你不喊, 他不知道要不要截球.'),
        O('跑到一壘後方補位', '有跑者要回本壘, 你必須守本壘.'),
      ],
    },
    {
      id: 'c-04', level: 'basic', stars: 1, positions: ['C'], play: 'steal-r1-rhb',
      situation: { score: [0, 1], inning: 2, half: 'top', outs: 0, batter: 6, bats: 'R', count: [1, 0] },
      key: ['runners'], question: '你接到球後, 要把球傳到哪裡?',
      options: [
        O('傳到二壘壘包上方, 低而快', '補壘的二壘手在壘包上接球, 球低而且到壘包正上方, 他接到就能直接觸殺, 最快.', true),
        O('傳給投手, 讓投手轉傳', '多一次傳球就多一次時間, 跑者一定安全.'),
        O('高吊傳到二壘, 比較不會暴傳', '高吊球太慢, 跑者早就到了.'),
        O('不傳, 怕暴傳', '不傳就是白送二壘. 有後方補位的人, 不用怕暴傳.'),
      ],
    },
    {
      id: 'c-05', level: 'basic', stars: 2, positions: ['C'], play: 'bunt-r1',
      situation: { score: [1, 1], inning: 6, half: 'top', outs: 0, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners', 'outs'], question: ASK,
      options: [
        O('看跑者的位置, 來不及傳二壘就大喊 "一壘!"', '犧牲觸擊的目的就是送跑者, 打者已經放棄自己. 二壘來不及時, 一定要拿下一壘這個確定的出局數.', true),
        O('不說話, 讓投手自己判斷', '投手衝下來時背對跑者, 看不到跑者位置. 你是唯一看得到全場的人, 一定要喊.'),
        O('衝出去搶著接球', '投手已經在球前面, 你衝出去本壘就空了, 還可能和投手相撞.'),
        O('每次都喊 "二壘!"', '跑者已經起跑, 傳二壘常常來不及, 結果兩邊都沒抓到.'),
      ],
    },
    {
      id: 'c-06', level: 'basic', stars: 2, positions: ['C'], play: 'wild-pitch-r3',
      situation: { score: [3, 2], inning: 5, half: 'top', outs: 1, batter: 7, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('立刻轉身追球, 撿到球傳給補本壘的投手', '你離球最近, 撿到後傳給已經衝到本壘的投手, 比你自己跑回本壘快很多.', true),
        O('撿到球後自己跑回本壘觸殺', '從擋球網跑回本壘太慢, 跑者早就得分了.'),
        O('先喊投手去撿球', '球在你身後, 你最近. 投手的工作是補本壘.'),
        O('放棄, 反正一定會得分', '投手補本壘就有機會觸殺. 放棄就一定失分.'),
      ],
    },
    {
      id: 'c-07', level: 'basic', stars: 2, positions: ['C'], play: 'pop-1b-foul',
      situation: { score: [0, 0], inning: 3, half: 'top', outs: 0, batter: 3, bats: 'L', count: [1, 2] },
      key: [], question: ASK,
      options: [
        O('往球的方向跑, 聽到一壘手喊 "我的" 就讓開', '一壘手面對本壘跑過來, 看得到球和你, 比你好接. 捕手要追, 但一壘手喊了就讓開.', true),
        O('不管怎樣都自己接', '兩個人同時衝向同一顆球很容易相撞. 一壘手的角度比較好.'),
        O('留在本壘不動', '在有人喊之前你也要追, 萬一一壘手追不到, 你是第二個機會.'),
        O('跑去補一壘', '一壘由二壘手補. 你要追球.'),
      ],
    },
    {
      id: 'c-08', level: 'basic', stars: 2, positions: ['C'], play: 'fly-cf-r3',
      situation: { score: [2, 3], inning: 6, half: 'top', outs: 1, batter: 4, bats: 'R', count: [0, 0] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('守本壘, 喊 "截" 或 "讓過" 指揮中繼', '中外野接殺後三壘跑者會衝本壘. 你看得到跑者和球, 要指揮一壘手截球或讓過.', true),
        O('跑到三壘看跑者有沒有提早離壘', '那是三壘手的工作. 你離開本壘, 球回來就沒人接.'),
        O('沒拿到球就先站到本壘正前方擋住跑者', '沒有拿球就擋住跑壘道是妨礙跑壘, 而且容易受傷. 接到球再觸殺.'),
        O('跑出去接中繼的傳球', '本壘會沒人, 跑者直接得分.'),
      ],
    },
    {
      id: 'c-09', level: 'basic', stars: 2, positions: ['C'], play: 'double-rf-line-r1',
      situation: { score: [4, 3], inning: 6, half: 'top', outs: 2, batter: 1, bats: 'L', count: [3, 2] },
      key: ['runners', 'outs'], question: ASK,
      options: [
        O('守本壘, 看跑者位置指揮中繼要截還是讓過', '兩出局跑者一開始就跑, 一壘跑者會衝本壘. 你看全場, 指揮球要傳本壘還是截下抓打者.', true),
        O('跑到一壘後方補位', '有跑者要回本壘, 本壘不能沒人.'),
        O('跑去補三壘', '三壘由三壘手自己補.'),
        O('往前跑到投手丘接球', '你離開本壘, 跑者直接得分.'),
      ],
    },
    {
      id: 'c-10', level: 'basic', stars: 2, positions: ['C'], play: 'first-third-2out',
      situation: { score: [2, 2], inning: 4, half: 'top', outs: 2, batter: 8, bats: 'R', count: [1, 1] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('看一眼三壘跑者, 然後直接傳二壘', '兩出局時只要觸殺一壘跑者就三出局, 三壘跑者在第三個出局前沒踩到本壘, 分數不算.', true),
        O('把球拿著不傳', '一壘跑者白白上二壘, 變成二三壘, 一支安打就失兩分.'),
        O('傳三壘牽制', '三壘跑者沒離很遠, 等於白傳一球, 一壘跑者還趁機上二壘.'),
        O('把球傳回給投手', '什麼都沒做, 讓跑者白白推進.'),
      ],
    },
  ]);
})();
