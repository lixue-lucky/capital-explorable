import { useEffect, useMemo, useRef, useState } from 'react';
import { Character, CHARACTER_META, type CharId, type CharMood } from '../components/Characters';
import { BAD_ASSET_SERIES, MARKET_SCENARIOS } from '../data/markets';
import { sound } from '../utils/sound';

type ArenaRuleId = 'real-bull' | 'calm-bull' | 'bad-soil' | 'lost-decade';

interface ArenaRule {
  id: ArenaRuleId;
  label: string;
  badge: string;
  series: number[];
  takeaway: string;
}

// Smooth calm bull market (no deep drawdown -> lets leverage win to show WHY leverage tempts people!)
const CALM_BULL_SERIES: number[] = Array.from({ length: 121 }, (_, m) => {
  const base = Math.pow(1.08, m / 12);
  const gentleWave = Math.sin(m * 0.25) * 0.03 * base;
  return Number((m === 0 ? 1 : base + gentleWave).toFixed(3));
});

const ARENA_RULES: ArenaRule[] = [
  {
    id: 'real-bull',
    label: '⛈️ 真实牛熊（好土）',
    badge: '含两次 35%~40% 真实熊市回撤',
    series: MARKET_SCENARIOS[0].goodSeries,
    takeaway: '真实市场总有暴风雨：倒计时先生撞上死线、钢丝赌神爆仓、追高小韭高买低卖，只有喝茶慢先生笑到最后。',
  },
  {
    id: 'calm-bull',
    label: '☀️ 风和日丽（无暴跌）',
    badge: '几乎没有回撤的理想温室',
    series: CALM_BULL_SERIES,
    takeaway: '看！如果世界永远风平浪静，钢丝赌神会一骑绝尘——这正是牛市里无数人迷恋加杠杆的诱饵。',
  },
  {
    id: 'bad-soil',
    label: '🥀 衰退烂土（垃圾股）',
    badge: '单一衰落公司，10 年跌去 78%',
    series: BAD_ASSET_SERIES,
    takeaway: '致命反转！把所有选手扔进烂土里，连最稳的喝茶慢先生都被拖垮了——长期闲钱必须配上“优质分散好资产”！',
  },
  {
    id: 'lost-decade',
    label: '🌫️ 漫长失落十年',
    badge: '前 8 年反复水下煎熬',
    series: MARKET_SCENARIOS[2].goodSeries,
    takeaway: '市场并不欠任何人短期暴利。即便熬了 10 年也可能只是温和正收益，但杠杆和折腾依然最先出局。',
  },
];

interface RacerState {
  id: Exclude<CharId, 'hero'>;
  equity: number;
  status: string;
  out: boolean;
  mood: CharMood;
}

