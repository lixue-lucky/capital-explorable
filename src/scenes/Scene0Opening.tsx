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

interface Scene0Props {
  onStart: () => void;
}

export function Scene0Opening({ onStart }: Scene0Props) {
  const [poked, setPoked] = useState<Exclude<CharId, 'hero'> | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handlePoke = (id: Exclude<CharId, 'hero'>) => {
    sound.playPop(CHAR_PITCH[id]);
    setPoked(id);
    setBurstKey((k) => k + 1);
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny" style={{ textAlign: 'center', padding: '32px 18px 24px' }}>
        <CoinBurst burstKey={burstKey} count={5} />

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
          {CAST.map((id) => (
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
              }}
              title={`戳一戳 ${CHARACTER_META[id].name}`}
            >
              <Character id={id} mood={poked === id ? 'happy' : 'idle'} size={78} />
              <span style={{ fontSize: 12, fontWeight: 800, color: CHARACTER_META[id].color, marginTop: 2 }}>
                {CHARACTER_META[id].name}
              </span>
            </button>
          ))}
        </div>

        <div style={{ minHeight: 42, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {poked ? (
            <span className="speech-bubble">
              <strong>{CHARACTER_META[poked].name}：</strong>
              {CHARACTER_META[poked].quote}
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
