import { useEffect, useMemo, useRef, useState } from 'react';
import { Character, CHARACTER_META, type CharId, type CharMood } from '../components/Characters';
import { MARKET_SCENARIOS } from '../data/markets';
import { sound } from '../utils/sound';

const SERIES = MARKET_SCENARIOS[0].goodSeries;

interface RacerFrame {
  id: Exclude<CharId, 'hero'>;
  equity: number;
  status: string;
  out: boolean;
  mood: CharMood;
}

function buildSimpleRace(): RacerFrame[][] {
  const initial = 100000;
  const frames: RacerFrame[][] = [];

  let sparkOut = false;
  let sparkEq = initial;
  let muscleOut = false;
  let muscleEq = initial;

  let foxIn = true;
  let foxCash = 0;
  let foxShares = initial / SERIES[0];
  let foxPeak = SERIES[0];
  let foxTrough = SERIES[0];
  let foxTag = '📱 进场盯盘';

  let peakMkt = SERIES[0];

  for (let m = 0; m <= 120; m++) {
    const p = SERIES[m];
    if (p > peakMkt) peakMkt = p;
    const isStorm = (p - peakMkt) / peakMkt <= -0.22;

    if (!sparkOut) {
      sparkEq = Math.round(initial * p);
      if (m === 18) sparkOut = true;
    }

    if (!muscleOut) {
      const gross = 200000 * p;
      const debt = 100000 * (1 + 0.075 * (m / 12));
      muscleEq = Math.max(0, Math.round(gross - debt));
      if (m > 0 && gross / debt <= 1.3) muscleOut = true;
    }

    if (foxIn) {
      if (p > foxPeak) foxPeak = p;
      // Realistic panic selling: breaks down near market bottom (-33% from peak)
      if (m > 0 && (p - foxPeak) / foxPeak <= -0.33) {
        foxCash = foxShares * p * 0.995; // mild friction
        foxShares = 0;
        foxIn = false;
        foxTrough = p;
        foxTag = '📉 地板割肉';
      } else {
        foxTag = p > 1.2 ? '📱 高位追涨' : '📱 盯盘焦虑';
      }
    } else {
      if (p < foxTrough) foxTrough = p;
      // Realistic FOMO chasing: only dares to jump back in after a +65% surge from trough
      if ((p - foxTrough) / foxTrough >= 0.65) {
        foxShares = (foxCash * 0.995) / p;
        foxCash = 0;
        foxIn = true;
        foxPeak = p;
        foxTag = '🔥 狂热追高';
      }
    }
    const foxEq = Math.round(foxIn ? foxShares * p : foxCash);
    const turtleEq = Math.round(initial * p);

    frames.push([
      {
        id: 'spark',
        equity: sparkEq,
        status: sparkOut ? '⏰ 到期被迫退出' : '⏰ 倒计时持有',
        out: sparkOut,
        mood: sparkOut ? 'panic' : isStorm ? 'panic' : 'idle',
      },
      {
        id: 'muscle',
        equity: muscleEq,
        status: muscleOut ? '💥 借钱爆仓' : '⚡ 借钱加杠杆',
        out: muscleOut,
        mood: muscleOut ? 'busted' : isStorm ? 'panic' : 'happy',
      },
      {
        id: 'fox',
        equity: foxEq,
        status: foxTag,
        out: !foxIn,
        mood: !foxIn ? 'sweat' : isStorm ? 'panic' : m === 120 && foxEq < initial ? 'sweat' : 'idle',
      },
      {
        id: 'turtle',
        equity: turtleEq,
        status: isStorm ? '☂️ 撑伞喝茶' : '🌱 长期复盘复利',
        out: false,
        mood: isStorm ? 'shield' : m === 120 ? 'happy' : 'idle',
      },
    ]);
  }
  return frames;
}

