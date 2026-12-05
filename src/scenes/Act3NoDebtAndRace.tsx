import { useEffect, useMemo, useState } from 'react';
import { Character, CHARACTER_META, type CharId } from '../components/Characters.tsx';
import { CoinBurst } from '../components/CoinBurst.tsx';
import { CornerstoneBar } from '../components/CornerstoneBar.tsx';
import {
  buildTenYearRace,
  DEBT_THREE_STRIKES,
  RACE_KEYFRAMES,
  TEN_YEAR_SERIES,
  type CharActorId,
} from '../engine/capitalModel.ts';
import { useSession } from '../state/sessionStore.tsx';
import { sound } from '../utils/sound.ts';

interface Act3Props {
  onNext: () => void;
}

const LINE_COLORS: Record<CharActorId, string> = {
  turtle: '#2E8B57',
  fox: '#D98218',
  spark: '#D6453A',
  muscle: '#3B6FA0',
};

export function Act3NoDebtAndRace({ onNext }: Act3Props) {
  const { unlockStone } = useSession();

  const [subTab, setSubTab] = useState<'race' | 'debt'>('race');
  const [strikes, setStrikes] = useState(0);
  const [shake, setShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const raceFrames = useMemo(() => buildTenYearRace(100_000), []);
  const [month, setMonth] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setMonth((prev) => {
        if (prev >= 120) {
          setPlaying(false);
          return 120;
        }
        const next = prev + 2;
        if (next >= 120) {
          setPlaying(false);
          sound.playChord([523.25, 659.25, 783.99, 1046.5], 55);
          setBurstKey((k) => k + 1);
          return 120;
        }
        return next;
      });
    }, 55);
    return () => window.clearInterval(timer);
  }, [playing]);

  const handleStrikeDebt = () => {
    if (strikes >= 3) return;
    const next = strikes + 1;
    setStrikes(next);
    setShake(true);
    window.setTimeout(() => setShake(false), 360);
    if (next === 3) {
      sound.playDoubleThud();
      unlockStone(2);
    } else {
      sound.playThud(1.05);
    }
  };

  const handleStepNextWave = () => {
    setPlaying(false);
    const nextKf = RACE_KEYFRAMES.find((kf) => kf > month) ?? 120;
    setMonth(nextKf);
    if (nextKf === 18 || nextKf === 56) {
      sound.playThud(1.0);
    } else if (nextKf === 120) {
      sound.playChord([523.25, 659.25, 783.99, 1046.5], 55);
      setBurstKey((k) => k + 1);
    } else {
      sound.playPop(1.0);
    }
  };

  const handleTogglePlay = () => {
    if (month >= 120) {
      sound.playStart();
      setMonth(0);
      setPlaying(true);
      return;
    }
    if (!playing) {
      sound.playStart();
    } else {
      sound.playPop(0.95);
    }
    setPlaying((p) => !p);
  };

  const handleResetRace = () => {
    sound.playPop(0.95);
    setPlaying(false);
    setMonth(0);
  };

  const currentSnapshot = raceFrames[month];
  const isStormMonth = TEN_YEAR_SERIES[month] <= 0.82;

  const chartW = 560;
  const chartH = 136;
  const padX = 14;
  const maxVal = 240_000;
  const xAt = (m: number) => Number((padX + (m / 120) * (chartW - padX * 2)).toFixed(1));
  const yAt = (val: number) =>
    Number((chartH - (Math.max(0, Math.min(maxVal, val)) / maxVal) * (chartH - 20) - 8).toFixed(1));

  const buildPolyline = (actorId: CharActorId, endM: number) => {
    const pts: string[] = [];
    for (let m = 0; m <= endM; m++) {
      const snap = raceFrames[m].find((r) => r.id === actorId)!;
      pts.push(`${xAt(m)},${yAt(snap.equity)}`);
    }
    return pts.join(' ');
  };

  return (
    <div>
      <CornerstoneBar />

      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: subTab === 'race' ? 'var(--green-soft)' : undefined,
            borderColor: subTab === 'race' ? 'var(--green)' : undefined,
          }}
          onClick={() => {
            sound.playPop(1.0);
            setSubTab('race');
          }}
        >
          ① 4 位选手 10 年长跑
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: subTab === 'debt' ? 'var(--red-soft)' : undefined,
            borderColor: subTab === 'debt' ? 'var(--red)' : undefined,
          }}
          onClick={() => {
            sound.playPop(1.0);
            setPlaying(false);
            setSubTab('debt');
          }}
        >
          ② 为什么绝不能借钱？
        </button>
      </div>

      {subTab === 'race' ? (
        <>
          <div className={`stage-canvas ${isStormMonth ? 'weather-storm' : month === 120 ? 'weather-sunny' : ''}`}>
            <CoinBurst burstKey={burstKey} count={8} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 12, fontWeight: 800 }}>
              <span style={{ color: 'var(--ink-soft)' }}>各拿 ¥10 万进入同一片市场</span>
              <span className="tabular-nums">⏱ 第 {(month / 12).toFixed(1)} 年 / 10 年</span>
            </div>

            <div
              style={{
                background: 'var(--paper)',
                border: '1.8px solid var(--ink-border)',
                borderRadius: 12,
                padding: '8px 10px 6px',
                marginBottom: 8,
              }}
            >
              <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', height: 'auto', maxHeight: 152, display: 'block' }}>
                {/* Initial ¥100k baseline */}
                <line
                  x1={padX}
                  y1={yAt(100_000)}
                  x2={chartW - padX}
                  y2={yAt(100_000)}
                  stroke="rgba(43,40,38,0.22)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <text
                  x={chartW - padX - 2}
                  y={yAt(100_000) - 6}
                  fontSize="10"
                  fontWeight="700"
                  textAnchor="end"
                  fill="#645D56"
                >
                  ¥10万起跑线
                </text>

                {/* Month 18 crash vertical marker once passed */}
                {month >= 18 && (
                  <g>
                    <line
                      x1={xAt(18)}
                      y1={8}
                      x2={xAt(18)}
                      y2={chartH - 6}
                      stroke="rgba(214,69,58,0.28)"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <text x={xAt(18) + 4} y={18} fontSize="9.5" fontWeight="800" fill="#D6453A">
                      第18月 -32%大跌
                    </text>
                  </g>
                )}

                {(['muscle', 'spark', 'fox', 'turtle'] as CharActorId[]).map((id) => {
                  const snap = currentSnapshot.find((r) => r.id === id)!;
                  const activeEnd = snap.exitMonth !== null ? Math.min(month, snap.exitMonth) : month;
                  return (
                    <g key={id}>
                      {/* Flat dashed frozen line after premature exit so missed-gain gap is unmistakable */}
                      {snap.exitMonth !== null && month > snap.exitMonth && (
                        <line
                          x1={xAt(snap.exitMonth)}
                          y1={yAt(snap.equity)}
                          x2={xAt(month)}
                          y2={yAt(snap.equity)}
                          stroke={LINE_COLORS[id]}
                          strokeWidth="1.6"
                          strokeDasharray="5 4"
                          opacity="0.48"
                        />
                      )}
                      <polyline
                        fill="none"
                        stroke={LINE_COLORS[id]}
                        strokeWidth={id === 'turtle' ? 3.4 : 2.3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={snap.out ? 0.72 : 1}
                        points={buildPolyline(id, activeEnd)}
                      />
                      <circle
                        cx={xAt(activeEnd)}
                        cy={yAt(snap.equity)}
                        r={id === 'turtle' ? 5 : 4}
                        fill={LINE_COLORS[id]}
                        stroke="#2B2826"
                        strokeWidth="1.4"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="choice-grid-2" style={{ gap: 6 }}>
              {currentSnapshot.map((snap) => {
                const meta = CHARACTER_META[snap.id as Exclude<CharId, 'hero'>];
                const isWinner = month === 120 && snap.id === 'turtle';
                return (
                  <div
                    key={snap.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 7px',
                      background: isWinner ? 'var(--green-soft)' : 'var(--paper)',
                      border: `1.5px solid ${isWinner ? 'var(--green)' : 'rgba(43,40,38,0.22)'}`,
                      borderRadius: 10,
                    }}
                  >
                    <Character id={snap.id} mood={snap.mood} size={36} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {isWinner ? '👑 ' : ''}
                        {meta.name}
                      </div>
                      <div
                        className="tabular-nums"
                        style={{
                          fontSize: 13,
                          fontWeight: 900,
                          color: snap.equity >= 100_000 ? 'var(--green)' : 'var(--red)',
                        }}
                      >
                        ¥{(snap.equity / 10_000).toFixed(1)} 万
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--ink-soft)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {snap.status}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--ink-soft)', textAlign: 'center' }}>
              * 水平虚线代表半路被迫离场后原地定格；长期持有同样要选靠谱好资产，烂公司死扛一样会缩水。
            </div>
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text">
              {month === 120 ? (
                <>
                  <strong>像十月怀胎一样，实战智慧只能在时间里慢慢长出来。</strong>
                  <br />
                  再点开右边看看：为什么<strong>「借钱投资」</strong>连上桌的机会都没有？
                </>
              ) : (
                <>
                  同一片市场，有人半路割在深坑，有人从容翻倍——<strong>出发跑一趟看看！</strong>
                </>
              )}
            </p>

            <div className="action-row">
              {month < 120 ? (
                <>
                  <button type="button" className="btn btn-primary" onClick={handleTogglePlay}>
                    {playing ? '⏸ 暂停' : month === 0 ? '▶ 开始 10 年长跑' : '▶ 继续跑'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={handleStepNextWave}>
                    ⏭ {month < 56 ? '跳到下一次大跌' : '直看 10 年结局'}
                  </button>
                  {month > 0 && (
                    <button type="button" className="btn btn-sm" onClick={handleResetRace}>
                      ↺ 重跑
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      sound.playPop(1.05);
                      setSubTab('debt');
                    }}
                  >
                    接着看：为什么绝不能借钱投资？ →
                  </button>
                  <button type="button" className="btn btn-sm" onClick={handleResetRace}>
                    ↺ 再跑一遍
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={`stage-canvas ${strikes === 3 ? 'weather-storm' : ''} ${shake ? 'shake' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
              <Character
                id="muscle"
                mood={strikes === 0 ? 'happy' : strikes < 3 ? 'panic' : 'busted'}
                size={84}
              />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 15.5, fontWeight: 900, marginBottom: 4 }}>
                  为什么<strong>「千万不要借钱投资」</strong>？
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                  点下面锤子，一锤一锤砸开这三把锁，看它能过几关：
                </div>
                {strikes === 3 && (
                  <div style={{ marginTop: 6 }}>
                    <span className="stamp-badge stamp-red" style={{ fontSize: 13 }}>
                      💥 三项全灭 · 连起跑线都没上
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gap: 8 }}>
              {DEBT_THREE_STRIKES.map((item, idx) => {
                const shown = idx < strikes;
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 12,
                      border: `2px solid ${shown ? 'var(--red)' : 'rgba(43,40,38,0.2)'}`,
                      background: shown ? 'var(--red-soft)' : 'var(--paper)',
                      opacity: shown ? 1 : 0.6,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <strong style={{ fontSize: 13.5, color: shown ? 'var(--red)' : 'var(--ink-soft)' }}>
                      {shown ? '❌ ' : '🔒 '}
                      {item.elementName}：{shown ? item.verdict : '待砸开揭晓'}
                    </strong>
                    {shown && <div style={{ fontSize: 12, color: 'var(--ink)', marginTop: 3 }}>{item.detail}</div>}
                  </div>
                );
              })}
            </div>

            {strikes < 3 && (
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <button type="button" className="btn btn-red" onClick={handleStrikeDebt}>
                  🔨 砸开下一把锁（{strikes} / 3）
                </button>
              </div>
            )}
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text">
              {strikes === 3 ? (
                <>
                  <strong>借来的钱：金额是负数、时限必不够、思考还没入门。</strong>
                  <br />
                  到这里，三块砖终于凑齐了——去亲手把它们搭成真正的「资本小屋」吧！
                </>
              ) : (
                <>
                  总有人想靠借钱加速翻身，先砸完这三锤看看<strong>它到底卡死在哪</strong>。
                </>
              )}
            </p>

            <div className="action-row">
              {strikes === 3 ? (
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    unlockStone(2);
                    sound.playPop(1.05);
                    onNext();
                  }}
                >
                  去把三块砖搭成「资本小屋」 →
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
