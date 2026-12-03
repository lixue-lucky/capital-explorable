import { useState } from 'react';
import { Character, CHARACTER_META, type CharId } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

const CAST: Array<Exclude<CharId, 'hero'>> = ['spark', 'muscle', 'fox', 'turtle'];

const CHAR_PITCH: Record<Exclude<CharId, 'hero'>, number> = {
  spark: 0.85,
  muscle: 1.0,
  fox: 1.15,
  turtle: 1.3,
};

const EASTER_EGG_LINES: Record<Exclude<CharId, 'hero'>, string> = {
  spark: '“别戳了！再戳 2 年期限也不会变长，快点开始玩吧！”',
  muscle: '“喂！手别抖，我这根杠杆钢丝经不起你这么戳！”',
  fox: '“别点我了，我手机都要被你点出涨停板幻觉了……”',
  turtle: '“茶都洒啦～急什么，慢慢来比较快。”',
};

interface Scene0Props {
  onStart: () => void;
}

export function Scene0Opening({ onStart }: Scene0Props) {
  const [poked, setPoked] = useState<Exclude<CharId, 'hero'> | null>(null);
  const [streakCount, setStreakCount] = useState(0);
  const [isEasterEgg, setIsEasterEgg] = useState(false);
  const [shakingId, setShakingId] = useState<Exclude<CharId, 'hero'> | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handlePoke = (id: Exclude<CharId, 'hero'>) => {
    const nextCount = poked === id ? streakCount + 1 : 1;
    const triggeredEgg = nextCount % 5 === 0;

    setPoked(id);
    setStreakCount(nextCount);
    setIsEasterEgg(triggeredEgg);
    setBurstKey((k) => k + 1);

    if (triggeredEgg) {
      sound.playPop(CHAR_PITCH[id] * 1.35);
      setShakingId(null);
      window.requestAnimationFrame(() => {
        setShakingId(id);
      });
      window.setTimeout(() => {
        setShakingId((curr) => (curr === id ? null : curr));
      }, 320);
    } else {
      sound.playPop(CHAR_PITCH[id]);
    }
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny" style={{ textAlign: 'center', padding: '32px 18px 24px' }}>
        <CoinBurst burstKey={burstKey} count={isEasterEgg ? 8 : 5} />

        <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(30px, 7.5vw, 48px)', lineHeight: 1.18, letterSpacing: '-0.02em' }}>
          你到底有没有资本
        </h1>
        <p style={{ margin: '0 auto 22px', maxWidth: 440, fontSize: 16, color: 'var(--ink-soft)', fontWeight: 600 }}>
          一堆砖头摆在空地上不叫房子，一堆钱躺在账户里也不叫资本
        </p>

        {/* Unified minimalist bean cast */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 'clamp(8px, 3vw, 24px)',
            flexWrap: 'wrap',
            margin: '8px 0 14px',
          }}
        >
          {CAST.map((id) => {
            const isShaking = shakingId === id;
            const mood =
              poked === id ? (isEasterEgg ? (id === 'turtle' ? 'sweat' : 'panic') : 'happy') : 'idle';
            return (
              <button
                key={id}
                type="button"
                onClick={() => handlePoke(id)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  animation: isShaking ? 'stageShake 0.3s ease' : undefined,
                }}
                title={`戳一戳 ${CHARACTER_META[id].name}`}
              >
                <Character id={id} mood={mood} size={78} />
                <span style={{ fontSize: 12, fontWeight: 800, color: CHARACTER_META[id].color, marginTop: 2 }}>
                  {CHARACTER_META[id].name}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ minHeight: 46, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {poked ? (
            <span
              className="speech-bubble"
              style={
                isEasterEgg
                  ? { background: 'var(--amber-soft)', borderColor: 'var(--amber)' }
                  : undefined
              }
            >
              {isEasterEgg && (
                <span
                  style={{
                    display: 'inline-block',
                    marginRight: 6,
                    padding: '1px 7px',
                    fontSize: 11,
                    fontWeight: 900,
                    color: '#fff',
                    background: 'var(--amber)',
                    borderRadius: 999,
                    verticalAlign: '1px',
                  }}
                >
                  ✨ 发现彩蛋
                </span>
              )}
              <strong>{CHARACTER_META[poked].name}：</strong>
              {isEasterEgg ? EASTER_EGG_LINES[poked] : CHARACTER_META[poked].quote}
            </span>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>（戳一戳上面任意一个小人打个招呼 👆）</span>
          )}
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          有钱，和有资本，其实是完全不同的两回事。
          <br />
          花 5 分钟玩完这几个小实验，<strong>看看普通人的钱，如何真正变成资本。</strong>
        </p>
        <div className="action-row">
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: 17, padding: '13px 34px' }}
            onClick={() => {
              sound.playStart();
              onStart();
            }}
          >
            ▶ 开始玩
          </button>
        </div>
      </div>
    </div>
  );
}
