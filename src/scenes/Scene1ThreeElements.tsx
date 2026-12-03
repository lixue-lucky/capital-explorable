import { useState } from 'react';
import { Character } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

const AMOUNT_LEVELS = [
  { label: '¥100', ok: false, desc: '本金太小，就算翻倍也改变不了生活，还算不上资本。' },
  { label: '¥5,000+', ok: true, desc: '已经够进场练手！几千块其实就足以起步。' },
  { label: '¥10 亿', ok: true, desc: '金额远远够用——但光靠十个亿本身，依然不算资本！' },
];

const TIME_LEVELS = [
  { label: '只能用 1 个月', ok: false, desc: '随时要取出来花，一点风吹草动就得割肉。' },
  { label: '能用 1~2 年', ok: false, desc: '还是太短，很容易刚好撞上市场低谷被迫离场。' },
  { label: '长期 / 无期限', ok: true, desc: '哪怕 10 年不动也不影响生活，时间开始站到你这边！' },
];

const WISDOM_LEVELS = [
  { label: '凭感觉瞎买', ok: false, desc: '把钱交给不懂的人，再大的资金也会被亏掉。' },
  { label: '懂规律 + 稳心态', ok: true, desc: '知道自己在买什么、懂得分散与纪律——开始配得上站在资本之后！' },
];

interface Scene1Props {
  onNext: () => void;
}

