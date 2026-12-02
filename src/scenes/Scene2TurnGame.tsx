import { useState } from 'react';
import { Character, type CharId, type CharMood } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

type PlayerRole = 'spark' | 'muscle' | 'turtle';

interface RoundData {
  yearLabel: string;
  weather: 'sunny' | 'storm' | 'rain' | 'rainbow';
  weatherIcon: string;
  price: number;
  headline: string;
  subtext: string;
}

const ROUNDS: RoundData[] = [
  {
    yearLabel: '第 1 年',
    weather: 'sunny',
    weatherIcon: '☀️ 晴空小牛',
    price: 1.18,
    headline: '开局顺风！市场涨了 +18%，群里开始有人晒盈利截图。',
    subtext: '账户飘红的感觉真不错。接下来你怎么选？',
  },
  {
    yearLabel: '第 2 年',
    weather: 'storm',
    weatherIcon: '⛈️ 特大股灾',
    price: 0.68,
    headline: '突发暴跌！市场从高点骤降 -42%，热搜全在喊“清仓保命”！',
    subtext: '屏幕一片刺眼的亏损，手心开始冒汗了……',
  },
  {
    yearLabel: '第 3 年',
    weather: 'rain',
    weatherIcon: '🌧️ 阴雨盘整',
    price: 0.78,
    headline: '漫长煎熬：市场半死不活，账户还在水下亏着 -22%。',
    subtext: '周围人都去聊别的了，你还留得住吗？',
  },
  {
    yearLabel: '第 4 年',
    weather: 'sunny',
    weatherIcon: '⛅ 拨云见日',
    price: 1.45,
    headline: '行情强势反转！市场创出新高，涨到初始本金的 1.45 倍！',
    subtext: '当初扛过暴雨的人，终于迎来第一波大丰收。',
  },
  {
    yearLabel: '第 5~10 年',
    weather: 'rainbow',
    weatherIcon: '🌈 长期复利',
    price: 2.22,
    headline: '10 年终点线！优质宽基穿越两次牛熊，最终来到 2.22 倍！',
    subtext: '时间把当初那段吓人的坑，拉平成了曲线里的一个小波纹。',
  },
];

const ROLE_CONFIG: Record<PlayerRole, { label: string; charId: CharId; hint: string }> = {
  spark: { label: '⏰ 倒计时先生（2年首付）', charId: 'spark', hint: '第 2 年底必须全额取出来交首付' },
  muscle: { label: '🕶️ 钢丝赌神（130%红线）', charId: 'muscle', hint: '自有 10 万 + 借 10 万，跌破 130% 钢丝直接断' },
  turtle: { label: '🍵 喝茶慢先生（长期闲钱）', charId: 'turtle', hint: '留足应急粮后的闲钱，涨跌都不影响今晚吃饭' },
};

interface Scene2Props {
  onNext: () => void;
}

