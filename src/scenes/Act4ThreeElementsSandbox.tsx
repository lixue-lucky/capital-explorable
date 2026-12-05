import { useState } from 'react';
import { Character } from '../components/Characters.tsx';
import { CoinBurst } from '../components/CoinBurst.tsx';
import { CornerstoneBar } from '../components/CornerstoneBar.tsx';
import {
  AMOUNT_OPTIONS,
  evaluateThreeElements,
  TIME_OPTIONS,
  WISDOM_OPTIONS,
  type AmountTierId,
  type TimeTierId,
  type WisdomTierId,
} from '../engine/capitalModel.ts';
import { useSession } from '../state/sessionStore.tsx';
import { sound } from '../utils/sound.ts';

interface Act4Props {
  onNext: () => void;
}

export function Act4ThreeElementsSandbox({ onNext }: Act4Props) {
  const { unlockStone } = useSession();

  // Classic counterintuitive opening: ¥1 Billion + only 1 month + blind -> still loose bricks!
  const [amountId, setAmountId] = useState<AmountTierId>('huge-1b');
  const [timeId, setTimeId] = useState<TimeTierId>('1m');
  const [wisdomId, setWisdomId] = useState<WisdomTierId>('blind');
  const [hasBuiltHouse, setHasBuiltHouse] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const verdict = evaluateThreeElements(amountId, timeId, wisdomId);

  const applyChange = (
    nextAmount: AmountTierId,
    nextTime: TimeTierId,
    nextWisdom: WisdomTierId
  ) => {
    const nextVerdict = evaluateThreeElements(nextAmount, nextTime, nextWisdom);
    setAmountId(nextAmount);
    setTimeId(nextTime);
    setWisdomId(nextWisdom);

    if (nextAmount === 'borrowed') {
      sound.playThud(1.1);
      return;
    }

    if (nextVerdict.isEffectiveCapital) {
      if (!verdict.isEffectiveCapital) {
        sound.playChord([523.25, 659.25, 783.99, 1046.5], 55, 80);
        setBurstKey((k) => k + 1);
      } else {
        sound.playMarimba(783.99);
      }
      setHasBuiltHouse(true);
      unlockStone(0);
      unlockStone(1);
      unlockStone(2);
    } else if (nextVerdict.litCount > verdict.litCount) {
      const scale = [523.25, 659.25, 783.99];
      sound.playMarimba(scale[Math.max(0, nextVerdict.litCount - 1)]);
    } else {
      sound.playPop(0.85);
    }
  };

  return (
    <div>
      <CornerstoneBar />

      <div className={`stage-canvas ${verdict.isEffectiveCapital ? 'weather-sunny' : ''}`}>
        <CoinBurst burstKey={burstKey} count={7} />

        {/* Expressive Bricks-vs-House visual stage restored from v2.1 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(12px, 4vw, 28px)',
            flexWrap: 'wrap',
            marginBottom: 14,
          }}
        >
          <svg viewBox="0 0 210 124" width="182" height="108" aria-label="砖头与资本房子状态">
            <line x1="12" y1="110" x2="198" y2="110" stroke="#2B2826" strokeWidth="2.5" strokeLinecap="round" />

            {!verdict.isEffectiveCapital ? (
              <g>
                <rect x="34" y="88" width="40" height="20" rx="3" fill="#FEF4E2" stroke="#2B2826" strokeWidth="2.2" />
                <rect
                  x="82"
                  y="90"
                  width="40"
                  height="20"
                  rx="3"
                  fill="#FDECEA"
                  stroke="#2B2826"
                  strokeWidth="2.2"
                  transform="rotate(-4 102 100)"
                />
                <rect
                  x="130"
                  y="88"
                  width="40"
                  height="20"
                  rx="3"
                  fill="#E9F1F8"
                  stroke="#2B2826"
                  strokeWidth="2.2"
                  transform="rotate(6 150 98)"
                />
                {verdict.litCount >= 1 && (
                  <rect
                    x="58"
                    y="66"
                    width="40"
                    height="20"
                    rx="3"
                    fill="#FEF4E2"
                    stroke="#2B2826"
                    strokeWidth="2.2"
                    transform="rotate(3 78 76)"
                  />
                )}
                {verdict.litCount >= 2 && (
                  <rect
                    x="106"
                    y="66"
                    width="40"
                    height="20"
                    rx="3"
                    fill="#E6F4EC"
                    stroke="#2B2826"
                    strokeWidth="2.2"
                    transform="rotate(-5 126 76)"
                  />
                )}
                <text x="105" y="34" fontSize="13" fontWeight="900" textAnchor="middle" fill="#645D56">
                  {amountId === 'borrowed' ? '借钱连地基都是塌的 (0/3)' : `还只是一堆松散的钱 (${verdict.litCount}/3)`}
                </text>
              </g>
            ) : (
              <g>
                <polygon
                  points="36,54 105,14 174,54"
                  fill="#E09124"
                  stroke="#2B2826"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <rect x="48" y="54" width="114" height="56" fill="#E6F4EC" stroke="#2B2826" strokeWidth="2.8" />
                <rect x="92" y="74" width="26" height="36" rx="4" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2.2" />
                <circle cx="112" cy="93" r="2.2" fill="#2B2826" />
                <circle cx="105" cy="38" r="10" fill="#FFFDF8" stroke="#2B2826" strokeWidth="2" />
                <text x="105" y="43" fontSize="12" fontWeight="900" textAnchor="middle" fill="#2E8B57">
                  ¥
                </text>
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
            <Character
              id={amountId === 'borrowed' ? 'muscle' : verdict.isEffectiveCapital ? 'turtle' : 'hero'}
              mood={amountId === 'borrowed' ? 'busted' : verdict.isEffectiveCapital ? 'happy' : 'sweat'}
              size={78}
            />
            <div style={{ marginTop: 4 }}>
              <span
                className={`stamp-badge ${
                  verdict.isEffectiveCapital ? 'stamp-green' : amountId === 'borrowed' ? 'stamp-red' : 'stamp-amber'
                }`}
                style={{ fontSize: 12.5 }}
              >
                {verdict.isEffectiveCapital
                  ? '✅ 有效资本已点亮！'
                  : amountId === 'borrowed'
                    ? '💥 借钱三项全灭'
                    : '🧱 还只是一堆砖头'}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Clean Element Switches */}
        <div style={{ display: 'grid', gap: 9 }}>
          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '9px 11px' }}>
            <div style={{ fontSize: 12.5, fontWeight: 900, marginBottom: 5 }}>
              ① 资金的金额大小 {verdict.amountOk ? '✅' : '❌'}
            </div>
            <div className="seg-pills">
              {AMOUNT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-pill ${amountId === opt.id ? (opt.ok ? 'is-ok' : 'is-bad') : ''}`}
                  onClick={() => applyChange(opt.id, timeId, wisdomId)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '9px 11px' }}>
            <div style={{ fontSize: 12.5, fontWeight: 900, marginBottom: 5 }}>
              ② 资金的使用时限 {verdict.timeOk ? '✅' : '❌'}
            </div>
            <div className="seg-pills">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-pill ${
                    timeId === opt.id ? (opt.ok && amountId !== 'borrowed' ? 'is-ok' : 'is-bad') : ''
                  }`}
                  onClick={() => applyChange(amountId, opt.id, wisdomId)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--paper)', border: '1.5px solid rgba(43,40,38,0.25)', borderRadius: 12, padding: '9px 11px' }}>
            <div style={{ fontSize: 12.5, fontWeight: 900, marginBottom: 5 }}>
              ③ 资金背后的智慧 {verdict.wisdomOk ? '✅' : '❌'}
            </div>
            <div className="seg-pills">
              {WISDOM_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-pill ${
                    wisdomId === opt.id ? (opt.ok && amountId !== 'borrowed' ? 'is-ok' : 'is-bad') : ''
                  }`}
                  onClick={() => applyChange(amountId, timeId, opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {verdict.isEffectiveCapital ? (
            <>
              <strong>有效资本 = 够用的金额 × 足够长的时限 × 背后的智慧。</strong>
              <br />
              哪怕只有几千块闲钱，只要后两条就位，今天你的钱就已经是一座小房子了！
            </>
          ) : (
            <>
              <strong>{verdict.headline}</strong>
              <br />
              {verdict.explanation}
            </>
          )}
        </p>

        <div className="action-row">
          {hasBuiltHouse ? (
            <button
              type="button"
              className="btn btn-green"
              onClick={() => {
                sound.playPop(1.05);
                onNext();
              }}
            >
              最后一幕：写下我的行动单 →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
