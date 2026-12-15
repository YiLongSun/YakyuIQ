/* 基礎題: 一壘手. situation.count = [壞球, 好球]. key = 影響答案的記分板欄位. */
(function () {
  const YQ = (window.YQ = window.YQ || {});
  const O = (text, why, correct) => ({ text, why, correct: !!correct });
  const ASK = '這時你要怎麼做?';
  YQ.QUESTIONS = (YQ.QUESTIONS || []).concat([
    {
      id: '1b-01', level: 'basic', stars: 1, positions: ['1B'], play: 'single-lf-0',
      situation: { score: [1, 0], inning: 2, half: 'top', outs: 0, batter: 6, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('確認打者有踩一壘, 之後回到一壘附近, 防打者繞壘太大', '打者常會繞過一壘試探. 你回到壘包附近, 左外野手或中繼就能傳一壘觸殺他.', true),
        O('跟著打者跑去二壘', '二壘由二壘手補. 你離開, 一壘就沒人.'),
        O('跑出去當中繼', '左外野的中繼是游擊手.'),
        O('跑到一壘後方補位', '一壘後方是捕手的工作, 你要守壘包.'),
      ],
    },
    {
      id: '1b-02', level: 'basic', stars: 1, positions: ['1B'], play: 'single-cf-r2',
      situation: { score: [2, 2], inning: 5, half: 'top', outs: 1, batter: 3, bats: 'R', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑到投手丘前方, 中外野與本壘的連線上當中繼', '中外野和右外野傳本壘時, 由一壘手當中繼. 一壘空了由二壘手補.', true),
        O('守一壘盯打者', '二壘手會補一壘. 你不出去, 中外野手只能長傳本壘, 傳偏時沒人截.'),
        O('跑到本壘後方補位', '本壘後方是投手的工作.'),
        O('跑到中外野補位', '外野補位是左右外野手的工作, 你太遠.'),
      ],
    },
    {
      id: '1b-03', level: 'basic', stars: 1, positions: ['1B'], play: 'gb-ss-0',
      situation: { score: [0, 0], inning: 1, half: 'top', outs: 0, batter: 1, bats: 'R', count: [1, 1] },
      key: [], question: ASK,
      options: [
        O('回一壘壘包, 腳踩壘包面向游擊手接球', '游擊手要傳一壘, 你要先到壘包, 面向來球, 才能伸展接球.', true),
        O('往二壘補壘', '二壘由二壘手補. 這球要傳一壘.'),
        O('往游擊方向衝去支援', '游擊手已經在接球, 你離開一壘就沒人接傳球.'),
        O('跑到一壘後方補位', '一壘後方是捕手和右外野手的工作. 你要踩壘接球.'),
      ],
    },
    {
      id: '1b-04', level: 'basic', stars: 2, positions: ['1B'], play: 'gb-1b-r1-dp',
      situation: { score: [0, 0], inning: 2, half: 'top', outs: 0, batter: 5, bats: 'L', count: [1, 1] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('接球後傳二壘給游擊手, 準備雙殺', '0 出局一壘有人, 先封殺領先跑者, 游擊手再傳一壘給補位的投手, 就有機會雙殺.', true),
        O('直接傳一壘給補位的投手', '只拿一個出局數, 領先跑者還上了二壘. 0 出局應該先抓領先跑者.'),
        O('自己跑回去踩一壘', '你已經離壘往右移動, 跑回去會輸給打者, 也放掉了二壘的封殺.'),
        O('拿球去追一壘跑者', '跑者已經跑向二壘, 你追不到, 打者也安全上壘.'),
      ],
    },
    {
      id: '1b-05', level: 'basic', stars: 1, positions: ['1B'], play: 'bunt-r1',
      situation: { score: [1, 2], inning: 4, half: 'top', outs: 0, batter: 9, bats: 'R', count: [0, 0] },
      key: ['outs', 'runners'], question: ASK,
      options: [
        O('往前衝防觸擊, 球不是你的就停下來讓開', '0 出局一壘有人, 對手常會觸擊. 你往前衝縮短距離, 一壘交給二壘手補.', true),
        O('留在一壘等傳球', '二壘手會補一壘. 你不往前, 觸擊球滾到你這一側時沒人處理.'),
        O('補二壘', '二壘由游擊手補.'),
        O('不管球是誰的都衝過去接', '球在投手正前方, 是投手的. 你搶球會和投手相撞.'),
      ],
    },
    {
      id: '1b-06', level: 'basic', stars: 1, positions: ['1B'], play: 'single-rf-0',
      situation: { score: [0, 1], inning: 3, half: 'top', outs: 1, batter: 2, bats: 'L', count: [2, 2] },
      key: ['runners'], question: ASK,
      options: [
        O('確認打者有踩一壘後回壘包, 打者繞壘太大時接回傳觸殺', '右外野手離一壘近, 常會回傳一壘抓繞壘太大的打者. 你要在壘包上等球.', true),
        O('跑去當中繼', '右外野的中繼是二壘手.'),
        O('跟著打者跑到二壘', '二壘由游擊手補. 你離開一壘, 右外野手就沒辦法傳一壘.'),
        O('跑到一壘後方補位', '一壘後方是捕手的工作. 你要守壘包接球.'),
      ],
    },
    {
      id: '1b-07', level: 'basic', stars: 2, positions: ['1B'], play: 'double-lf-gap-0',
      situation: { score: [0, 2], inning: 3, half: 'top', outs: 1, batter: 9, bats: 'R', count: [0, 0] },
      key: ['runners'], question: ASK,
      options: [
        O('確認打者有踩一壘後, 跟著跑到二壘補壘', '二游都出去當中繼了, 二壘沒人. 打者過了一壘, 一壘不需要人, 由你跟著補二壘.', true),
        O('守一壘', '打者已經跑過一壘, 一壘不需要人, 二壘卻空著.'),
        O('當第二中繼', '第二中繼是二壘手.'),
        O('補三壘', '三壘手自己回三壘接球.'),
      ],
    },
    {
      id: '1b-08', level: 'basic', stars: 2, positions: ['1B'], play: 'wild-pitch-r3',
      situation: { score: [3, 2], inning: 5, half: 'top', outs: 1, batter: 7, bats: 'L', count: [2, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('往本壘方向移動, 在投手後方補位', '投手補本壘接捕手的傳球, 你在後方補位, 漏球時打者和跑者不能再推進.', true),
        O('衝去補本壘', '本壘由投手補, 他比你近.'),
        O('跑去幫捕手撿球', '捕手會去撿球, 你過去只會擋路.'),
        O('守在一壘不動', '每一球都要動. 壘上只有三壘跑者, 一壘不需要人守.'),
      ],
    },
    {
      id: '1b-09', level: 'basic', stars: 1, positions: ['1B'], play: 'steal-r1-rhb',
      situation: { score: [2, 1], inning: 3, half: 'top', outs: 0, batter: 4, bats: 'R', count: [1, 1] },
      key: ['runners'], question: ASK,
      options: [
        O('跑者離壘後, 回到一壘的守備位置', '跑者走了, 一壘不需要守壘包. 回到守備位置, 打者打出來的球你才守得到.', true),
        O('一直站在一壘壘包上', '跑者已經離開, 你留在壘包上, 一二壘之間的守備會出現大洞.'),
        O('追著跑者往二壘跑', '二壘由二壘手補, 你追不到跑者.'),
        O('跑到二壘後方補位', '二壘後方是游擊手和中外野手的工作.'),
      ],
    },
    {
      id: '1b-10', level: 'basic', stars: 1, positions: ['1B'], play: 'gb-3b-r2',
      situation: { score: [4, 2], inning: 5, half: 'top', outs: 0, batter: 1, bats: 'R', count: [2, 0] },
      key: [], question: ASK,
      options: [
        O('回一壘壘包接球', '三壘手看住二壘跑者後會傳一壘, 你要先到壘包準備.', true),
        O('補三壘', '三壘由游擊手補.'),
        O('往前衝支援三壘手', '三壘手已經接到球, 你離開一壘就沒人接傳球.'),
        O('跑到一壘後方補位', '一壘後方是右外野手的工作. 你要踩壘接球.'),
      ],
    },
  ]);
})();
