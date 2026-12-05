import { useState } from 'react';
import { Character, type CharMood } from '../components/Characters.tsx';
import { CoinBurst } from '../components/CoinBurst.tsx';
import { CornerstoneBar } from '../components/CornerstoneBar.tsx';
import { LIFE_SENTENCE_STEPS, type MindsetMode } from '../engine/capitalModel.ts';
import { useSession } from '../state/sessionStore.tsx';
import { sound } from '../utils/sound.ts';

interface Act2Props {
  onNext: () => void;
}

export function Act2LifeSentence({ onNext }: Act2Props) {
  const { recordPanicSell, unlockStone } = useSession();

  const [mode, setMode] = useState<MindsetMode>('forced-2y');
  const [stepIdx, setStepIdx] = useState<0 | 1 | 2>(0);
  const [panicSold, setPanicSold] = useState(false);
  const [voluntaryEnd, setVoluntaryEnd] = useState(false);
  const [triedBoth, setTriedBoth] = useState<MindsetMode[]>(['forced-2y']);
  const [shake, setShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstDir, setBurstDir] = useState<'gain' | 'loss'>('gain');

  const step = LIFE_SENTENCE_STEPS[stepIdx];
  const isLife = mode === 'life-sentence';
  const experiencedBoth = triedBoth.length === 2;

  const switchMode = (next: MindsetMode) => {
    if (next === 'life-sentence') {
      sound.playMarimba(659.25);
    } else {
      sound.playPop(0.9);
    }
    const nextTried = triedBoth.includes(next) ? triedBoth : [...triedBoth, next];
    setMode(next);
    setPanicSold(false);
    setVoluntaryEnd(false);
    setTriedBoth(nextTried);
    if (nextTried.length === 2 && stepIdx >= 1) {
      unlockStone(1);
    }
  };

  const handleAdvance = () => {
    if (stepIdx >= 2) return;
    const next = (stepIdx + 1) as 0 | 1 | 2;
    setStepIdx(next);
    if (triedBoth.length === 2 && next >= 1) {
      unlockStone(1);
    }

    if (LIFE_SENTENCE_STEPS[next].weather === 'storm') {
      sound.playThud(1.0);
      if (!isLife) {
        setShake(true);
        window.setTimeout(() => setShake(false), 420);
      }
      setBurstDir('loss');
      setBurstKey((k) => k + 1);
    } else {
      sound.playChord([523.25, 659.25, 783.99], 55);
      setBurstDir('gain');
      setBurstKey((k) => k + 1);
      if (isLife) unlockStone(1);
    }
  };

  const handlePanicSell = () => {
    sound.playThud(1.25);
    recordPanicSell();
    setShake(true);
    window.setTimeout(() => setShake(false), 420);
    setPanicSold(true);
    setBurstDir('loss');
    setBurstKey((k) => k + 1);
  };

  const handleVoluntaryEnd = () => {
    sound.playChord([523.25, 659.25, 783.99, 1046.5], 50);
    setVoluntaryEnd(true);
    unlockStone(1);
    setBurstDir('gain');
    setBurstKey((k) => k + 1);
  };

  const handleReset = () => {
    sound.playPop(1.0);
    setStepIdx(0);
    setPanicSold(false);
    setVoluntaryEnd(false);
  };

  const charMood: CharMood = (() => {
    if (panicSold) return 'busted';
    if (stepIdx === 0) return isLife ? 'idle' : 'sweat';
    if (stepIdx === 1) return isLife ? 'shield' : 'panic';
    return isLife ? 'happy' : 'sweat';
  })();

  const brainModeLabel = isLife ? '从容思考模式' : '倒计时焦虑模式';
  const brainThought = (() => {
    if (panicSold) {
      return '“完了！过阵子就要用这笔钱，再跌全完了，先割肉逃命吧！”（把浮亏变成了真亏损）';
    }
    if (voluntaryEnd) {
      return '“虽然当初给它判了无期徒刑，但现在第 2 年遇到了更好的安排，我从容主动提前取出来！”';
    }
    if (isLife) {
      if (stepIdx === 0) return '“这笔闲钱已经判了无期徒刑，涨跌不影响吃饭睡觉，安心把精力放在工作和成长上。”';
      if (stepIdx === 1) return '“外头跌得挺凶？没关系，撑把小伞喝口热茶，好资产跌下来反而是打折。”';
      return '“不知不觉两年过去涨了 +35%，全程没失过一次眠。”';
    }
    if (stepIdx === 0) return '“这笔钱最多只能放 2 年，到时候必须拿出来用……千万别跌啊！”';
    if (stepIdx === 1) return '“天塌了！账面缩水 35%，离用钱的日子越来越近，每天盯盘手都在发抖！”';
    return '“总算熬回来了，可这两年天天提心吊胆，差点就在最底下割肉了……”';
  })();

  const lifeQuality = panicSold ? 20 : isLife ? (stepIdx === 1 ? 88 : 95) : stepIdx === 1 ? 25 : 55;
  const lifeLabel =
    lifeQuality >= 85 ? '吃嘛嘛香，安心工作' : lifeQuality >= 50 ? '天天挂念，隐隐不安' : '夜不能寐，心态崩溃';

  return (
    <div>
      <CornerstoneBar />

      {/* Mode Switcher: keeps current month for instant A/B comparison */}
      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: !isLife ? 'var(--red-soft)' : undefined,
            borderColor: !isLife ? 'var(--red)' : undefined,
          }}
          onClick={() => switchMode('forced-2y')}
        >
          ⏰ 只能放 2 年（很想要却不能够）
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: isLife ? 'var(--green-soft)' : undefined,
            borderColor: isLife ? 'var(--green)' : undefined,
          }}
          onClick={() => switchMode('life-sentence')}
        >
          🍵 判“无期徒刑”（可以却不一定要）
        </button>
      </div>

      <div
        className={`stage-canvas ${step.weather === 'storm' ? 'weather-storm' : 'weather-sunny'} ${
          shake ? 'shake' : ''
        }`}
      >
        <CoinBurst burstKey={burstKey} direction={burstDir} count={6} />

        {/* Step header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span
            style={{
              fontSize: 12.5,
              fontWeight: 900,
              padding: '3px 10px',
              background: step.weather === 'storm' ? 'var(--red-soft)' : 'var(--paper)',
              color: step.weather === 'storm' ? 'var(--red)' : 'var(--ink)',
              border: `1.5px solid ${step.weather === 'storm' ? 'var(--red)' : 'var(--ink-border)'}`,
              borderRadius: 999,
            }}
          >
            {step.monthLabel}
          </span>
          <span
            className="tabular-nums"
            style={{
              fontSize: 14.5,
              fontWeight: 900,
              color: panicSold || step.price < 1 ? 'var(--red)' : 'var(--green)',
            }}
          >
            {panicSold
              ? '已割肉锁定：-35%'
              : `账面净值：${step.price === 1 ? '100%（刚起步）' : step.price < 1 ? '65%（-35%）' : '135%（+35%）'}`}
          </span>
        </div>

        {/* Expressive Speech Bubble + Big Bean Character */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            padding: '4px 0 10px',
          }}
        >
          <div className="speech-bubble" style={{ maxWidth: 500, textAlign: 'center', fontSize: 13.5 }}>
            <span
              style={{
                fontSize: 11.5,
                color: isLife ? 'var(--green)' : stepIdx === 0 ? 'var(--amber)' : 'var(--red)',
                display: 'block',
                marginBottom: 2,
              }}
            >
              🧠 此时你的大脑：{brainModeLabel}
            </span>
            {brainThought}
          </div>

          <Character id={isLife ? 'turtle' : 'spark'} mood={charMood} size={96} />

          {panicSold && <span className="stamp-badge stamp-red">😱 扛不住了 · 割在地板上</span>}
          {voluntaryEnd && <span className="stamp-badge stamp-green">✋ 主动结束刑期 · 从容离场</span>}

          {/* Stage-interior panic temptation (keeps bottom .action-row strictly <= 1 solid button!) */}
          {stepIdx === 1 && !panicSold && !isLife && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ borderColor: 'var(--red)', color: 'var(--red)', background: 'var(--red-soft)' }}
              onClick={handlePanicSell}
            >
              🚨 暴跌 35%！扛不住了，我要卖出！
            </button>
          )}
        </div>

        {/* Life quality meter */}
        <div style={{ maxWidth: 440, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
            <span>生活质量条：{lifeLabel}</span>
            <span className="tabular-nums">{lifeQuality}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 10,
              background: 'var(--paper-tint)',
              border: '2px solid var(--ink-border)',
              borderRadius: 999,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${lifeQuality}%`,
                height: '100%',
                background: lifeQuality >= 80 ? 'var(--green)' : lifeQuality >= 50 ? 'var(--amber)' : 'var(--red)',
                transition: 'width 0.3s ease, background 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      <div className="narrative-deck">
        <p className="subtitle-text">
          {stepIdx === 2 && !panicSold ? (
            <>
              <strong>同样是在第 2 年取出：</strong>「可以放一辈子、但我主动选第 2 年卖」与「被迫只能放 2 年」，
              <br />
              你的大脑工作方式天差地别——而<strong>使用时限，是你今天一念之间就能自己改判的！</strong>
            </>
          ) : panicSold ? (
            <>
              <strong>大多数人拿不住，不是因为钱太少，而是因为进场前没给钱判够刑期。</strong>
              <br />
              点顶部切换<strong>「🍵 判“无期徒刑”」</strong>，看看同一场大跌下的反差！
            </>
          ) : (
            <>
              <strong>{step.marketText}</strong>
              <br />
              你可以随时点顶部切换两种心态，看看<strong>同一个瞬间的大脑变化</strong>。
            </>
          )}
        </p>

        <div className="action-row">
          {stepIdx === 0 && (
            <button type="button" className="btn btn-primary" onClick={handleAdvance}>
              ▶ 进入第 10 个月（突遇大跌）
            </button>
          )}

          {stepIdx === 1 && !panicSold && (
            <button type="button" className="btn btn-primary" onClick={handleAdvance}>
              {isLife ? '☂️ 撑伞喝茶，走到第 2 年' : '😰 咬牙硬扛到第 2 年'}
            </button>
          )}

          {stepIdx === 1 && panicSold && (
            <button type="button" className="btn btn-green" onClick={() => switchMode('life-sentence')}>
              🍵 同一暴跌瞬间，切「判无期徒刑」看看！
            </button>
          )}

          {stepIdx === 2 && !panicSold && (
            <>
              {isLife && !voluntaryEnd && (
                <button type="button" className="btn btn-sm" onClick={handleVoluntaryEnd}>
                  ✋ 主动在第 2 年结束“刑期”
                </button>
              )}
              {!experiencedBoth ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => switchMode(isLife ? 'forced-2y' : 'life-sentence')}
                >
                  🔄 切换「{isLife ? '只能放 2 年' : '判无期徒刑'}」对比大脑状态 →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    unlockStone(1);
                    sound.playPop(1.05);
                    onNext();
                  }}
                >
                  进入突破三：实战长跑与借钱红线 →
                </button>
              )}
            </>
          )}

          {stepIdx > 0 && (
            <button type="button" className="btn btn-sm" onClick={handleReset}>
              ↺ 重走一遍
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
