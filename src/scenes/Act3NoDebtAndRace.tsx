import { useEffect, useMemo, useState } from 'react';
import { Character, CHARACTER_META } from '../components/Characters.tsx';
import { CoinBurst } from '../components/CoinBurst.tsx';
import { CornerstoneBar } from '../components/CornerstoneBar.tsx';
import {
  buildTenYearRace,
  DEBT_THREE_STRIKES,
  RACE_KEYFRAMES,
  TEN_YEAR_SERIES,
} from '../engine/capitalModel.ts';
import { useSession } from '../state/sessionStore.tsx';
import { sound } from '../utils/sound.ts';

interface Act3Props {
  onNext: () => void;
}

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
      setShake(true);
      window.setTimeout(() => setShake(false), 360);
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
  const maxScale = 250_000;

  const weatherBadge =
    month === 18
      ? '⛈️ 第 1.5 年：市场突遇 -32% 大跌！'
      : month === 56
        ? '🌧️ 第 4.7 年：市场二次深蹲回调！'
        : month === 120
          ? '🏁 10 年长跑终点揭晓'
          : isStormMonth
            ? '⛈️ 暴风雨回撤中'
            : null;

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
          <div
            className={`stage-canvas ${isStormMonth ? 'weather-storm' : month === 120 ? 'weather-sunny' : ''} ${
              shake ? 'shake' : ''
            }`}
          >
            <CoinBurst burstKey={burstKey} count={8} />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 6,
                marginBottom: 6,
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              <span style={{ color: weatherBadge && isStormMonth ? 'var(--red)' : 'var(--ink-soft)' }}>
                {weatherBadge ?? '4 位选手各拿 ¥10 万进入同一片市场'}
              </span>
              <span className="tabular-nums">⏱ 第 {(month / 12).toFixed(1)} 年 / 10 年</span>
            </div>

            {/* Baseline ¥100k start-line label aligned with dashed divider */}
            <div className="racer-lane" style={{ padding: '0 8px 4px', borderBottom: 'none' }}>
              <div />
              <div style={{ position: 'relative', height: 18 }}>
                <span
                  style={{
                    position: 'absolute',
                    left: `${(100_000 / maxScale) * 100}%`,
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

            {/* Intuitive 4-lane bean-person horizontal race tracks */}
            {currentSnapshot.map((racer) => {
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
                        left: `${(100_000 / maxScale) * 100}%`,
                        borderLeft: '1.5px dashed rgba(43,40,38,0.22)',
                      }}
                    />
                    <div className="racer-avatar-pos" style={{ left: `${pctPos}%` }}>
                      <Character id={racer.id} mood={racer.mood} size={44} />
                    </div>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      textAlign: 'right',
                      fontSize: 14,
                      fontWeight: 900,
                      color: racer.equity >= 100_000 ? 'var(--green)' : 'var(--red)',
                    }}
                  >
                    ¥{(racer.equity / 10_000).toFixed(1)}万
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-soft)', textAlign: 'center' }}>
              * 像十月怀胎一样，实战智慧无法凭空跨越——同时记住，长期持有也要选靠谱分散的好资产，烂公司死扛一样会缩水。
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
