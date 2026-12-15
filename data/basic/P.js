/* 基礎題: 投手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: 'p-01', level: 'basic', stars: 1, positions: ['P'], play: 'gb-1b-0',
      situation: { score: [2, 1], inning: 4, half: 'top', outs: 1, batter: 8, bats: 'R', count: [0, 2] },
      key: [], question: ASK,
      options: [
        O('立刻衝向一壘, 沿一壘線內側跑, 接一壘手的低手拋踩壘', '一壘手往右移動接球後離壘太遠, 一壘方向的滾地球, 投手都要先往一壘衝. 沿內側跑才不會和打者相撞.', true),
        O('留在投手丘, 看一壘手自己處理', '一壘手離壘太遠, 跑回去會輸給打者. 你不補, 一壘就沒人.'),
        O('跑到一壘後方補位', '一壘後方是捕手的工作. 你要進壘包接球.'),
        O('補二壘', '二壘由游擊手補. 這球要搶的是一壘.'),
      ],
      note: '投手守備練習的第一課: 球往一壘方向滾, 不用想, 先衝一壘.',
    },
    {
      id: 'p-02', level: 'basic', stars: 1, positions: ['P'], play: 'bunt-r1',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 2, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('衝下投手丘接球, 聽捕手喊傳哪一壘', '球點在你正前方, 由你處理. 你接球時背對跑者, 捕手面對整個球場, 由他喊傳哪一壘最準.', true),
        O('接球後自己轉頭看跑者, 再決定傳哪', '轉頭看會浪費時間. 捕手看得到全場, 聽他喊就好.'),
        O('留在投手丘, 讓一壘手和三壘手處理', '球點在投手丘正前方, 你最近. 一三壘手衝過來太慢.'),
        O('補一壘', '一壘由二壘手補. 你要去接球.'),
      ],
    },
    {
      id: 'p-03', level: 'basic', stars: 1, positions: ['P'], play: 'single-cf-r1',
      situation: { score: [1, 1], inning: 5, half: 'top', outs: 0, batter: 5, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到三壘後方的界外區補位', '一壘跑者衝三壘, 球要傳三壘. 你在三壘後方補位, 暴傳時跑者不能回本壘.', true),
        O('跑到本壘後方補位', '跑者衝的是三壘, 不是本壘. 二壘有人衝本壘時才去本壘後方.'),
        O('補二壘', '二壘由二壘手補.'),
        O('留在投手丘', '每一球 9 個人都要動. 三壘暴傳時沒人擋, 跑者會直接回本壘.'),
      ],
    },
    {
      id: 'p-04', level: 'basic', stars: 1, positions: ['P'], play: 'single-lf-r2',
      situation: { score: [3, 2], inning: 4, half: 'top', outs: 1, batter: 6, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到本壘後方補位', '二壘跑者衝本壘, 球要傳本壘. 你在本壘後方補位, 暴傳時打者和跑者都不能再推進.', true),
        O('跑到三壘後方補位', '這球是傳本壘. 三壘由游擊手補, 你要去本壘後方.'),
        O('出去當中繼', '左外野傳本壘的中繼是三壘手.'),
        O('留在投手丘', '站在投手丘會擋住傳本壘的路線, 暴傳時也沒人補.'),
      ],
    },
    {
      id: 'p-05', level: 'basic', stars: 1, positions: ['P'], play: 'wild-pitch-r3',
      situation: { score: [2, 2], inning: 3, half: 'top', outs: 1, batter: 4, bats: 'R', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('立刻衝到本壘補位, 接捕手的傳球觸殺', '暴投或捕逸時, 捕手要去追球, 本壘空了. 投手離本壘最近, 要馬上補位.', true),
        O('跑去幫捕手撿球', '捕手會去撿球. 你也過去, 本壘就沒人接球.'),
        O('留在投手丘看', '三壘跑者會輕鬆得分.'),
        O('補三壘', '三壘跑者已經衝向本壘, 要守的是本壘.'),
      ],
    },
    {
      id: 'p-06', level: 'basic', stars: 1, positions: ['P'], play: 'steal-r1-rhb',
      situation: { score: [1, 0], inning: 2, half: 'top', outs: 1, batter: 3, bats: 'R', count: [1, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('投完球蹲低或閃開, 讓出傳球路線', '捕手傳二壘的球會經過投手丘上方, 你站直就會擋到, 捕手也看不清楚二壘.', true),
        O('投完球轉身站著看跑者', '你站直會擋住捕手的傳球路線.'),
        O('往二壘跑去接球', '二壘由二壘手補. 你跑過去會擋到傳球.'),
        O('跑去補一壘', '跑者已經離開一壘, 一壘不需要你.'),
      ],
    },
    {
      id: 'p-07', level: 'basic', stars: 1, positions: ['P'], play: 'pop-1b-foul',
      situation: { score: [0, 1], inning: 3, half: 'top', outs: 0, batter: 3, bats: 'L', count: [1, 2] },
      key: [], question: ASK,
      options: [
        O('指出球的位置, 然後補本壘', '你站在場中間, 最容易看清楚球在哪. 一壘手和捕手追球時, 本壘要有人.', true),
        O('自己衝過去接', '一壘手和捕手都比你近, 三個人擠在一起很容易相撞.'),
        O('補一壘', '一壘由二壘手補.'),
        O('留在投手丘看', '每一球都要動. 捕手離開本壘了, 你要補位.'),
      ],
    },
    {
      id: 'p-08', level: 'basic', stars: 2, positions: ['P'], play: 'double-rf-gap-0',
      situation: { score: [2, 0], inning: 4, half: 'top', outs: 0, batter: 4, bats: 'L', count: [1, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到三壘後方的界外區補位', '打者想跑三壘, 中繼會傳三壘. 你在三壘後方補位, 暴傳時打者不能回本壘.', true),
        O('補二壘', '二壘由一壘手跟著打者補.'),
        O('跑到本壘後方補位', '壘上無人, 這球要擋的是打者上三壘.'),
        O('出去當第二中繼', '第二中繼是游擊手. 投手不當外野長打的中繼.'),
      ],
    },
    {
      id: 'p-09', level: 'basic', stars: 2, positions: ['P'], play: 'gb-ss-r3-in',
      situation: { score: [3, 3], inning: 6, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到本壘後方補位', '游擊手要傳本壘, 你在後方補位. 捕手漏接時跑者和打者都不能再推進.', true),
        O('補三壘', '三壘手會回三壘.'),
        O('往一壘方向補位', '這球是傳本壘, 不是一壘.'),
        O('留在投手丘', '你會擋住游擊手傳本壘的路線.'),
      ],
    },
    {
      id: 'p-10', level: 'basic', stars: 2, positions: ['P'], play: 'pickoff-rundown-1b',
      situation: { score: [1, 1], inning: 3, half: 'top', outs: 0, batter: 2, bats: 'L', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('牽制後跑到一壘線上, 和二壘手一起守一壘這一端', '夾殺時兩端都要有人輪替. 你和二壘手守一壘這一端, 跑者被趕回來時就有人接球觸殺.', true),
        O('留在投手丘看', '夾殺需要人輪替, 你不動, 一壘這一端就只剩一個人.'),
        O('補二壘', '二壘由游擊手補.'),
        O('跑到本壘後方補位', '跑者在一二壘之間, 本壘沒有人要跑.'),
      ],
    },
  ]);
})();