export function Scene2TurnGame({ onNext }: Scene2Props) {
  const [role, setRole] = useState<PlayerRole>('spark');
  const [roundIdx, setRoundIdx] = useState(0);
  const [exitedAt, setExitedAt] = useState<{ round: number; equity: number; reason: 'deadline' | 'margin' | 'panic' | 'early' } | null>(null);
  const [finishedAny, setFinishedAny] = useState(false);
  const [triedRoles, setTriedRoles] = useState<PlayerRole[]>([]);
  const [shake, setShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstDir, setBurstDir] = useState<'gain' | 'loss'>('gain');

  const round = ROUNDS[roundIdx];
  const initialEquity = 100000;

  const calcEquity = (price: number, r: PlayerRole, idx: number) => {
    if (r === 'muscle') {
      const gross = 200000 * price;
      const years = idx === 4 ? 10 : idx + 1;
      const debt = 100000 * (1 + 0.075 * years);
      return { equity: Math.max(0, Math.round(gross - debt)), marginPct: Math.round((gross / debt) * 100) };
    }
    return { equity: Math.round(initialEquity * price), marginPct: null as number | null };
  };

  const live = calcEquity(round.price, role, roundIdx);
  const displayEquity = exitedAt ? exitedAt.equity : live.equity;
  const returnPct = Math.round(((displayEquity - initialEquity) / initialEquity) * 100);
  const missedEquity = calcEquity(ROUNDS[ROUNDS.length - 1].price, role === 'muscle' ? 'turtle' : role, 4).equity;

  const switchRole = (nextRole: PlayerRole) => {
    sound.playClick();
    setRole(nextRole);
    setRoundIdx(0);
    setExitedAt(null);
  };

  const triggerShake = () => {
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const markRoleComplete = (r: PlayerRole) => {
    setFinishedAny(true);
    setTriedRoles((prev) => (prev.includes(r) ? prev : [...prev, r]));
  };

  const advanceRound = () => {
    const nextIdx = roundIdx + 1;
    if (nextIdx >= ROUNDS.length) return;
    setRoundIdx(nextIdx);
    const nextRound = ROUNDS[nextIdx];
    const nextLive = calcEquity(nextRound.price, role, nextIdx);

    if (nextRound.weather === 'storm') {
      triggerShake();
      setBurstDir('loss');
      setBurstKey((k) => k + 1);
      if (role === 'muscle' && nextLive.marginPct !== null && nextLive.marginPct <= 130) {
        sound.playSnap();
        setExitedAt({ round: nextIdx, equity: nextLive.equity, reason: 'margin' });
        markRoleComplete(role);
      } else {
        sound.playStorm();
      }
      return;
    }

    if (nextIdx === ROUNDS.length - 1) {
      markRoleComplete(role);
      if (!exitedAt) {
        setBurstDir('gain');
        setBurstKey((k) => k + 1);
        sound.playCoinCascade(6);
      } else {
        sound.playClick();
      }
      return;
    }

    if (nextRound.price > ROUNDS[roundIdx].price) {
      sound.playCoin();
    } else {
      sound.playClick();
    }
  };

  const handleForcedOrPanicExit = (reason: 'deadline' | 'panic' | 'early') => {
    if (reason === 'deadline' || reason === 'panic') {
      sound.playStamp('bad');
      triggerShake();
      setBurstDir('loss');
      setBurstKey((k) => k + 1);
    } else {
      sound.playCoin();
    }
    setExitedAt({ round: roundIdx, equity: live.equity, reason });
    markRoleComplete(role);
  };

  // Character mood logic
  const charMood: CharMood = (() => {
    if (exitedAt?.reason === 'margin') return 'busted';
    if (exitedAt?.reason === 'deadline' || exitedAt?.reason === 'panic') return 'panic';
    if (roundIdx === ROUNDS.length - 1 && !exitedAt) return 'happy';
    if (round.weather === 'storm') {
      return role === 'turtle' ? 'shield' : 'panic';
    }
    if (round.weather === 'rain') return role === 'turtle' ? 'idle' : 'sweat';
    if (round.price > 1.15 && !exitedAt) return 'happy';
    return 'idle';
  })();

  const isDeadlineRound = role === 'spark' && roundIdx === 1 && !exitedAt;
  const isAtEnd = roundIdx === ROUNDS.length - 1;
  const wireSnapped = exitedAt?.reason === 'margin';

  return (
    <div>
      {/* Role switcher tabs at top */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 10 }}>
        {(['spark', 'muscle', 'turtle'] as PlayerRole[]).map((r) => (
          <button
            key={r}
            type="button"
            className="btn btn-sm"
            style={{
              background: role === r ? 'var(--amber-soft)' : undefined,
              borderColor: role === r ? 'var(--amber)' : undefined,
            }}
            onClick={() => switchRole(r)}
          >
            {ROLE_CONFIG[r].label} {triedRoles.includes(r) ? '✓' : ''}
          </button>
        ))}
      </div>

      {/* Main Theater Stage */}
      <div
        className={`stage-canvas ${round.weather === 'storm' ? 'weather-storm' : 'weather-sunny'} ${
          shake ? 'shake' : ''
        }`}
      >
        <CoinBurst burstKey={burstKey} direction={burstDir} count={6} />

        {/* Round & Weather HUD */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 900, padding: '3px 10px', background: 'var(--paper)', border: '1.5px solid var(--ink-border)', borderRadius: 999 }}>
            {round.yearLabel} · {round.weatherIcon}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {role === 'muscle' && live.marginPct !== null && (
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 900,
                  padding: '3px 8px',
                  borderRadius: 8,
                  background: live.marginPct <= 130 ? 'var(--red-soft)' : 'var(--blue-soft)',
                  color: live.marginPct <= 130 ? 'var(--red)' : 'var(--blue)',
                  border: `1.5px solid ${live.marginPct <= 130 ? 'var(--red)' : 'var(--blue)'}`,
                }}
              >
                维持担保比例：{live.marginPct}%（红线 130%）
              </span>
            )}

            <span
              style={{
                fontSize: 17,
                fontWeight: 900,
                color: returnPct >= 0 ? 'var(--green)' : 'var(--red)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              ¥{displayEquity.toLocaleString()} ({returnPct >= 0 ? '+' : ''}
              {returnPct}%)
            </span>
          </div>
        </div>

        {/* Center Dramatic Visual Scene */}
        <div
          style={{
            position: 'relative',
            minHeight: 170,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '10px 0',
          }}
        >
          {/* Storm clouds & lightning visual */}
          {round.weather === 'storm' && (
            <div style={{ fontSize: 28, letterSpacing: 14, marginBottom: -6 }} aria-hidden="true">
              ⛈️ ⚡ ⛈️
            </div>
          )}
          {round.weather === 'rainbow' && !exitedAt && (
            <div style={{ fontSize: 28, letterSpacing: 12, marginBottom: -4 }} aria-hidden="true">
              ✨ 🌈 ✨
            </div>
          )}

          {/* Character on stage */}
          <Character id={ROLE_CONFIG[role].charId} mood={charMood} size={112} />

          {/* Tightrope visual for leverage role */}
          {role === 'muscle' && (
            <svg viewBox="0 0 260 22" width="240" height="22" style={{ marginTop: -8 }}>
              {wireSnapped ? (
                <g>
                  <path d="M 10 8 Q 65 18 115 20" fill="none" stroke="#D6453A" strokeWidth="3" />
                  <path d="M 250 8 Q 195 18 145 20" fill="none" stroke="#D6453A" strokeWidth="3" />
                  <text x="130" y="16" fontSize="12" fontWeight="900" textAnchor="middle" fill="#D6453A">
                    💥 130% 钢丝绷断！
                  </text>
                </g>
              ) : (
                <line x1="10" y1="8" x2="250" y2="8" stroke="#3B6FA0" strokeWidth="3" strokeDasharray="6 3" />
              )}
            </svg>
          )}

          {/* Stamp overlay on exit or victory */}
          {exitedAt && (
            <div style={{ marginTop: 8 }}>
              <span className="stamp-badge stamp-red">
                {exitedAt.reason === 'margin'
                  ? '💥 跌破 130% 强平爆仓'
                  : exitedAt.reason === 'deadline'
                    ? '⏰ 首付到期 · 被迫割肉'
                    : exitedAt.reason === 'panic'
                      ? '😱 心态崩溃 · 割在地板上'
                      : '🏃 提前下车'}
              </span>
            </div>
          )}
          {isAtEnd && !exitedAt && (
            <div style={{ marginTop: 8 }}>
              <span className="stamp-badge stamp-green">🏆 穿越牛熊 · 复利胜利</span>
            </div>
          )}

          {/* Show missed upside if exited early and now viewing final year */}
          {exitedAt && isAtEnd && (
            <div
              style={{
                marginTop: 10,
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: 700,
                background: 'var(--paper)',
                border: '1.5px dashed var(--ink-border)',
                borderRadius: 10,
                color: 'var(--ink-soft)',
              }}
            >
              如果你能稳稳拿到第 10 年，这笔钱原本会变成 <strong className="text-green">¥{missedEquity.toLocaleString()}</strong>…
            </div>
          )}
        </div>

        {/* Round mini progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 6 }}>
          {ROUNDS.map((r, i) => (
            <span
              key={r.yearLabel}
              style={{
                width: i === roundIdx ? 22 : 8,
                height: 8,
                borderRadius: 999,
                background: i <= roundIdx ? (r.weather === 'storm' ? 'var(--red)' : 'var(--amber)') : 'rgba(43,40,38,0.18)',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>
      </div>

      {/* Subtitle + Turn-based Choices */}
      <div className="narrative-deck">
        <p className="subtitle-text">
          {exitedAt && !isAtEnd ? (
            <>
              <strong>
                {exitedAt.reason === 'margin'
                  ? '啪！130% 钢丝断了！'
                  : exitedAt.reason === 'deadline'
                    ? '闹钟响爆，只能被迫按地板价清仓！'
                    : '你已经卖出离场，锁定了 ¥' + exitedAt.equity.toLocaleString() + '。'}
              </strong>
              <br />
              点下面看看，你离场之后市场发生了什么……
            </>
          ) : exitedAt && isAtEnd ? (
            <>
              看到了吗？<strong>不是这笔资产不好，是你的钱“熬不到天亮”。</strong>
              <br />
              {role !== 'turtle' ? '点上面的「🍵 喝茶慢先生」换个身份再闯一次试试！' : '大跌时管住手，才算真正通关。再试一次？'}
            </>
          ) : isAtEnd ? (
            <>
              <strong>恭喜通关！</strong>同样是暴跌 42%，只要这笔钱不急着用、没加杠杆、你又管住了手，风暴终究会过去。
            </>
          ) : (
            <>
              <strong>{round.headline}</strong>
              <br />
              <span style={{ fontSize: 15, color: 'var(--ink-soft)' }}>
                {isDeadlineRound ? '⚠️ 坏消息：今天正好是你的 2 年首付截止日，必须把钱取出来！' : round.subtext}
              </span>
            </>
          )}
        </p>

        <div className="action-row">
          {/* Active choices while not at end */}
          {!isAtEnd && !exitedAt && isDeadlineRound && (
            <button type="button" className="btn btn-panic" onClick={() => handleForcedOrPanicExit('deadline')}>
              😭 没得选，被迫割肉取钱（¥{live.equity.toLocaleString()}）
            </button>
          )}

          {!isAtEnd && !exitedAt && !isDeadlineRound && (
            <>
              <button type="button" className="btn btn-green" onClick={advanceRound}>
                {round.weather === 'storm' ? '☂️ 撑伞喝茶，硬扛拿住！' : '✊ 继续持有，进入下一年'}
              </button>

              {round.weather === 'storm' || round.weather === 'rain' ? (
                <button
                  type="button"
                  className={round.weather === 'storm' ? 'btn btn-panic' : 'btn btn-red'}
                  onClick={() => handleForcedOrPanicExit('panic')}
                >
                  🚨 扛不住了，我要现在卖出！
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => handleForcedOrPanicExit('early')}>
                  🏃 见好就收，现在卖出
                </button>
              )}
            </>
          )}

          {/* Fast-forward after early exit */}
          {!isAtEnd && exitedAt && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                sound.playClick();
                setRoundIdx(ROUNDS.length - 1);
              }}
            >
              ⏩ 快进到第 10 年，看看后来怎么了
            </button>
          )}

          {/* End of round options */}
          {isAtEnd && (
            <>
              {role !== 'turtle' ? (
                <button type="button" className="btn btn-green" onClick={() => switchRole('turtle')}>
                  🍵 换「喝茶慢先生」再闯一次！
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => switchRole('muscle')}>
                  🕶️ 试试「钢丝赌神」有多刺激
                </button>
              )}

              {finishedAny && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    sound.playPageTurn();
                    onNext();
                  }}
                >
                  下一幕：认识 4 位锦标赛选手 →
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