/** Pre-simulate all 121 months for all 4 racers deterministically so scrubbing/playback is rock-solid */
function simulateTournament(series: number[]): RacerState[][] {
  const initial = 100000;
  const timeline: RacerState[][] = [];

  // Stateful trackers
  let sparkOut = false;
  let sparkEq = initial;

  let muscleOut = false;
  let muscleEq = initial;

  // Fox: sells when drawdown >= 22% from held peak; buys back when market rallies +25% from trough!
  let foxInvested = true;
  let foxCash = 0;
  let foxShares = initial / series[0];
  let foxPeakPrice = series[0];
  let foxTroughSinceSell = series[0];
  let foxStatus = '满仓冲锋';

  let peakMarket = series[0];

  for (let m = 0; m <= 120; m++) {
    const p = series[m];
    if (p > peakMarket) peakMarket = p;
    const marketDD = (p - peakMarket) / peakMarket;
    const isStorm = marketDD <= -0.22;

    // 1. Spark (exits at month 18 deadline)
    if (!sparkOut) {
      sparkEq = Math.round(initial * p);
      if (m === 18) {
        sparkOut = true;
      }
    }
    const sparkMood: CharMood = sparkOut
      ? sparkEq < initial
        ? 'panic'
        : 'idle'
      : isStorm
        ? 'panic'
        : p > 1.15
          ? 'happy'
          : 'idle';

    // 2. Muscle (2x leverage, 7.5% interest, <=130% margin call)
    if (!muscleOut) {
      const gross = 200000 * p;
      const debt = 100000 * (1 + 0.075 * (m / 12));
      const ratio = gross / debt;
      muscleEq = Math.max(0, Math.round(gross - debt));
      if (m > 0 && ratio <= 1.3) {
        muscleOut = true;
      }
    }
    const muscleMood: CharMood = muscleOut
      ? 'busted'
      : isStorm
        ? 'panic'
        : muscleEq > 150000
          ? 'happy'
          : 'idle';

    // 3. Fox (buys high, panic sells low)
    if (foxInvested) {
      if (p > foxPeakPrice) foxPeakPrice = p;
      const heldDD = (p - foxPeakPrice) / foxPeakPrice;
      if (m > 0 && heldDD <= -0.22) {
        foxCash = foxShares * p;
        foxShares = 0;
        foxInvested = false;
        foxTroughSinceSell = p;
        foxStatus = '割肉观望';
      } else {
        foxStatus = p > 1.2 ? '兴奋追高' : '持仓盯盘';
      }
    } else {
      if (p < foxTroughSinceSell) foxTroughSinceSell = p;
      const rebound = (p - foxTroughSinceSell) / foxTroughSinceSell;
      if (rebound >= 0.28) {
        foxShares = foxCash / p;
        foxCash = 0;
        foxInvested = true;
        foxPeakPrice = p;
        foxStatus = '追高杀回';
      }
    }
    const foxEq = Math.round(foxInvested ? foxShares * p : foxCash);
    const foxMood: CharMood = !foxInvested
      ? 'sweat'
      : isStorm
        ? 'panic'
        : foxEq > 125000
          ? 'happy'
          : 'idle';

    // 4. Turtle (stays invested 10 years, ducks in shell during storms)
    const turtleEq = Math.round(initial * p);
    const turtleMood: CharMood =
      m === 120 && turtleEq < 50000
        ? 'sweat'
        : isStorm
          ? 'shield'
          : m === 120 && turtleEq > 140000
            ? 'happy'
            : 'idle';

    timeline.push([
      {
        id: 'spark',
        equity: sparkEq,
        status: sparkOut ? '⏰ 18月到期退出' : '持有倒计时',
        out: sparkOut,
        mood: sparkMood,
      },
      {
        id: 'muscle',
        equity: muscleEq,
        status: muscleOut ? '💥 130%爆仓' : '⚡ 2倍扛钢丝',
        out: muscleOut,
        mood: muscleMood,
      },
      {
        id: 'fox',
        equity: foxEq,
        status: foxStatus,
        out: !foxInvested,
        mood: foxMood,
      },
      {
        id: 'turtle',
        equity: turtleEq,
        status: isStorm ? '☂️ 撑伞喝茶' : m === 120 && turtleEq < 50000 ? '🥀 选错土壤' : '🌱 稳步复利',
        out: false,
        mood: turtleMood,
      },
    ]);
  }
  return timeline;
}

interface Scene4Props {
  onNext: () => void;
}