const DEBT_CHECKS = [
  {
    num: '第一',
    label: '金额大小',
    verdict: '不仅不算大，干脆是负数！',
    detail: '借来的钱本质是负债，还没开局你就先背着负本金和利息。',
  },
  {
    num: '第二',
    label: '使用时限',
    verdict: '总有还款日，绝对不能判“无期徒刑”！',
    detail: '债主和银行不会等你熬过熊市，期限一到必须还钱。',
  },
  {
    num: '第三',
    label: '背后智慧',
    verdict: '连前两条都没想到，思考还远未就位！',
    detail: '有效资本三个要素一条不沾，胜算自然渺茫。',
  },
];

interface Scene4Props {
  onNext: () => void;
}

export function Scene4WisdomAndDebt({ onNext }: Scene4Props) {
  const [subTab, setSubTab] = useState<'race' | 'debt'>('race');

  // Simple 10y race state
  const frames = useMemo(() => buildSimpleRace(), []);
  const [month, setMonth] = useState(0);
  const [running, setRunning] = useState(false);
  const snappedRef = useRef(false);

  // Debt 3-strike inspection state
  const [strikes, setStrikes] = useState(0);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setMonth((prev) => (prev >= 120 ? 120 : prev + 1));
    }, 50);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!running || month === 0) return;
    if (!frames[month - 1][1].out && frames[month][1].out && !snappedRef.current) {
      snappedRef.current = true;
      sound.playSnap();
    }
    if (month === 18) sound.playStamp('warn');
    if (month === 120) {
      setRunning(false);
      sound.playFanfare();
    }
  }, [month, running, frames]);

  const toggleRace = () => {
    sound.playClick();
    if (month >= 120) {
      setMonth(0);
      snappedRef.current = false;
      setTimeout(() => setRunning(true), 20);
    } else {
      setRunning((r) => !r);
    }
  };

  const revealNextStrike = () => {
    const next = Math.min(3, strikes + 1);
    setStrikes(next);
    if (next === 3) {
      sound.playSnap();
    } else {
      sound.playStamp('bad');
    }
    setShake(true);
    window.setTimeout(() => setShake(false), 380);
  };

  const racers = frames[month];
  const maxScale = 250000;

  return (
    <div>
      {/* Clean 2-tab switcher */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: subTab === 'race' ? 'var(--green-soft)' : undefined,
            borderColor: subTab === 'race' ? 'var(--green)' : undefined,
          }}
          onClick={() => {
            sound.playClick();
            setSubTab('race');
          }}
        >
          ① 智慧在实战中生长（4 人长跑）
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: subTab === 'debt' ? 'var(--red-soft)' : undefined,
            borderColor: subTab === 'debt' ? 'var(--red)' : undefined,
          }}
          onClick={() => {
            sound.playClick();
            setSubTab('debt');
          }}
        >
          ② 为什么“借钱投资”几乎必输？
        </button>
      </div>

      <div className={`stage-canvas ${shake ? 'shake' : ''}`}>
        {subTab === 'race' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 12, fontWeight: 800 }}>
              <span style={{ color: 'var(--ink-soft)' }}>4 位选手各拿 ¥10 万进入同一片市场</span>
              <span>⏱ 第 {(month / 12).toFixed(1)} 年 / 10 年</span>
            </div>

            {/* Baseline ¥100k start-line label aligned with dashed divider */}
            <div className="racer-lane" style={{ padding: '0 8px 4px', borderBottom: 'none' }}>
              <div />
              <div style={{ position: 'relative', height: 18 }}>
                <span
                  style={{
                    position: 'absolute',
                    left: `${(100000 / maxScale) * 100}%`,
                    transform: 'translateX(-50%)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--ink-soft)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ▼ ¥10万起跑线
                </span>
              </div>
              <div />
            </div>

            {racers.map((racer) => {
              const meta = CHARACTER_META[racer.id];
              const pctPos = Math.max(7, Math.min(93, (racer.equity / maxScale) * 100));
              const isWinner = month === 120 && racer.id === 'turtle';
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
                    <div className="racer-bar" style={{ width: `${pctPos}%`, backgroundColor: meta.color }} />
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: `${(100000 / maxScale) * 100}%`,
                        borderLeft: '1.5px dashed rgba(43,40,38,0.22)',
                      }}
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

            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', textAlign: 'center' }}>
              * 像十月怀胎一样，实战智慧无法凭空跨越——同时记住，长期持有也要选靠谱分散的好资产，烂公司死扛一样会缩水。
            </div>
          </div>
        ) : (
          /* 3-strike verdict on borrowing money to invest */
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
              <Character id="muscle" mood={strikes >= 3 ? 'busted' : strikes >= 1 ? 'panic' : 'idle'} size={94} />
              <div style={{ textAlign: 'left', maxWidth: 340 }}>
                <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 4 }}>
                  用“有效资本三要素”拷问「借钱投资」：
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  点下面锤子，一锤一锤砸开这三把锁，看看它能过几关！
                </div>
                {strikes === 3 && (
                  <div style={{ marginTop: 8 }}>
                    <span className="stamp-badge stamp-red">💥 三项全灭 · 胜算渺茫</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {DEBT_CHECKS.map((item, idx) => {
                const shown = idx < strikes;
                return (
                  <div
                    key={item.num}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      border: `2px solid ${shown ? 'var(--red)' : 'rgba(43,40,38,0.2)'}`,
                      background: shown ? 'var(--red-soft)' : 'var(--paper)',
                      opacity: shown ? 1 : 0.55,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 14, color: shown ? 'var(--red)' : 'var(--ink-soft)' }}>
                        {shown ? '❌ ' : '🔒 '}
                        {item.num} · {item.label}：{shown ? item.verdict : '待砸开揭晓'}
                      </strong>
                    </div>
                    {shown && <div style={{ fontSize: 12, color: 'var(--ink)', marginTop: 3 }}>{item.detail}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {subTab === 'race' ? (
            <>
              <strong>突破三：投资智慧只能从实战里生根发芽，跟智商没关系，急不得也跨不过去。</strong>
              <br />
              当你用一笔“无期徒刑”的小钱真正起步，你就已经站在长期思考的起跑线上了。
            </>
          ) : strikes === 0 ? (
            <>
              <strong>借来的钱，能过有效资本的几道关？</strong>
              <br />
              点下面锤子，一锤一锤砸开这三把锁看看！
            </>
          ) : strikes === 1 ? (
            <>
              <strong>第一关直接暴雷！</strong>金额干脆是负数。
              <br />
              别停，接着砸开第二把锁！
            </>
          ) : strikes === 2 ? (
            <>
              <strong>连爆两关！</strong>有还款日的钱，绝不可能“无期徒刑”。
              <br />
              还剩最后一把锁，砸开看最终结局！
            </>
          ) : (
            <>
              <strong>顺手秒懂为什么“借钱投资”胜算渺茫：</strong>
              <br />
              金额是负数、时限必不够、思考未就位——三条红线一次性全踩爆！
            </>
          )}
        </p>

        <div className="action-row">
          {subTab === 'race' ? (
            <>
              <button
                type="button"
                className={`btn ${month >= 120 ? '' : 'btn-primary'}`}
                onClick={toggleRace}
              >
                {running ? '⏸ 暂停长跑' : month >= 120 ? '🔄 再跑一遍' : '🏁 发枪看 4 人实战长跑'}
              </button>
              <button
                type="button"
                className={`btn ${month >= 120 ? 'btn-red' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setSubTab('debt');
                }}
              >
                🔍 顺便体检一下「借钱投资」→
              </button>
              {month >= 120 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    sound.playPageTurn();
                    onNext();
                  }}
                >
                  最后一幕：行动单 →
                </button>
              )}
            </>
          ) : (
            <>
              {strikes < 3 ? (
                <button type="button" className="btn btn-red" onClick={revealNextStrike}>
                  🔨 砸开第 {strikes + 1} 把锁（{strikes}/3）
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    sound.playPageTurn();
                    onNext();
                  }}
                >
                  最后一幕：拉一张你的资本行动单 →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
