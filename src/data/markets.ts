// Deterministic 10-year (120 months) market scenarios anchored to realistic historical return ranges

export type UniverseId = 'classic' | 'rollercoaster' | 'lost-decade';

export interface MarketScenario {
  id: UniverseId;
  name: string;
  subtitle: string;
  goodSeries: number[]; // length 121 (month 0 .. 120), starts at 1.0
}

/** Smoothly interpolate anchor points (month -> price) with mild realistic monthly jitter */
function buildSeries(anchors: Array<[number, number]>, seed: number): number[] {
  const result: number[] = new Array(121).fill(1);
  let s = seed;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296 - 0.5;
  };

  for (let i = 0; i < anchors.length - 1; i++) {
    const [m1, p1] = anchors[i];
    const [m2, p2] = anchors[i + 1];
    const span = m2 - m1;
    for (let m = m1; m <= m2; m++) {
      const t = span === 0 ? 0 : (m - m1) / span;
      // Ease curve slightly for natural transitions
      const base = p1 + (p2 - p1) * t;
      const isAnchor = m === m1 || m === m2;
      const jitter = isAnchor ? 0 : base * nextRand() * 0.045;
      result[m] = Math.max(0.12, Number((base + jitter).toFixed(3)));
    }
  }
  result[0] = 1.0;
  return result;
}

export const MARKET_SCENARIOS: MarketScenario[] = [
  {
    id: 'classic',
    name: '经典波折长牛',
    subtitle: '10 年名义约 2.2x（年化 ~8.2%），中途历经 2 次 30%~40% 熊市回撤',
    goodSeries: buildSeries(
      [
        [0, 1.0],
        [8, 1.12],
        [14, 0.92],
        [18, 0.68], // Hits urgent deadline & 130% margin call!
        [22, 0.72],
        [34, 1.24],
        [46, 1.38],
        [56, 0.82], // Deep second drawdown -> triggers panic sell temptation
        [64, 0.96],
        [82, 1.56],
        [96, 1.44],
        [110, 1.98],
        [120, 2.22],
      ],
      104729
    ),
  },
  {
    id: 'rollercoaster',
    name: '先甜后苦震荡市',
    subtitle: '前 2 年大涨诱多，中期腰斩盘整，第 10 年温和回升至 1.75x',
    goodSeries: buildSeries(
      [
        [0, 1.0],
        [12, 1.36],
        [18, 0.88],
        [24, 1.46],
        [38, 1.02],
        [48, 0.72], // Deep drawdown & leverage wipeout
        [62, 0.78],
        [80, 1.18],
        [98, 1.52],
        [120, 1.75],
      ],
      224737
    ),
  },
  {
    id: 'lost-decade',
    name: '漫长失落十年',
    subtitle: '参照历史盘整十年：反复水下煎熬，第 10 年仅 1.18x（考验真实耐心）',
    goodSeries: buildSeries(
      [
        [0, 1.0],
        [10, 1.08],
        [18, 0.72],
        [32, 0.98],
        [48, 0.64],
        [68, 0.94],
        [88, 0.79],
        [106, 1.05],
        [120, 1.18],
      ],
      350377
    ),
  },
];

// Declining single stock ("bad soil"): early lure rally, then long secular decline
export const BAD_ASSET_SERIES: number[] = buildSeries(
  [
    [0, 1.0],
    [10, 1.28],
    [18, 0.85],
    [32, 0.94],
    [48, 0.62],
    [66, 0.54],
    [84, 0.38],
    [102, 0.29],
    [120, 0.22],
  ],
  99991
);
