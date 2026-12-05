// Natural, zero-jargon play memory & action-list helpers (100% pure TS)

export interface PlayMemory {
  picked15kInRatio: boolean | null; // true if first lured by +15,000 over +5,000
  pickedCheap2Stock: boolean | null; // true if lured by ¥2 (2,500 shares)
  panicSoldInStorm: boolean; // true if clicked panic sell during -35% crash
}

export const NEVER_SUGGESTIONS: string[] = [
  '绝不借钱投资，不碰高息杠杆',
  '绝不用生活费假装资本',
  '绝不因单价便宜买垃圾股',
  '绝不听消息追涨杀跌',
];

export const MUST_SUGGESTIONS_FUNDED: string[] = [
  '隔出独立长期闲钱账户，与生活费隔离',
  '盯紧盈亏比例，忘掉短期涨跌',
  '每笔操作写下买入理由并复盘',
  '持续学习，只买看得懂的好资产',
];

export const MUST_SUGGESTIONS_ZERO: string[] = [
  '用模拟盘 + 观察笔记记录买入理由',
  '每月定额存钱，先攒下第一笔应急钱',
  '花 30 天读懂 1 本经典投资书或宽基常识',
  '盯紧盈亏比例，不听消息盲目跟风',
];

export function getMustSuggestions(seedAmount: number): string[] {
  return seedAmount <= 0 ? MUST_SUGGESTIONS_ZERO : MUST_SUGGESTIONS_FUNDED;
}

export function getWarmRecapLine(memory: PlayMemory): {
  note: string;
  priorityNeverItem: string;
} {
  const { picked15kInRatio, pickedCheap2Stock, panicSoldInStorm } = memory;

  if (panicSoldInStorm) {
    return {
      note: '刚才在 -35% 大跌里你也体验到了：带着期限压力进场，一遇风浪就容易割在谷底。先把底线立稳，心才不会乱。',
      priorityNeverItem: '绝不用生活费假装资本',
    };
  }

  if (pickedCheap2Stock === true) {
    return {
      note: '前面拉过滑块就看清了：2 块钱买 2,500 股并不会多赚一分钱。忘掉单价高低，只盯比例和好资产。',
      priorityNeverItem: '绝不因单价便宜买垃圾股',
    };
  }

  if (picked15kInRatio === true) {
    return {
      note: '前面对比过就明白了：只看绝对金额最容易让人嫌本金少而迟迟不动。盯紧盈亏比例，几千块闲钱就能起步。',
      priorityNeverItem: '绝不借钱投资，不碰高息杠杆',
    };
  }

  if (picked15kInRatio === false || pickedCheap2Stock === false) {
    return {
      note: '一路玩下来你的直觉很稳！现在把真正属于你的原则写下来——写下来的，才算数。',
      priorityNeverItem: '绝不借钱投资，不碰高息杠杆',
    };
  }

  return {
    note: '走完了有效资本的三步突破，最后花一分钟，把真正属于你的原则写下来。',
    priorityNeverItem: '绝不借钱投资，不碰高息杠杆',
  };
}
