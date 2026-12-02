import { useState } from 'react';
import { Character, CHARACTER_META, type CharId } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

const CAST: Array<Exclude<CharId, 'hero'>> = ['spark', 'muscle', 'fox', 'turtle'];

interface Scene0Props {
  onStart: () => void;
}

export function Scene0Title({ onStart }: Scene0Props) {
  const [poked, setPoked] = useState<Exclude<CharId, 'hero'> | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handlePoke = (id: Exclude<CharId, 'hero'>) => {
    sound.playCoin(id === 'turtle' ? 1.15 : id === 'muscle' ? 0.85 : 1);
    setPoked(id);
    setBurstKey((k) => k + 1);
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny" style={{ textAlign: 'center', padding: '32px 18px 24px' }}>
        <CoinBurst burstKey={burstKey} count={5} />

        <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(34px, 8vw, 52px)', lineHeight: 1.15, letterSpacing: '-0.02em' }}>
          钱 ≠ 资本
        </h1>
        <p style={{ margin: '0 auto 22px', maxWidth: 440, fontSize: 16, color: 'var(--ink-soft)', fontWeight: 600 }}>
          一个关于本金、时间与认知的交互实验
        </p>

        {/* Living cast lineup */}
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

        {/* Speech bubble when poking a character */}
        <div style={{ minHeight: 42, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {poked ? (
            <span className="speech-bubble">
              <strong>{CHARACTER_META[poked].name}：</strong>
              {CHARACTER_META[poked].quote}
            </span>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>（点一点上面任意一个小人打个招呼 👆）</span>
          )}
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          同样是手里的一笔钱，为什么有人越滚越大，有人却总在黎明前被踢出局？
          <br />
          别听大道理——<strong>亲自上台玩几局就懂了。</strong>
        </p>
        <div className="action-row">
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: 17, padding: '13px 34px' }}
            onClick={() => {
              sound.playPageTurn();
              onStart();
            }}
          >
            ▶ 开始玩
          </button>
        </div>
        <div
          style={{
            marginTop: 16,
            fontSize: 12,
            color: 'var(--ink-soft)',
            opacity: 0.8,
          }}
        >
          灵感致敬{' '}
          <a
            href="https://explorabl.es/"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}
          >
            Explorable Explanations
          </a>{' '}
          ·{' '}
          <a
            href="https://github.com/ncase"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}
          >
            Nicky Case
          </a>{' '}
          · 李笑来《你到底有没有资本》
        </div>
      </div>
    </div>
  );
}
