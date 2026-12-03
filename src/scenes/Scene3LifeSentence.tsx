import { useState } from 'react';
import { Character, type CharMood } from '../components/Characters';
import { CoinBurst } from '../components/CoinBurst';
import { sound } from '../utils/sound';

type MindsetMode = 'forced-2y' | 'life-sentence';

interface StepInfo {
  label: string;
  price: number;
  weather: 'sunny' | 'storm' | 'recover';
  marketText: string;
}

const STEPS: StepInfo[] = [
  { label: '第 1 个月 · 起步', price: 1.0, weather: 'sunny', marketText: '你把一笔钱投入市场，起初一切风平浪静。' },
  { label: '第 10 个月 · 暴跌 -35%', price: 0.65, weather: 'storm', marketText: '市场突遇大跌！账面缩水 35%，群里都在喊“快跑”！' },
  { label: '第 24 个月 · 反弹 +35%', price: 1.35, weather: 'recover', marketText: '两年过去，市场走出低谷，账面比最初涨了 +35%！' },
];

interface Scene3Props {
  onNext: () => void;
}

export function Scene3LifeSentence({ onNext }: Scene3Props) {
  const [mode, setMode] = useState<MindsetMode>('forced-2y');
  const [stepIdx, setStepIdx] = useState(0);
  const [panicSold, setPanicSold] = useState(false);
  const [voluntaryEnd, setVoluntaryEnd] = useState(false);
  const [triedBoth, setTriedBoth] = useState<MindsetMode[]>(['forced-2y']);
  const [shake, setShake] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstDir, setBurstDir] = useState<'gain' | 'loss'>('gain');

  const step = STEPS[stepIdx];
  const isLife = mode === 'life-sentence';

  /** Preserve current month when toggling modes so users can A/B compare at the exact same crash moment! */
  const switchMode = (next: MindsetMode) => {
    if (next === 'life-sentence') {
      sound.playMarimba(523.25);
    } else {
      sound.playPop(0.9);
    }
    setMode(next);
    setPanicSold(false);
    setVoluntaryEnd(false);
    setTriedBoth((prev) => (prev.includes(next) ? prev : [...prev, next]));
  };

  const handleReset = () => {
    sound.playPop(1.0);
    setStepIdx(0);
    setPanicSold(false);
    setVoluntaryEnd(false);
  };

  const handleAdvance = () => {
    const next = stepIdx + 1;
    if (next >= STEPS.length) return;
    setStepIdx(next);

    if (STEPS[next].weather === 'storm') {
      sound.playThud(1.0);
      if (!isLife) {
        setShake(true);
        window.setTimeout(() => setShake(false), 420);
      }
      setBurstDir('loss');
      setBurstKey((k) => k + 1);
    } else if (STEPS[next].weather === 'recover') {
      if (!panicSold) {
        sound.playChord([523.25, 659.25, 783.99], 55);
        setBurstDir('gain');
        setBurstKey((k) => k + 1);
      } else {
        sound.playPop(1.0);
      }
    }
  };

  const handlePanicSell = () => {
    sound.playThud(1.2);
    setPanicSold(true);
    setShake(true);
    window.setTimeout(() => setShake(false), 420);
    setBurstDir('loss');
    setBurstKey((k) => k + 1);
  };

  const handleVoluntaryEnd = () => {
    sound.playChord([523.25, 659.25, 783.99], 55);
    setVoluntaryEnd(true);
    setBurstDir('gain');
    setBurstKey((k) => k + 1);
  };

  const brainModeLabel = (() => {
    if (panicSold) return '崩溃割肉模式';
    if (isLife) return '长期从容思考模式';
    if (stepIdx === 0) return '隐隐不安 · 盯盘模式';
    if (stepIdx === 1) return '短视恐慌模式';
    return '劫后余生 · 侥幸模式';
  })();

  const brainThought = (() => {
    if (panicSold) {
      return '“受不了了！趁还没亏光赶紧卖掉，以后再也不碰了……”';
    }
    if (stepIdx === 0) {
      return isLife
        ? '“这笔钱就算放一辈子也不影响生活，判它无期徒刑！安心研究未来。”'
        : '“这笔钱 2 年后就得拿出来用，千万别跌啊，每天都得瞄两眼行情……”';
    }
    if (stepIdx === 1) {
      return isLife
        ? '“跌 35% 了？生活质量完全不受影响。正好冷静看看好公司是不是打折了。”'
        : '“天塌了！！再过 14 个月就要用钱，涨不回来怎么办？！心率飙升！”';
    }
    if (voluntaryEnd) {
      return '“我可以放一辈子，但今天我主动选择结束它的刑期——全程心平气和！”';
    }
    return isLife
      ? '“涨回来了！因为没有期限绑架，这两年我的大脑一直在从容思考未来。”'
      : '“呼……勉强熬到第 2 年到期取出来了，但这 2 年每天都在焦虑侥幸里度过。”';
  })();

  const lifeQuality = isLife ? 98 : panicSold || stepIdx === 1 ? 34 : stepIdx === 0 ? 85 : 70;

  const lifeLabel = isLife
    ? '几乎不受影响（少了这笔钱照样好好生活）'
    : lifeQuality <= 40
      ? '被暴跌绑架，吃睡不宁'
      : lifeQuality >= 80
        ? '表面平静，心里暗暗挂着倒计时'
        : '一路提心吊胆，总算熬到到期';

  const charMood: CharMood = (() => {
    if (panicSold) return 'panic';
    if (stepIdx === 0) return isLife ? 'idle' : 'sweat';
    if (stepIdx === 1) return isLife ? 'shield' : 'panic';
    return isLife ? 'happy' : 'sweat';
  })();

  return (
    <div>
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
              fontSize: 13,
              fontWeight: 900,
              padding: '3px 10px',
              background: step.weather === 'storm' ? 'var(--red-soft)' : 'var(--paper)',
              color: step.weather === 'storm' ? 'var(--red)' : 'var(--ink)',
              border: `1.5px solid ${step.weather === 'storm' ? 'var(--red)' : 'var(--ink-border)'}`,
              borderRadius: 999,
            }}
          >
            {step.label}
          </span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 900,
              color: panicSold || step.price < 1 ? 'var(--red)' : 'var(--green)',
            }}
          >
            {panicSold
              ? '已割肉锁定：-35%'
              : `账面净值：${step.price === 1 ? '100%（初始）' : step.price < 1 ? '65%（-35%）' : '135%（+35%）'}`}
          </span>
        </div>

        {/* Character + Brain Thought Bubble */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            padding: '8px 0 12px',
          }}
        >
          <div className="speech-bubble" style={{ maxWidth: 520, textAlign: 'center', fontSize: 14 }}>
            <span
              style={{
                fontSize: 12,
                color: isLife ? 'var(--green)' : stepIdx === 0 ? 'var(--amber)' : 'var(--red)',
                display: 'block',
                marginBottom: 2,
              }}
            >
              🧠 此时你的大脑状态：{brainModeLabel}
            </span>
            {brainThought}
          </div>

          <Character id={isLife ? 'turtle' : 'spark'} mood={charMood} size={106} />

          {panicSold && <span className="stamp-badge stamp-red">😱 扛不住了 · 割在地板上</span>}
          {voluntaryEnd && <span className="stamp-badge stamp-green">✋ 主动结束刑期 · 从容离场</span>}
        </div>

        {/* Life quality meter */}
        <div style={{ maxWidth: 440, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, marginBottom: 4 }}>
            <span>生活质量条：{lifeLabel}</span>
            <span>{lifeQuality}%</span>
          </div>
          <div style={{ width: '100%', height: 11, background: 'var(--paper-tint)', border: '2px solid var(--ink-border)', borderRadius: 999, overflow: 'hidden' }}>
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

      {/* Narrative + Actions */}
      <div className="narrative-deck">
        <p className="subtitle-text">
          {stepIdx === 2 && !panicSold ? (
            <>
              <strong>同样是在第 2 年结束：</strong>「可以放一辈子、但我主动选第 2 年卖」与「被迫只能放 2 年」，
              <br />
              大脑工作方式天差地别——<strong>当然，前提是标的本身经得起时间检验</strong>（下一幕聊智慧）。
            </>
          ) : panicSold ? (
            <>
              <strong>大多数人亏钱，不是因为钱太少，而是因为时限太随意。</strong>
              <br />
              点上面切换「🍵 判“无期徒刑”」，看看同一场暴跌下的天壤之别！
            </>
          ) : stepIdx === 1 ? (
            <>
              <strong>{step.marketText}</strong>
              <br />
              试试直接点顶部切换两种心态对比反差，再做出你的选择：
            </>
          ) : (
            <>
              <strong>{step.marketText}</strong>
              <br />
              同样是一笔钱，看看「限期 2 年」和「判无期徒刑」两种心态，走过同样的 2 年有什么不同：
            </>
          )}
        </p>

        <div className="action-row">
          {stepIdx === 0 && (
            <button type="button" className="btn btn-primary" onClick={handleAdvance}>
              ▶ 进入第 10 个月（暴跌测试）
            </button>
          )}

          {stepIdx === 1 && !panicSold && (
            <>
              <button type="button" className="btn btn-green" onClick={handleAdvance}>
                {isLife ? '☂️ 撑伞喝茶，拿住到第 2 年' : '😰 咬牙硬扛到第 2 年'}
              </button>
              <button type="button" className="btn btn-panic" onClick={handlePanicSell}>
                🚨 暴跌 35%！扛不住了，我要卖出！
              </button>
            </>
          )}

          {panicSold && (
            <button type="button" className="btn btn-green" onClick={() => switchMode('life-sentence')}>
              🍵 同一暴跌瞬间，切「判无期徒刑」看看！
            </button>
          )}

          {stepIdx === 2 && !panicSold && (
            <>
              {isLife && !voluntaryEnd && (
                <button type="button" className="btn" onClick={handleVoluntaryEnd}>
                  ✋ 主动选择在第 2 年结束“刑期”
                </button>
              )}
              {!isLife ? (
                <button type="button" className="btn btn-green" onClick={() => switchMode('life-sentence')}>
                  🍵 切换「判无期徒刑」对比大脑状态！
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    sound.playPop(1.0);
                    onNext();
                  }}
                >
                  进入突破三：智慧成长 & 为什么别借钱投资 →
                </button>
              )}
              <button type="button" className="btn btn-sm" onClick={handleReset}>
                🔄 重走一遍
              </button>
            </>
          )}

          {triedBoth.length >= 2 && stepIdx < 2 && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                sound.playPop(1.0);
                onNext();
              }}
            >
              直接去突破三 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
