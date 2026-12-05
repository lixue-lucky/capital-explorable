// Pure TypeScript engine strictly faithful to 《你到底有没有资本》 (Zero React/DOM dependencies)

export type CharActorId = 'spark' | 'muscle' | 'fox' | 'turtle';
export type ActorMood = 'idle' | 'happy' | 'sweat' | 'panic' | 'busted' | 'shield';

// ==================== 1. 突破一：盈亏比例与单价错觉 ====================

export interface RatioComparisonResult {
  leftPrincipal: number;
  leftRate: number;
  leftProfit: number;
  rightPrincipal: number;
  rightRate: number;
  rightProfit: number;
  leftMultipleOverRight: number;
}

export function calcRatioComparison(equalizedTo100k: boolean): RatioComparisonResult {
  const leftPrincipal = equalizedTo100k ? 100_000 : 10_000;
  const leftRate = 0.5;
  const leftProfit = Math.round(leftPrincipal * leftRate);

  const rightPrincipal = 100_000;
  const rightRate = 0.15;
  const rightProfit = Math.round(rightPrincipal * rightRate);

  return {
    leftPrincipal,
    leftRate,
    leftProfit,
    rightPrincipal,
    rightRate,
    rightProfit,
    leftMultipleOverRight: Number((leftRate / rightRate).toFixed(2)),
  };
}

export interface UnitPriceSliceResult {
  unitPrice: number;
  shares: number;
  changePercent: number;
  profit: number;
  finalValue: number;
}

export function calcUnitPriceSlice(
  principal: number,
  unitPrice: number,
  changePercent: number
): UnitPriceSliceResult {
  const safePrincipal = Math.max(0, principal);
  const safePrice = unitPrice > 0 ? unitPrice : 1;
  const shares = safePrincipal / safePrice;
  const profit = Math.round((safePrincipal * changePercent) / 100);
  const finalValue = safePrincipal + profit;
  return {
    unitPrice: safePrice,
    shares,
    changePercent,
    profit,
    finalValue,
  };
}

// ==================== 2. 突破二：被迫限期 2 年 vs 判“无期徒刑” ====================

export type MindsetMode = 'forced-2y' | 'life-sentence';

export interface MindsetStep {
  index: 0 | 1 | 2;
  monthLabel: string;
  price: number;
  changeText: string;
  weather: 'sunny' | 'storm' | 'recover';
  marketText: string;
}

export const LIFE_SENTENCE_STEPS: MindsetStep[] = [
  {
    index: 0,
    monthLabel: '第 1 个月 · 刚进场',
    price: 1.0,
    changeText: '0%',
    weather: 'sunny',
    marketText: '你拿出一笔钱放进市场，起初风平浪静。',
  },
  {
    index: 1,
    monthLabel: '第 10 个月 · 突遇大跌',
    price: 0.65,
    changeText: '-35%',
    weather: 'storm',
    marketText: '市场突遇寒冬，账面缩水 35%！到处都在喊“快割肉逃命”！',
  },
  {
    index: 2,
    monthLabel: '第 24 个月 · 走出低谷',
    price: 1.35,
    changeText: '+35%',
    weather: 'recover',
    marketText: '两年过去，优质资产走出低谷，账面比最初涨了 +35%！',
  },
];

// ==================== 3. 突破三：绝不借钱三连死刑 & 10 年同台印证 ====================

export interface DebtStrikeItem {
  id: 'amount' | 'time' | 'wisdom';
  elementName: string;
  verdict: string;
  detail: string;
}

export const DEBT_THREE_STRIKES: DebtStrikeItem[] = [
  {
    id: 'amount',
    elementName: '① 金额大小',
    verdict: '其实是负数！',
    detail: '借来的钱根本不是你的本金，亏掉的每一分都要拿你未来的劳动收入去填。',
  },
  {
    id: 'time',
    elementName: '② 使用时限',
    verdict: '一定不够长！',
    detail: '债主有还款日、利息天天倒计时，你永远不可能给借来的钱判“无期徒刑”。',
  },
  {
    id: 'wisdom',
    elementName: '③ 背后智慧',
    verdict: '尚未就位！',
    detail: '真正看懂前两条常识的人，绝不会去借钱投资——借钱本身就证明思考还没入门。',
  },
];

