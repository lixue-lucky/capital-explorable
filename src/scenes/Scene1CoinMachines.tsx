import { useState } from 'react';
import { Character } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

interface Scene1Props {
  onNext: () => void;
}

export function Scene1CoinMachines({ onNext }: Scene1Props) {
  const [pct, setPct] = useState(20);
  const [pulledLeft, setPulledLeft] = useState(false);
  const [pulledRight, setPulledRight] = useState(false);
  const [shakingSide, setShakingSide] = useState<'left' | 'right' | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const principal = 5000;
  const profit = Math.round((principal * pct) / 100);
  const bothPulled = pulledLeft && pulledRight;

  const pullMachine = (side: 'left' | 'right') => {
    sound.playLever();
    setShakingSide(side);
    window.setTimeout(() => {
      setShakingSide(null);
      if (side === 'left') setPulledLeft(true);
      else setPulledRight(true);
      setBurstKey((k) => k + 1);
      if (pct >= 0) sound.playCoinCascade(4);
      else sound.playStorm();
    }, 240);
  };

  return (
    <div>
      <div className="stage-canvas weather-sunny">
        <CoinBurst burstKey={burstKey} direction={pct >= 0 ? 'gain' : 'loss'} count={6} />

        {/* Top market badge */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: 800,
              padding: '4px 10px',
              background: 'var(--amber-soft)',
              border: '1.5px solid var(--amber)',
              borderRadius: 8,
            }}
          >
            💰 你的本金：¥{principal.toLocaleString()}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-soft)' }}>今年市场涨跌：</span>
            {[20, -20, 50].map((v) => (
              <button
                key={v}
                type="button"
                className="btn btn-sm"
                style={{
                  padding: '3px 9px',
                  fontSize: 12,
                  background: pct === v ? (v >= 0 ? 'var(--green-soft)' : 'var(--red-soft)') : undefined,
                  borderColor: pct === v ? (v >= 0 ? 'var(--green)' : 'var(--red)') : undefined,
                }}
                onClick={() => {
                  sound.playClick();
                  setPct(v);
                }}
              >
                {v > 0 ? `+${v}%` : `${v}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Two retro slot/coin machines + Hero in middle */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {/* Left machine: ¥2/share */}
          <div
            style={{
              background: 'var(--paper)',
              border: '2.5px solid var(--ink-border)',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
              boxShadow: '3px 3px 0 var(--ink-border)',
              animation: shakingSide === 'left' ? 'stageShake 0.3s ease' : undefined,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 900 }}>便宜小硬币机</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>¥2 / 股 · 2,500 股</div>

            {/* Visual dense coin pile */}
            <svg viewBox="0 0 120 56" width="100%" style={{ maxWidth: 120, height: 'auto', display: 'block', margin: '0 auto 10px' }}>
              <rect x="6" y="4" width="108" height="48" rx="8" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
              {Array.from({ length: 24 }).map((_, i) => (
                <circle
                  key={i}
                  cx={18 + (i % 8) * 12}
                  cy={16 + Math.floor(i / 8) * 12}
                  r="4.5"
                  fill="#F5B041"
                  stroke="#2B2826"
                  strokeWidth="1.2"
                />
              ))}
            </svg>

            <button
              type="button"
              className={`btn btn-sm ${pulledLeft ? '' : 'btn-primary'}`}
              style={{ width: '100%' }}
              onClick={() => pullMachine('left')}
            >
              {pulledLeft ? '🎰 再拉一次' : '🕹️ 投 ¥5,000 拉杆'}
            </button>

            <div
              style={{
                marginTop: 10,
                minHeight: 28,
                fontSize: 19,
                fontWeight: 900,
                color: profit >= 0 ? 'var(--green)' : 'var(--red)',
              }}
            >
              {pulledLeft ? (profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`) : '？'}
            </div>
          </div>

          {/* Center Hero reacting */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Character id="hero" mood={bothPulled ? 'happy' : 'idle'} size={74} />
            {bothPulled && (
              <span
                className="stamp-badge stamp-green"
                style={{ fontSize: 13, padding: '2px 8px', marginTop: 4 }}
              >
                一模一样！
              </span>
            )}
          </div>

          {/* Right machine: ¥250/share */}
          <div
            style={{
              background: 'var(--paper)',
              border: '2.5px solid var(--ink-border)',
              borderRadius: 16,
              padding: '14px 10px',
              textAlign: 'center',
              boxShadow: '3px 3px 0 var(--ink-border)',
              animation: shakingSide === 'right' ? 'stageShake 0.3s ease' : undefined,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 900 }}>昂贵大金币机</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 8 }}>¥250 / 股 · 仅 20 股</div>

            {/* Visual few big coins */}
            <svg viewBox="0 0 120 56" width="100%" style={{ maxWidth: 120, height: 'auto', display: 'block', margin: '0 auto 10px' }}>
              <rect x="6" y="4" width="108" height="48" rx="8" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
              {[34, 60, 86].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="28" r="11" fill="#E09124" stroke="#2B2826" strokeWidth="1.8" />
                  <text x={cx} y="32" fontSize="11" fontWeight="900" textAnchor="middle" fill="#FFFDF8">
                    ¥
                  </text>
                </g>
              ))}
            </svg>

            <button
              type="button"
              className={`btn btn-sm ${pulledRight ? '' : 'btn-primary'}`}
              style={{ width: '100%' }}
              onClick={() => pullMachine('right')}
            >
              {pulledRight ? '🎰 再拉一次' : '🕹️ 投 ¥5,000 拉杆'}
            </button>

            <div
              style={{
                marginTop: 10,
                minHeight: 28,
                fontSize: 19,
                fontWeight: 900,
                color: profit >= 0 ? 'var(--green)' : 'var(--red)',
              }}
            >
              {pulledRight ? (profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`) : '？'}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic subtitle reacting to player actions */}
      <div className="narrative-deck">
        {!pulledLeft && !pulledRight && (
          <p className="subtitle-text">
            你手里正好有 <strong>¥5,000</strong>。面前有两台吐币机，一台便宜得能买 2,500 股，一台贵得只够买 20 股。
            <br />
            挑一台拉下拉杆，看看哪台吐出来的钱更多？
          </p>
        )}

        {(pulledLeft !== pulledRight) && (
          <p className="subtitle-text">
            叮叮当当！吐出了 <strong>{profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`}</strong>。
            <br />
            咦——<strong>那另一台机器呢？</strong>你也拉一下试试！
          </p>
        )}

        {bothPulled && (
          <>
            <p className="subtitle-text">
              哈哈，一分不差！把一张披萨切成 2,500 块还是 20 块，总面积完全一样。
              <br />
              <strong>决定效率的是涨跌百分比，不是单价看起来“便不便宜”。</strong>
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn btn-green"
                onClick={() => {
                  sound.playPageTurn();
                  onNext();
                }}
              >
                懂了！下一幕：亲身上场闯风暴 →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
