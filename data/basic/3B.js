/* 基礎題: 三壘手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: '3b-01', level: 'basic', stars: 1, positions: ['3B'], play: 'single-lf-0',
      situation: { score: [2, 1], inning: 3, half: 'top', outs: 1, batter: 5, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('回到三壘壘包', '打者可能趁傳球失誤一路跑, 三壘要有人. 中繼是游擊手, 二壘由二壘手補, 你守好自己的壘.', true),
        O('跑出去當中繼', '左外野的中繼是游擊手. 兩個人都出去, 三壘就空了.'),
        O('跑去補二壘', '二壘由二壘手補.'),
        O('留在原地看球', '每一球 9 個人都要動. 三壘空著, 打者趁失誤就能一路跑上三壘.'),
      ],
    },
    {
      id: '3b-02', level: 'basic', stars: 1, positions: ['3B'], play: 'single-lf-r1',
      situation: { score: [2, 2], inning: 4, half: 'top', outs: 1, batter: 6, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('回三壘接球準備觸殺, 大喊 "截" 或 "讓過" 指揮中繼', '中繼 (游擊手) 背對內野看不到跑者. 你看得到, 來得及觸殺就喊 "讓過", 來不及就喊 "截".', true),
        O('回三壘, 安靜等球過來', '中繼看不到跑者, 你不喊, 他不知道該截還是讓過.'),
        O('跑出去當中繼', '往三壘的中繼是游擊手. 你出去, 三壘就沒人接球.'),
        O('跑到三壘後方補位', '三壘後方是投手的工作. 你要在壘包上接球.'),
      ],
    },
    {
      id: '3b-03', level: 'basic', stars: 2, positions: ['3B'], play: 'single-lf-r2',
      situation: { score: [3, 3], inning: 6, half: 'top', outs: 1, batter: 2, bats: 'L', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到投手丘左前方, 左外野與本壘的連線上當中繼', '左外野傳本壘的連線經過你的位置, 由你當中繼, 游擊手補三壘.', true),
        O('回三壘守壘包', '游擊手會補三壘. 你不出去, 往本壘的中繼就沒人.'),
        O('跑到本壘後方補位', '本壘後方是投手的工作.'),
        O('跑到左外野與三壘的連線上', '跑者衝的是本壘, 中繼要站在通往本壘的線上.'),
      ],
      note: '有些球隊的做法是一壘手當所有傳本壘的中繼, 這時三壘手留在三壘.',
    },
    {
      id: '3b-04', level: 'basic', stars: 1, positions: ['3B'], play: 'bunt-r1',
      situation: { score: [0, 1], inning: 5, half: 'top', outs: 0, batter: 8, bats: 'R', count: [0, 0] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('往前衝防觸擊, 投手接到球後馬上回三壘', '0 出局一壘有人, 對手常會觸擊. 你往前衝, 球不是你的就馬上回三壘, 防跑者趁機推進.', true),
        O('留在三壘壘包', '觸擊球滾到三壘線時沒人處理.'),
        O('往前衝, 球被接走後留在原地看', '三壘會空著, 跑上二壘的跑者可以趁機再衝三壘.'),
        O('補二壘', '二壘由游擊手補.'),
      ],
    },
    {
      id: '3b-05', level: 'basic', stars: 1, positions: ['3B'], play: 'gb-ss-0',
      situation: { score: [1, 1], inning: 2, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 1] },
      key: [], question: ASK,
      options: [
        O('往游擊方向移動支援, 再回三壘', '球在你左邊, 先往球移動, 游擊手漏接時你能補. 球處理完再回三壘.', true),
        O('衝過去搶游擊手的球', '球是游擊手正面的, 你去搶會撞在一起.'),
        O('站在原地不動', '每一球都要動. 游擊手漏接時沒人補.'),
        O('跑到一壘後方補位', '太遠了, 一壘後方是捕手和右外野手的工作.'),
      ],
    },
    {
      id: '3b-06', level: 'basic', stars: 1, positions: ['3B'], play: 'pop-shallow-lf',
      situation: { score: [4, 0], inning: 2, half: 'top', outs: 0, batter: 6, bats: 'R', count: [0, 2] },
      key: [], question: ASK,
      options: [
        O('往球的方向跑, 聽到喊聲後讓開, 回三壘', '有人喊 "我的" 之前每個人都要追. 左外野手往前跑、面對來球, 優先權比你高.', true),
        O('自己追到底接球', '左外野手面對來球比較好接, 你往後退容易和他相撞.'),
        O('站著不動, 等別人接', '沒人追球就會掉.'),
        O('補二壘', '二壘由二壘手補.'),
      ],
    },
    {
      id: '3b-07', level: 'basic', stars: 2, positions: ['3B'], play: 'first-third-cut',
      situation: { score: [2, 1], inning: 6, half: 'top', outs: 1, batter: 6, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('守三壘, 看三壘跑者起跑就大喊 "跑了!"', '截球的二壘手背對你, 看不到三壘跑者. 你一喊, 他就知道要截下傳本壘.', true),
        O('離開三壘往本壘方向移動', '三壘跑者回壘時就沒人可以觸殺他.'),
        O('跑去二壘補位', '二壘由游擊手補.'),
        O('守三壘, 不用出聲', '截球手看不到三壘跑者, 要靠你喊.'),
      ],
    },
    {
      id: '3b-08', level: 'basic', stars: 2, positions: ['3B'], play: 'rundown-3b',
      situation: { score: [2, 2], inning: 5, half: 'top', outs: 1, batter: 7, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('守三壘, 等跑者被趕回來, 接球觸殺', '投手會把跑者往三壘趕. 你守住壘包, 夾殺失敗時他也只能回三壘, 不會得分.', true),
        O('衝出去追跑者', '你離開三壘, 跑者就可以退回三壘, 夾殺也少了一端.'),
        O('跑去補本壘', '本壘由捕手守.'),
        O('跑去一壘盯打者', '一壘由一壘手守. 夾殺需要你.'),
      ],
    },
    {
      id: '3b-09', level: 'basic', stars: 1, positions: ['3B'], play: 'wild-pitch-r3',
      situation: { score: [3, 2], inning: 5, half: 'top', outs: 1, batter: 7, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往本壘方向移動支援, 再回三壘', '跑者衝本壘時跟著往本壘移動, 夾殺或漏球時可以支援. 狀況結束再回三壘.', true),
        O('衝去補本壘', '本壘由投手補, 他比你近.'),
        O('跑去幫捕手撿球', '捕手會去撿球, 你太遠.'),
        O('站在三壘不動', '每一球都要動. 跑者被夾在中間時需要你支援.'),
      ],
    },
    {
      id: '3b-10', level: 'basic', stars: 1, positions: ['3B'], play: 'steal-r1-rhb',
      situation: { score: [1, 1], inning: 4, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('守三壘, 防暴傳後跑者推進', '捕手傳二壘暴傳時, 跑者會想繼續衝三壘. 你守住三壘才能觸殺他.', true),
        O('補二壘', '二壘由二壘手補.'),
        O('往本壘方向移動', '跑者是從一壘往二壘跑, 本壘沒人要跑.'),
        O('往二壘後方補位', '二壘後方是游擊手和中外野手的工作.'),
      ],
    },
  ]);
})();