/** Deterministic 10-year (120m) healthy asset cycle with two realistic ~32% drawdowns */
function buildHealthyTenYearSeries(): number[] {
  const anchors: Array<[number, number]> = [
    [0, 1.0],
    [8, 1.12],
    [14, 0.92],
    [18, 0.68], // Crash #1 (-32%): triggers 18m deadline & debt wipeout
    [22, 0.72],
    [34, 1.24],
    [46, 1.38],
    [56, 0.82], // Crash #2 (-40% from peak): triggers emotional chaser panic
    [64, 0.96],
    [82, 1.56],
    [96, 1.44],
    [110, 1.98],
    [120, 2.22],
  ];

  const result: number[] = new Array(121).fill(1);
  let s = 104729;
  const nextRand = (): number => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296 - 0.5;
  };

  for (let i = 0; i < anchors.length - 1; i++) {
    const [m1, p1] = anchors[i];
    const [m2, p2] = anchors[i + 1];
    const span = m2 - m1;
    for (let m = m1; m <= m2; m++) {
      const t = span === 0 ? 0 : (m - m1) / span;
      const base = p1 + (p2 - p1) * t;
      const isAnchor = m === m1 || m === m2;
      const jitter = isAnchor ? 0 : base * nextRand() * 0.045;
      result[m] = Math.max(0.2, Number((base + jitter).toFixed(3)));
    }
  }
  result[0] = 1.0;
  return result;
}

export const TEN_YEAR_SERIES: number[] = buildHealthyTenYearSeries();

/** Key crisis & finale months for Step-by-Step anatomy button */
export const RACE_KEYFRAMES: number[] = [0, 18, 56, 120];

export interface RacerMonthlySnapshot {
  id: CharActorId;
  equity: number;
  counterfactualEquity: number; // What 100k would be worth if still calmly holding
  missedGain: number; // Positive gap after premature forced exit
  status: string;
  out: boolean;
  exitMonth: number | null;
  mood: ActorMood;
}