export function Scene1ThreeElements({ onNext }: Scene1Props) {
  // Start with "¥10亿 + 只能用1个月 + 凭感觉瞎买" to immediately show why huge money != capital!
  const [amountIdx, setAmountIdx] = useState(2);
  const [timeIdx, setTimeIdx] = useState(0);
  const [wisdomIdx, setWisdomIdx] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const amount = AMOUNT_LEVELS[amountIdx];
  const time = TIME_LEVELS[timeIdx];
  const wisdom = WISDOM_LEVELS[wisdomIdx];

  const litCount = [amount.ok, time.ok, wisdom.ok].filter(Boolean).length;
  const isRealCapital = litCount === 3;

  const updateAndPlay = (setter: () => void, nextFlags: [boolean, boolean, boolean], clickedOk: boolean) => {
    const nextLit = nextFlags.filter(Boolean).length;
    setter();
    if (!clickedOk || nextLit < litCount) {
      sound.playPop(0.75);
      return;
    }
    // Progressive marimba notes: 1 -> C5 (523.25), 2 -> E5 (659.25), 3 -> G5 (783.99) + full C major chord
    const scale = [523.25, 659.25, 783.99];
    sound.playMarimba(scale[Math.max(0, Math.min(2, nextLit - 1))]);
    if (nextLit === 3 && !isRealCapital) {
      sound.playChord([523.25, 659.25, 783.99, 1046.5], 55, 130);
      setBurstKey((k) => k + 1);
    }
  };

  return (
    <div>
      <div className={`stage-canvas ${isRealCapital ? 'weather-sunny' : ''}`}>
        <CoinBurst burstKey={burstKey} count={6} />

        {/* Visual metaphor: scattered bricks vs built house */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(14px, 4vw, 32px)',
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          <svg viewBox="0 0 210 130" width="195" height="120" aria-label="砖头与资本房子状态">
            {/* Ground */}
            <line x1="12" y1="112" x2="198" y2="112" stroke="#2B2826" strokeWidth="2.5" strokeLinecap="round" />

            {!isRealCapital ? (
              /* Scattered loose bricks */
              <g>
                <rect x="34" y="90" width="40" height="20" rx="3" fill="#FEF4E2" stroke="#2B2826" strokeWidth="2.2" />
                <rect x="82" y="92" width="40" height="20" rx="3" fill="#FDECEA" stroke="#2B2826" strokeWidth="2.2" transform="rotate(-4 102 102)" />
                <rect x="130" y="90" width="40" height="20" rx="3" fill="#E9F1F8" stroke="#2B2826" strokeWidth="2.2" transform="rotate(6 150 100)" />
                {litCount >= 1 && (
                  <rect x="58" y="68" width="40" height="20" rx="3" fill="#FEF4E2" stroke="#2B2826" strokeWidth="2.2" transform="rotate(3 78 78)" />
                )}
                {litCount >= 2 && (
                  <rect x="106" y="68" width="40" height="20" rx="3" fill="#E6F4EC" stroke="#2B2826" strokeWidth="2.2" transform="rotate(-5 126 78)" />
                )}
                <text x="105" y="34" fontSize="13" fontWeight="900" textAnchor="middle" fill="#645D56">
                  只是一堆松散的钱 ({litCount}/3 要素)
                </text>
              </g>
            ) : (
              /* Complete warm capital house! */
              <g>
                {/* Roof */}
                <polygon points="36,56 105,16 174,56" fill="#E09124" stroke="#2B2826" strokeWidth="2.8" strokeLinejoin="round" />
                {/* Walls */}
                <rect x="48" y="56" width="114" height="56" fill="#E6F4EC" stroke="#2B2826" strokeWidth="2.8" />
                {/* Door */}
                <rect x="92" y="76" width="26" height="36" rx="4" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
                <circle cx="112" cy="95" r="2.2" fill="#2B2826" />
                {/* Glowing ¥ window */}
                <circle cx="105" cy="40" r="10" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
                <text x="105" y="45" fontSize="12" fontWeight="900" textAnchor="middle" fill="#2E8B57">
                  ¥
                </text>
                {/* Sparkles */}
                <text x="22" y="34" fontSize="14">
                  ✨
                </text>
                <text x="176" y="34" fontSize="14">
                  ✨
                </text>
              </g>
            )}
          </svg>

          <div style={{ textAlign: 'center' }}>
            <Character id={isRealCapital ? 'turtle' : 'hero'} mood={isRealCapital ? 'happy' : 'sweat'} size={86} />
            <div style={{ marginTop: 4 }}>
              <span className={`stamp-badge ${isRealCapital ? 'stamp-green' : 'stamp-amber'}`} style={{ fontSize: 13 }}>
                {isRealCapital ? '✅ 有效资本已点亮！' : '🧱 还只是一堆砖头'}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Clean Element Switches */}
        <div style={{ display: 'grid', gap: 10 }}>
          {/* Element 1: Amount */}
          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.28)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>① 资金的金额大小 {amount.ok ? '✅' : '❌'}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                {AMOUNT_LEVELS.map((lv, idx) => (
                  <button
                    key={lv.label}
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: amountIdx === idx ? (lv.ok ? 'var(--green-soft)' : 'var(--red-soft)') : undefined,
                      borderColor: amountIdx === idx ? (lv.ok ? 'var(--green)' : 'var(--red)') : undefined,
                    }}
                    onClick={() => updateAndPlay(() => setAmountIdx(idx), [lv.ok, time.ok, wisdom.ok], lv.ok)}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 5 }}>{amount.desc}</div>
          </div>

          {/* Element 2: Time */}
          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.28)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>② 资金的使用时限 {time.ok ? '✅' : '❌'}</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {TIME_LEVELS.map((lv, idx) => (
                  <button
                    key={lv.label}
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: timeIdx === idx ? (lv.ok ? 'var(--green-soft)' : 'var(--red-soft)') : undefined,
                      borderColor: timeIdx === idx ? (lv.ok ? 'var(--green)' : 'var(--red)') : undefined,
                    }}
                    onClick={() => updateAndPlay(() => setTimeIdx(idx), [amount.ok, lv.ok, wisdom.ok], lv.ok)}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 5 }}>{time.desc}</div>
          </div>

          {/* Element 3: Wisdom */}
          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.28)', borderRadius: 12, padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>③ 资金背后的智慧 {wisdom.ok ? '✅' : '❌'}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                {WISDOM_LEVELS.map((lv, idx) => (
                  <button
                    key={lv.label}
                    type="button"
                    className="btn btn-sm"
                    style={{
                      background: wisdomIdx === idx ? (lv.ok ? 'var(--green-soft)' : 'var(--red-soft)') : undefined,
                      borderColor: wisdomIdx === idx ? (lv.ok ? 'var(--green)' : 'var(--red)') : undefined,
                    }}
                    onClick={() => updateAndPlay(() => setWisdomIdx(idx), [amount.ok, time.ok, lv.ok], lv.ok)}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 5 }}>{wisdom.desc}</div>
          </div>
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {isRealCapital ? (
            <>
              <strong>有效资本 = 够用的金额 × 足够长的时限 × 背后的智慧。</strong>
              <br />
              好消息是：普通人完全可以按 3 个步骤，一步步循环突破！
            </>
          ) : !amount.ok && time.ok && wisdom.ok ? (
            <>
              时限和智慧都已就位，但 <strong>¥100 本金实在太小，就算翻倍也改变不了生活。</strong>
              <br />
              点一下「¥5,000+」，亲手把最后一块砖搭上去！
            </>
          ) : (
            <>
              哪怕现在给你 <strong>10 个亿</strong>，缺了时限或智慧，它依然只是一堆砖头。
              <br />
              试试亲手把上面的 <strong>三个要素</strong> 全都点亮！
            </>
          )}
        </p>

        <div className="action-row">
          <button
            type="button"
            className={`btn ${isRealCapital ? 'btn-green' : 'btn-primary'}`}
            onClick={() => {
              sound.playPop(1.0);
              onNext();
            }}
          >
            {isRealCapital ? '太棒了！进入突破一：打破金额陷阱 →' : '跳过，直接看突破一 →'}
          </button>
        </div>
      </div>
    </div>
  );
}