export function Scene4Tournament({ onNext }: Scene4Props) {
  const [ruleId, setRuleId] = useState<ArenaRuleId>('real-bull');
  const [month, setMonth] = useState(0);
  const [running, setRunning] = useState(false);
  const [hasFinishedOnce, setHasFinishedOnce] = useState(false);
  const [triedRules, setTriedRules] = useState<ArenaRuleId[]>([]);

  const snapPlayedRef = useRef(false);

  const rule = useMemo(() => ARENA_RULES.find((r) => r.id === ruleId) ?? ARENA_RULES[0], [ruleId]);
  const timeline = useMemo(() => simulateTournament(rule.series), [rule.series]);
  const racers = timeline[month];

  // Max scale for horizontal race track
  const maxScale = useMemo(() => {
    let peak = 240000;
    timeline.forEach((frame) => {
      frame.forEach((r) => {
        if (r.equity > peak) peak = r.equity;
      });
    });
    return peak * 1.05;
  }, [timeline]);

  const winnerId = useMemo(() => {
    if (month < 120) return null;
    const sorted = [...racers].sort((a, b) => b.equity - a.equity);
    return sorted[0].id;
  }, [month, racers]);

  // Sound effects on key race moments
  useEffect(() => {
    if (!running || month === 0) return;
    const prevMuscle = timeline[month - 1][1];
    const currMuscle = timeline[month][1];
    if (!prevMuscle.out && currMuscle.out && !snapPlayedRef.current) {
      snapPlayedRef.current = true;
      sound.playSnap();
    }
    if (month === 18) {
      sound.playStamp('warn');
    }
    if (month === 120) {
      setRunning(false);
      setHasFinishedOnce(true);
      setTriedRules((prev) => (prev.includes(ruleId) ? prev : [...prev, ruleId]));
      if (ruleId === 'bad-soil') sound.playStorm();
      else sound.playFanfare();
    }
  }, [month, running, timeline, ruleId]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setMonth((prev) => (prev >= 120 ? 120 : prev + 1));
    }, 55);
    return () => window.clearInterval(timer);
  }, [running]);

  const selectRule = (nextId: ArenaRuleId) => {
    sound.playClick();
    setRuleId(nextId);
    setMonth(0);
    setRunning(false);
    snapPlayedRef.current = false;
  };

  const handleToggleRun = () => {
    sound.playClick();
    if (month >= 120) {
      setMonth(0);
      snapPlayedRef.current = false;
      setTimeout(() => setRunning(true), 20);
    } else {
      setRunning((r) => !r);
    }
  };

  // Mini sparkline of market trajectory
  const sparkW = 540;
  const sparkH = 62;
  const sparkPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= month; i++) {
      const x = 8 + (i / 120) * (sparkW - 16);
      const y = 54 - (Math.min(2.5, rule.series[i]) / 2.5) * 46;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [month, rule.series]);

  return (
    <div>
      {/* Arena Rule Sandbox Switches */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 10 }}>
        {ARENA_RULES.map((r) => (
          <button
            key={r.id}
            type="button"
            className="btn btn-sm"
            style={{
              background: ruleId === r.id ? 'var(--amber-soft)' : undefined,
              borderColor: ruleId === r.id ? 'var(--amber)' : undefined,
            }}
            onClick={() => selectRule(r.id)}
          >
            {r.label} {triedRules.includes(r.id) ? '✓' : ''}
          </button>
        ))}
      </div>

      <div className="stage-canvas">
        {/* Top mini market heart-rate curve + clock */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4,
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <span style={{ color: 'var(--ink-soft)' }}>当前规则：{rule.badge}</span>
          <span style={{ color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
            ⏱ 第 {(month / 12).toFixed(1)} 年 / 10 年（市场 {rule.series[month].toFixed(2)}x）
          </span>
        </div>

        <div
          style={{
            background: 'var(--paper)',
            border: '1.5px solid rgba(43,40,38,0.28)',
            borderRadius: 10,
            marginBottom: 12,
            padding: '2px 4px',
          }}
        >
          <svg viewBox={`0 0 ${sparkW} ${sparkH}`} width="100%" style={{ display: 'block', height: 50 }}>
            <line x1="8" y1={54 - (1 / 2.5) * 46} x2={sparkW - 8} y2={54 - (1 / 2.5) * 46} stroke="rgba(43,40,38,0.22)" strokeDasharray="4 4" />
            {sparkPath && (
              <path
                d={sparkPath}
                fill="none"
                stroke={rule.series[month] >= 1 ? '#2E8B57' : '#D6453A'}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>

        {/* 4 Live Racers Lanes */}
        <div>
          {racers.map((racer) => {
            const meta = CHARACTER_META[racer.id];
            const pctPos = Math.max(7, Math.min(93, (racer.equity / maxScale) * 100));
            const isWinner = winnerId === racer.id;
            return (
              <div className="racer-lane" key={racer.id}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: meta.color }}>
                    {isWinner ? '👑 ' : ''}
                    {meta.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-soft)' }}>{racer.status}</div>
                </div>

                <div className="racer-track">
                  <div
                    className="racer-bar"
                    style={{ width: `${pctPos}%`, backgroundColor: meta.color }}
                  />
                  {/* Initial 100k reference tick */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${(100000 / maxScale) * 100}%`,
                      borderLeft: '1.5px dashed rgba(43,40,38,0.22)',
                    }}
                    title="初始本金 ¥100,000"
                  />
                  <div className="racer-avatar-pos" style={{ left: `${pctPos}%` }}>
                    <Character id={racer.id} mood={racer.mood} size={44} />
                  </div>
                </div>

                <div
                  style={{
                    textAlign: 'right',
                    fontSize: 14,
                    fontWeight: 900,
                    fontVariantNumeric: 'tabular-nums',
                    color: racer.equity >= 100000 ? 'var(--green)' : 'var(--red)',
                  }}
                >
                  ¥{(racer.equity / 10000).toFixed(1)}万
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls & Dynamic Takeaway */}
      <div className="narrative-deck">
        <p className="subtitle-text">
          {month === 0 && (
            <>
              4 位选手各拿 <strong>¥10 万</strong> 站上同一条起跑线。
              <br />
              点击发枪开跑——跑完后别忘了切上面的 <strong>「☀️ 风和日丽」</strong> 和 <strong>「🥀 衰退烂土」</strong> 改写规则！
            </>
          )}
          {month > 0 && month < 120 && (
            <>
              <strong>锦标赛进行中！</strong>盯紧 4 条赛道：看看谁在牛市领跑、谁在暴跌里钢丝绷断？
            </>
          )}
          {month >= 120 && (
            <>
              <strong>本局揭晓：</strong>
              {rule.takeaway}
            </>
          )}
        </p>

        <div className="action-row">
          <button type="button" className="btn btn-primary" onClick={handleToggleRun}>
            {running ? '⏸ 暂停比赛' : month >= 120 ? '🔄 再跑一局' : '🏁 发枪开跑！'}
          </button>

          {month >= 120 && ruleId !== 'bad-soil' && (
            <button type="button" className="btn btn-red" onClick={() => selectRule('bad-soil')}>
              🥀 试试把他们扔进「衰退烂土」！
            </button>
          )}

          {hasFinishedOnce && (
            <button
              type="button"
              className="btn btn-green"
              onClick={() => {
                sound.playPageTurn();
                onNext();
              }}
            >
              下一幕：新手学费摔跤场 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