export function buildTenYearRace(initial = 100_000): RacerMonthlySnapshot[][] {
  const timeline: RacerMonthlySnapshot[][] = [];

  let sparkOut = false;
  let sparkEq = initial;

  let muscleOut = false;
  let muscleEq = initial;

  let foxIn = true;
  let foxCash = 0;
  let foxShares = initial / TEN_YEAR_SERIES[0];
  let foxPeak = TEN_YEAR_SERIES[0];
  let foxTrough = TEN_YEAR_SERIES[0];
  let foxTag = '📱 进场盯盘';

  let marketPeak = TEN_YEAR_SERIES[0];

  for (let m = 0; m <= 120; m++) {
    const p = TEN_YEAR_SERIES[m];
    if (p > marketPeak) marketPeak = p;
    const isStorm = (p - marketPeak) / marketPeak <= -0.22;
    const referenceHoldEq = Math.round(initial * p);

    // 1. Mr. Countdown (spark): forced out at Month 18 deadline (-32%)
    if (!sparkOut) {
      sparkEq = referenceHoldEq;
      if (m === 18) sparkOut = true;
    }

    // 2. Debt Gambler (muscle): borrowed 1x extra at 7.5% interest, wiped out at Month 18 crash
    if (!muscleOut) {
      const gross = initial * 2 * p;
      const debt = initial * (1 + 0.075 * (m / 12));
      muscleEq = Math.max(0, Math.round(gross - debt));
      if (m > 0 && gross / debt <= 1.3) {
        muscleOut = true;
      }
    }

    // 3. Emotional Chaser (fox): sells near bottom (-33%), chases high (+65%)
    if (foxIn) {
      if (p > foxPeak) foxPeak = p;
      if (m > 0 && (p - foxPeak) / foxPeak <= -0.33) {
        foxCash = foxShares * p * 0.995;
        foxShares = 0;
        foxIn = false;
        foxTrough = p;
        foxTag = '📉 割在谷底';
      } else {
        foxTag = p > 1.2 ? '📱 盯着绝对值激动' : '📱 盯盘焦虑';
      }
    } else {
      if (p < foxTrough) foxTrough = p;
      if ((p - foxTrough) / foxTrough >= 0.65) {
        foxShares = (foxCash * 0.995) / p;
        foxCash = 0;
        foxIn = true;
        foxPeak = p;
        foxTag = '🔥 高位追涨买回';
      } else {
        foxTag = '👀 空仓踏空观望';
      }
    }
    const foxEq = Math.round(foxIn ? foxShares * p : foxCash);

    // 4. Mr. Slow Tea (turtle): idle capital with life sentence + calm wisdom
    const turtleEq = referenceHoldEq;

    timeline.push([
      {
        id: 'spark',
        equity: sparkEq,
        counterfactualEquity: referenceHoldEq,
        missedGain: sparkOut ? Math.max(0, referenceHoldEq - sparkEq) : 0,
        status: sparkOut ? '⏰ 18月到期割肉离场' : m >= 12 ? '⏰ 期限逼近心慌' : '⏰ 倒计时滴答中',
        out: sparkOut,
        exitMonth: sparkOut ? 18 : null,
        mood: sparkOut ? 'busted' : isStorm || m >= 12 ? 'panic' : 'sweat',
      },
      {
        id: 'muscle',
        equity: muscleEq,
        counterfactualEquity: referenceHoldEq,
        missedGain: muscleOut ? Math.max(0, referenceHoldEq - muscleEq) : 0,
        status: muscleOut ? '💥 借钱触线清盘出局' : p >= 1.1 ? '🕶️ 借钱翻倍膨胀' : '😰 利息+暴跌双杀',
        out: muscleOut,
        exitMonth: muscleOut ? 18 : null,
        mood: muscleOut ? 'busted' : isStorm ? 'panic' : p >= 1.1 ? 'happy' : 'idle',
      },
      {
        id: 'fox',
        equity: foxEq,
        counterfactualEquity: referenceHoldEq,
        missedGain: Math.max(0, referenceHoldEq - foxEq),
        status: foxTag,
        out: false,
        exitMonth: null,
        mood: !foxIn ? 'sweat' : isStorm ? 'panic' : foxEq > initial * 1.15 ? 'happy' : 'idle',
      },
      {
        id: 'turtle',
        equity: turtleEq,
        counterfactualEquity: referenceHoldEq,
        missedGain: 0,
        status: isStorm ? '☂️ 无期闲钱撑伞喝茶' : m === 120 ? '🌳 10年复利稳稳翻倍' : '🍵 心平气和持有',
        out: false,
        exitMonth: null,
        mood: isStorm ? 'shield' : m >= 80 ? 'happy' : 'idle',
      },
    ]);
  }

  return timeline;
}

// ==================== 4. 第 5 幕：原著三要素合龙小沙盘 ====================

export type AmountTierId = 'borrowed' | 'tiny-100' | 'starter-5k' | 'huge-1b';
export type TimeTierId = '1m' | '1-2y' | 'life';
export type WisdomTierId = 'blind' | 'wise';

export interface ThreeElementsOption<T extends string> {
  id: T;
  label: string;
  ok: boolean;
  desc: string;
}

export const AMOUNT_OPTIONS: ThreeElementsOption<AmountTierId>[] = [
  {
    id: 'borrowed',
    label: '借来的钱',
    ok: false,
    desc: '借来的钱本金其实是负数，连起跑线都没站上去。',
  },
  {
    id: 'tiny-100',
    label: '¥100',
    ok: false,
    desc: '金额太小，就算翻倍也无法带来真实体感，还算不上资本。',
  },
  {
    id: 'starter-5k',
    label: '¥5,000+ 闲钱',
    ok: true,
    desc: '看懂盈亏比例后，几千块闲钱就足够开启严肃的实战训练！',
  },
  {
    id: 'huge-1b',
    label: '¥10 个亿',
    ok: true,
    desc: '金额哪怕大到十个亿——缺了后面两条，依然只是一堆散砖头！',
  },
];

export const TIME_OPTIONS: ThreeElementsOption<TimeTierId>[] = [
  {
    id: '1m',
    label: '只能用 1 个月',
    ok: false,
    desc: '下个月就要连本带利交出去，一点小波动就会把你吓出心脏病。',
  },
  {
    id: '1-2y',
    label: '能放 1~2 年',
    ok: false,
    desc: '期限还是太短，很容易刚好撞上市场低谷被迫割肉离场。',
  },
  {
    id: 'life',
    label: '判“无期徒刑”',
    ok: true,
    desc: '哪怕长期不动也不影响生活，时间终于站到了你这一边！',
  },
];

export const WISDOM_OPTIONS: ThreeElementsOption<WisdomTierId>[] = [
  {
    id: 'blind',
    label: '凭感觉瞎买',
    ok: false,
    desc: '只盯绝对值、听消息追涨杀跌，再多钱也会慢慢败光。',
  },
  {
    id: 'wise',
    label: '懂规律 + 稳心态',
    ok: true,
    desc: '只看比例、不借钱、选健康好资产——终于配得上站在资本之后！',
  },
];

export interface ThreeElementsVerdict {
  amountOk: boolean;
  timeOk: boolean;
  wisdomOk: boolean;
  litCount: number;
  isEffectiveCapital: boolean;
  headline: string;
  explanation: string;
}

export function evaluateThreeElements(
  amountId: AmountTierId,
  timeId: TimeTierId,
  wisdomId: WisdomTierId
): ThreeElementsVerdict {
  const amountObj = AMOUNT_OPTIONS.find((o) => o.id === amountId) ?? AMOUNT_OPTIONS[0];
  const timeObj = TIME_OPTIONS.find((o) => o.id === timeId) ?? TIME_OPTIONS[0];
  const wisdomObj = WISDOM_OPTIONS.find((o) => o.id === wisdomId) ?? WISDOM_OPTIONS[0];

  // Original book rule: if money is borrowed, time can NEVER truly be open-ended life sentence!
  const effectiveTimeOk = amountId === 'borrowed' ? false : timeObj.ok;
  const effectiveWisdomOk = amountId === 'borrowed' ? false : wisdomObj.ok;

  const flags = [amountObj.ok, effectiveTimeOk, effectiveWisdomOk];
  const litCount = flags.filter(Boolean).length;
  const isEffectiveCapital = litCount === 3;

  if (amountId === 'borrowed') {
    return {
      amountOk: false,
      timeOk: false,
      wisdomOk: false,
      litCount: 0,
      isEffectiveCapital: false,
      headline: '借钱投资 = 三要素全灭（0 / 3）',
      explanation:
        '一旦钱是借来的：本金其实是负数、还款期限必定倒计时、行动本身也违背了投资智慧——三块基石瞬间全塌！',
    };
  }

  if (isEffectiveCapital) {
    return {
      amountOk: true,
      timeOk: true,
      wisdomOk: true,
      litCount: 3,
      isEffectiveCapital: true,
      headline:
        amountId === 'starter-5k'
          ? '三块砖凑齐了！几千块闲钱，也已经是真正的「有效资本」！'
          : '三块砖凑齐了！松散的钱终于搭成了坚固的「资本小屋」！',
      explanation:
        '够用的闲钱 × 无期徒刑的耐心 × 站在钱背后的清醒智慧——从这一刻起，你的钱才真正开始为你工作。',
    };
  }

  if (amountId === 'huge-1b' && !timeObj.ok) {
    return {
      amountOk: true,
      timeOk: false,
      wisdomOk: wisdomObj.ok,
      litCount,
      isEffectiveCapital: false,
      headline: '哪怕现在给你 10 个亿，缺了时限或智慧，它依然只是一堆砖头。',
      explanation: `${timeObj.desc}试试亲手把上面的三个开关全都点亮！`,
    };
  }

  const missing: string[] = [];
  if (!amountObj.ok) missing.push('金额不够起步');
  if (!effectiveTimeOk) missing.push('使用时限太短');
  if (!effectiveWisdomOk) missing.push('背后缺少智慧');

  return {
    amountOk: amountObj.ok,
    timeOk: effectiveTimeOk,
    wisdomOk: effectiveWisdomOk,
    litCount,
    isEffectiveCapital: false,
    headline: `还差 ${3 - litCount} 块砖（已点亮 ${litCount} / 3）：钱还只是一堆散砖头`,
    explanation: `还差：${missing.join('、')}。三个条件缺了任何一个，房子都搭不起来。`,
  };
}
