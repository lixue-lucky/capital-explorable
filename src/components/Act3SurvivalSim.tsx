import { useEffect, useMemo, useRef, useState } from 'react';
import { BAD_ASSET_SERIES, MARKET_SCENARIOS, type UniverseId } from '../data/markets';
import { sound } from '../utils/sound';

type FundMode = 'urgent' | 'leverage' | 'patient';
type AssetQuality = 'good' | 'bad';
export type EndingId = 'deadline' | 'margin-call' | 'bad-soil' | 'panic-sell' | 'survived';

interface EndingMeta {
  id: EndingId;
  stamp: string;
  tone: 'red' | 'green' | 'amber';
  title: string;
  desc: string;
}

const ENDINGS: Record<EndingId, EndingMeta> = {
  deadline: {
    id: 'deadline',
    stamp: '倒在黎明前',
    tone: 'red',
    title: '到期必须用钱 → 被迫割肉出局',
    desc: '第 18 个月首付/学费截止日撞上市场低谷，你被迫按当时地板价清仓。灰虚线是后面 8 年的行情——哪怕市场涨回来，也和你无关了。',
  },
  'margin-call': {
    id: 'margin-call',
    stamp: '跌破 130% 强平',
    tone: 'red',
    title: '维持担保比例跌破 130% → 触发强制平仓',
    desc: '2 倍融资杠杆下，加上年化 7.5% 的借钱利息，资产只要回撤三成多就会击穿 130% 平仓线。标的长期翻倍，但杠杆撑不到那天。',
  },
  'bad-soil': {
    id: 'bad-soil',
    stamp: '种子种错了土',
    tone: 'amber',
    title: '长期持有 ≠ 稳赚，烂资产死扛一样缩水',
    desc: '你熬完了整整 10 年，没有被情绪或期限打败，但买的是持续衰退的单一差标的。长期闲钱是必要条件，选对好资产/做好分散同样关键。',
  },
  'panic-sell': {
    id: 'panic-sell',
    stamp: '心态崩溃·割在地板上',
    tone: 'red',
    title: '你在大跌时亲手按下了红色卖出键！',
    desc: '没有到期红线，也没有券商强平，真正把你踢出局的是屏幕暴跌时的恐惧。看看后面的灰色虚线——这大概是最贵的一次手抖。',
  },
  survived: {
    id: 'survived',
    stamp: '扛过风暴的复利',
    tone: 'green',
    title: '长期闲钱 + 优质资产 + 管住双手 = 真正的资本',
    desc: '中途经历了两次吓人的回撤，但因为这笔钱不影响今天吃晚饭、也没加杠杆，你稳稳扛过低谷，让复利把时间变成了朋友。',
  },
};

const INITIAL_EQUITY = 100000;
const LEVERAGE_BORROW = 100000;
const MARGIN_ANNUAL_RATE = 0.075;
const URGENT_DEADLINE_MONTH = 18;
const MARGIN_CALL_RATIO = 1.3; // 130%

export function Act3SurvivalSim() {
  const [universeId, setUniverseId] = useState<UniverseId>('classic');
  const [fundMode, setFundMode] = useState<FundMode>('urgent');
  const [assetQuality, setAssetQuality] = useState<AssetQuality>('good');

  const [month, setMonth] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [exitMonth, setExitMonth] = useState<number | null>(null);
  const [exitEquity, setExitEquity] = useState<number | null>(null);
  const [activeEnding, setActiveEnding] = useState<EndingId | null>(null);
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>([]);
  const [cardShake, setCardShake] = useState(false);

  const warnedRef = useRef(false);

  const scenario = useMemo(
    () => MARKET_SCENARIOS.find((s) => s.id === universeId) ?? MARKET_SCENARIOS[0],
    [universeId]
  );

  const priceSeries = assetQuality === 'good' ? scenario.goodSeries : BAD_ASSET_SERIES;

  // Compute equity & maintenance margin ratio for a given month if still invested
  const computeSnapshot = (m: number) => {
    const price = priceSeries[m];
    if (fundMode === 'leverage') {
      const grossAsset = (INITIAL_EQUITY + LEVERAGE_BORROW) * price;
      const debt = LEVERAGE_BORROW * (1 + MARGIN_ANNUAL_RATE * (m / 12));
      const equity = Math.max(0, grossAsset - debt);
      const marginRatio = grossAsset / debt; // e.g., 2.0 = 200%
      return { equity, marginRatio, price };
    }
    const equity = INITIAL_EQUITY * price;
    return { equity, marginRatio: null as number | null, price };
  };

  // Peak price up to current month (for drawdown detection)
  const peakPriceSoFar = useMemo(() => {
    let peak = 1;
    for (let i = 0; i <= month; i++) {
      if (priceSeries[i] > peak) peak = priceSeries[i];
    }
    return peak;
  }, [month, priceSeries]);

  const currentSnap = computeSnapshot(month);
  const displayedEquity = exitEquity !== null ? exitEquity : currentSnap.equity;
  const returnPct = ((displayedEquity - INITIAL_EQUITY) / INITIAL_EQUITY) * 100;
  const drawdownFromPeakPct = ((currentSnap.price - peakPriceSoFar) / peakPriceSoFar) * 100;

  // Show tempting red panic-sell button during severe drawdown while still in market
  const showPanicButton =
    isRunning &&
    exitMonth === null &&
    month >= 6 &&
    (drawdownFromPeakPct <= -20 || returnPct <= -18);

  useEffect(() => {
    if (showPanicButton && !warnedRef.current) {
      warnedRef.current = true;
      sound.playWarning();
    }
    if (!showPanicButton) {
      warnedRef.current = false;
    }
  }, [showPanicButton]);

  const triggerEnding = (ending: EndingId, m: number, lockedEquity: number) => {
    setActiveEnding(ending);
    setUnlockedEndings((prev) => (prev.includes(ending) ? prev : [...prev, ending]));
    if (ending !== 'survived' && ending !== 'bad-soil') {
      setExitMonth(m);
      setExitEquity(lockedEquity);
      setCardShake(true);
      setTimeout(() => setCardShake(false), 450);
    }
    const tone = ENDINGS[ending].tone;
    sound.playStamp(tone === 'green' ? 'good' : tone === 'red' ? 'bad' : 'warn');
  };

  const resetSim = () => {
    setIsRunning(false);
    setMonth(0);
    setExitMonth(null);
    setExitEquity(null);
    setActiveEnding(null);
    warnedRef.current = false;
  };

  const handleStart = () => {
    sound.playClick();
    if (month >= 120 || activeEnding !== null) {
      resetSim();
      setTimeout(() => setIsRunning(true), 20);
    } else {
      setIsRunning((r) => !r);
    }
  };

  const handlePanicSell = () => {
    if (exitMonth !== null) return;
    triggerEnding('panic-sell', month, currentSnap.equity);
    // Keep simulation running in grey ghost line so player sees what they missed!
  };

  // Pure time ticker
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setMonth((prev) => (prev >= 120 ? 120 : prev + 1));
    }, 85);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  // Evaluate automatic market rules cleanly whenever month advances
  useEffect(() => {
    if (!isRunning || month === 0) return;

    if (exitMonth === null) {
      const snap = computeSnapshot(month);

      // 1) Urgent deadline hit at month 18
      if (fundMode === 'urgent' && month === URGENT_DEADLINE_MONTH) {
        if (snap.equity < INITIAL_EQUITY) {
          triggerEnding('deadline', month, snap.equity);
        } else {
          setExitMonth(month);
          setExitEquity(snap.equity);
          sound.playStamp('warn');
        }
      } else if (
        // 2) 2x leverage margin call <= 130%
        fundMode === 'leverage' &&
        snap.marginRatio !== null &&
        snap.marginRatio <= MARGIN_CALL_RATIO
      ) {
        triggerEnding('margin-call', month, snap.equity);
      } else if (month >= 120) {
        // 3) Reached month 120 still invested
        setIsRunning(false);
        if (assetQuality === 'bad') {
          triggerEnding('bad-soil', month, snap.equity);
        } else {
          triggerEnding('survived', month, snap.equity);
        }
      }
    } else if (month >= 120) {
      setIsRunning(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, isRunning]);

  // Life quality meter (0..100)
  const lifeMeter = useMemo(() => {
    if (fundMode === 'patient') {
      // Unaffected idle money: stays calm in 92..100
      return Math.max(92, Math.min(100, Math.round(100 + Math.min(0, returnPct) * 0.12)));
    }
    if (fundMode === 'leverage') {
      if (activeEnding === 'margin-call') return 12;
      const stress = Math.min(0, returnPct) * 1.4;
      return Math.max(15, Math.min(100, Math.round(88 + stress)));
    }
    // urgent money
    if (activeEnding === 'deadline') return 25;
    const stress = Math.min(0, returnPct) * 1.25;
    return Math.max(22, Math.min(100, Math.round(92 + stress)));
  }, [fundMode, returnPct, activeEnding]);

  // SVG chart coordinate helpers
  const chartW = 580;
  const chartH = 230;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const maxY = 2.5;
  const minY = 0.0;
  const xAt = (m: number) => padL + (m / 120) * innerW;
  const yAt = (val: number) => padT + ((maxY - Math.min(maxY, Math.max(minY, val))) / (maxY - minY)) * innerH;

  // Build active path & post-exit ghost path
  const activeEndMonth = exitMonth !== null ? Math.min(month, exitMonth) : month;
  const activePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= activeEndMonth; i++) {
      pts.push(`${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(priceSeries[i]).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activeEndMonth, priceSeries]);

  const ghostPath = useMemo(() => {
    if (exitMonth === null || month <= exitMonth) return '';
    const pts: string[] = [];
    for (let i = exitMonth; i <= month; i++) {
      pts.push(`${i === exitMonth ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(priceSeries[i]).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [exitMonth, month, priceSeries]);

  // Approximate price level where 2x leverage hits 130% margin call (~0.68..0.72 depending on interest)
  const approxMarginPrice = (MARGIN_CALL_RATIO * (1 + MARGIN_ANNUAL_RATE * (month / 12))) / 2;

  return (
    <section className="act-section" id="act-3">
      <div className="act-label">第 3 幕 · 核心高潮实验</div>
      <h2>期限、130% 强平线与“暴跌时的手抖”</h2>

      <p className="prose">
        市场从来不是一条温柔向上的直线。哪怕是长期表现优秀的宽基指数，10 年里也常常夹着 2 次让人怀疑人生的 30%~40% 大回撤。
      </p>
      <p className="prose">
        下面是一台 <strong>10 年市场存活模拟器</strong>（初始自有资金 ¥100,000）。切换不同的资金性质和标的质地，按下开始——看看你能不能活到第 10 年，顺便试着集齐全部 <strong>5 个结局印章</strong>！
      </p>

      <div className={`sketch-card ${cardShake ? 'shake' : ''}`}>
        {/* Scenario universe selector */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 14 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>市场剧本：</span>
          {MARKET_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className="btn"
              style={{
                padding: '5px 11px',
                fontSize: 12,
                background: universeId === sc.id ? 'var(--blue-soft)' : undefined,
                borderColor: universeId === sc.id ? 'var(--blue)' : undefined,
              }}
              onClick={() => {
                sound.playClick();
                setUniverseId(sc.id);
                resetSim();
              }}
            >
              {sc.name}
            </button>
          ))}
        </div>

        <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 12 }}>
          {assetQuality === 'good'
            ? scenario.subtitle
            : '当前标的为“持续衰退个股”：前期短暂诱多后，10 年震荡下跌近 80%。'}
        </div>

        {/* SVG Chart (Mobile-first: chart on top, thumb controls below) */}
        <div
          style={{
            position: 'relative',
            background: '#FAF6EE',
            border: '2px solid var(--ink-border)',
            borderRadius: 12,
            padding: '8px 6px 4px',
            overflow: 'hidden',
          }}
        >
          <svg viewBox={`0 0 ${chartW} ${chartH}`} width="100%" style={{ display: 'block', height: 'auto' }}>
            {/* Horizontal grid lines */}
            {[0.5, 1.0, 1.5, 2.0, 2.5].map((val) => (
              <g key={val}>
                <line
                  x1={padL}
                  y1={yAt(val)}
                  x2={chartW - padR}
                  y2={yAt(val)}
                  stroke={val === 1.0 ? 'rgba(58,53,50,0.45)' : 'rgba(58,53,50,0.14)'}
                  strokeWidth={val === 1.0 ? 1.5 : 1}
                  strokeDasharray={val === 1.0 ? '5 4' : '2 4'}
                />
                <text x={padL - 8} y={yAt(val) + 4} fontSize="11" textAnchor="end" fill="#645D56">
                  {val.toFixed(1)}x
                </text>
              </g>
            ))}

            {/* Year ticks */}
            {[0, 2, 4, 6, 8, 10].map((yr) => (
              <text
                key={yr}
                x={xAt(yr * 12)}
                y={chartH - 8}
                fontSize="11"
                textAnchor="middle"
                fill="#645D56"
              >
                第{yr}年
              </text>
            ))}

            {/* Urgent deadline red vertical line (month 18) */}
            {fundMode === 'urgent' && (
              <g>
                <line
                  x1={xAt(URGENT_DEADLINE_MONTH)}
                  y1={padT}
                  x2={xAt(URGENT_DEADLINE_MONTH)}
                  y2={chartH - padB}
                  stroke="#D6453A"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text
                  x={xAt(URGENT_DEADLINE_MONTH) + 5}
                  y={padT + 14}
                  fontSize="11"
                  fontWeight="800"
                  fill="#D6453A"
                >
                  18个月用钱死线
                </text>
              </g>
            )}

            {/* Leverage 130% margin call horizontal danger line */}
            {fundMode === 'leverage' && (
              <g>
                <line
                  x1={padL}
                  y1={yAt(approxMarginPrice)}
                  x2={chartW - padR}
                  y2={yAt(approxMarginPrice)}
                  stroke="#D6453A"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text
                  x={chartW - padR - 4}
                  y={yAt(approxMarginPrice) - 6}
                  fontSize="11"
                  fontWeight="800"
                  textAnchor="end"
                  fill="#D6453A"
                >
                  130% 强平红线
                </text>
              </g>
            )}

            {/* Post-exit ghost trajectory */}
            {ghostPath && (
              <path
                d={ghostPath}
                fill="none"
                stroke="#8A817A"
                strokeWidth="2.2"
                strokeDasharray="5 5"
                opacity="0.75"
              />
            )}

            {/* Active trajectory */}
            {activePath && (
              <path
                d={activePath}
                fill="none"
                stroke={returnPct >= 0 ? '#2E8B57' : '#D6453A'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Exit point marker */}
            {exitMonth !== null && (
              <g>
                <circle
                  cx={xAt(exitMonth)}
                  cy={yAt(priceSeries[exitMonth])}
                  r="6"
                  fill="#D6453A"
                  stroke="#FFFDF8"
                  strokeWidth="2"
                />
                <text
                  x={xAt(exitMonth) + 8}
                  y={yAt(priceSeries[exitMonth]) + 4}
                  fontSize="11"
                  fontWeight="800"
                  fill="#D6453A"
                >
                  出局点
                </text>
              </g>
            )}

            {/* Current head dot */}
            <circle
              cx={xAt(month)}
              cy={yAt(priceSeries[month])}
              r="5"
              fill={exitMonth !== null ? '#8A817A' : '#E09124'}
              stroke="#3A3532"
              strokeWidth="2"
            />
          </svg>

          {/* Stamp overlay */}
          {activeEnding && (
            <div style={{ position: 'absolute', top: 14, right: 14 }}>
              <span className={`stamp-badge stamp-${ENDINGS[activeEnding].tone}`}>
                {ENDINGS[activeEnding].stamp}
              </span>
            </div>
          )}
        </div>

        {/* Tempting red panic sell button during severe drawdown */}
        {showPanicButton && (
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn-panic" onClick={handlePanicSell}>
              🚨 已经从高点回撤 {Math.abs(Math.round(drawdownFromPeakPct))}% 了！扛不住了，我要卖出！
            </button>
          </div>
        )}

        {/* Real-time dashboard */}
        <div className="stat-grid cols-3">
          <div className="stat-box">
            <div className="stat-label">模拟进度</div>
            <div className="stat-val">
              第 {(month / 12).toFixed(1)} 年
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}> / 10年</span>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-label">你的自有净资产</div>
            <div className={`stat-val ${returnPct >= 0 ? 'text-green' : 'text-red'}`}>
              ¥{Math.round(displayedEquity).toLocaleString()}
              <span style={{ fontSize: 12, marginLeft: 4 }}>
                ({returnPct >= 0 ? '+' : ''}
                {Math.round(returnPct)}%)
              </span>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-label">
              {fundMode === 'leverage' ? '两融维持担保比例' : '当前状态'}
            </div>
            <div
              className={`stat-val ${
                fundMode === 'leverage' && currentSnap.marginRatio !== null && currentSnap.marginRatio <= 1.4
                  ? 'text-red'
                  : 'text-blue'
              }`}
            >
              {fundMode === 'leverage' && currentSnap.marginRatio !== null
                ? `${Math.round(currentSnap.marginRatio * 100)}%`
                : exitMonth !== null
                  ? '已提前离场'
                  : '持有中'}
            </div>
          </div>
        </div>

        {/* Life quality bar */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
            <span>
              日常生活安心条：
              {lifeMeter >= 85 ? ' 🍵 稳稳喝茶' : lifeMeter >= 55 ? ' 😰 开始失眠盯盘' : ' 💔 严重影响生活'}
            </span>
            <span>{lifeMeter}%</span>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{
                width: `${lifeMeter}%`,
                backgroundColor:
                  lifeMeter >= 80 ? 'var(--green)' : lifeMeter >= 50 ? 'var(--amber)' : 'var(--red)',
              }}
            />
          </div>
        </div>

        {/* Controls: Fund mode */}
        <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>① 选择你的资金性质：</div>
        <div className="option-grid cols-3" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`choice-btn ${fundMode === 'urgent' ? 'active-red' : ''}`}
            onClick={() => {
              sound.playClick();
              setFundMode('urgent');
              resetSim();
            }}
          >
            <span className="choice-title">🧨 短期急用钱</span>
            <span className="choice-desc">18 个月后必须取出付首付/学费</span>
          </button>

          <button
            type="button"
            className={`choice-btn ${fundMode === 'leverage' ? 'active-red' : ''}`}
            onClick={() => {
              sound.playClick();
              setFundMode('leverage');
              resetSim();
            }}
          >
            <span className="choice-title">⚡ 2 倍融资杠杆</span>
            <span className="choice-desc">借 10 万（年息 7.5%），130% 强平线</span>
          </button>

          <button
            type="button"
            className={`choice-btn ${fundMode === 'patient' ? 'active-green' : ''}`}
            onClick={() => {
              sound.playClick();
              setFundMode('patient');
              resetSim();
            }}
          >
            <span className="choice-title">🌱 长期闲钱</span>
            <span className="choice-desc">留足备用金后，可安心放 10 年</span>
          </button>
        </div>

        {/* Controls: Asset quality */}
        <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>② 选择标的质地（检验幸存者偏差）：</div>
        <div className="option-grid cols-2" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`choice-btn ${assetQuality === 'good' ? 'active-green' : ''}`}
            onClick={() => {
              sound.playClick();
              setAssetQuality('good');
              resetSim();
            }}
          >
            <span className="choice-title">🌳 优质分散资产（如宽基指数）</span>
            <span className="choice-desc">中途大起大落，但长期跟随经济增长</span>
          </button>

          <button
            type="button"
            className={`choice-btn ${assetQuality === 'bad' ? 'active-red' : ''}`}
            onClick={() => {
              sound.playClick();
              setAssetQuality('bad');
              resetSim();
            }}
          >
            <span className="choice-title">🥀 持续衰退单一垃圾股</span>
            <span className="choice-desc">前期脉冲诱多，随后 10 年温水煮青蛙</span>
          </button>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-primary" onClick={handleStart} style={{ flex: 1, minWidth: 160 }}>
            {isRunning ? '⏸ 暂停时间' : month > 0 && month < 120 ? '▶️ 继续推进' : '▶️ 开始 10 年模拟'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              sound.playClick();
              resetSim();
            }}
          >
            🔄 重置
          </button>
        </div>

        {/* Ending feedback callout */}
        {activeEnding && (
          <div
            className={`callout ${
              ENDINGS[activeEnding].tone === 'green'
                ? 'callout-green'
                : ENDINGS[activeEnding].tone === 'red'
                  ? 'callout-red'
                  : ''
            }`}
            style={{ marginBottom: 8 }}
          >
            <strong>{ENDINGS[activeEnding].title}</strong>
            <div style={{ marginTop: 4 }}>{ENDINGS[activeEnding].desc}</div>
          </div>
        )}

        {/* Ending collection progress */}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1.5px dashed rgba(58,53,50,0.2)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>
            结局印章收集（{unlockedEndings.length} / 5）—— 试试不同组合，或在大跌时点一下红色按钮：
          </div>
          <div className="ending-pills">
            {(Object.keys(ENDINGS) as EndingId[]).map((id) => {
              const unlocked = unlockedEndings.includes(id);
              return (
                <span key={id} className={`ending-pill ${unlocked ? 'unlocked' : ''}`}>
                  {unlocked ? `✅ ${ENDINGS[id].stamp}` : '🔒 ???'}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <p className="prose" style={{ fontSize: 14, color: 'var(--ink-soft)' }}>
        *注：普通消费贷/网贷虽无券商盘中 130% 强平线，但每月刚性本息还款同样会在低谷期拖垮现金流；而参考标普 500 等百年宽基历史数据，名义长期年化约 9.9%~10.7%（扣除通胀实际约 6.6%~7.7%），但仍存在类似“漫长失落十年”的极端盘整期。
      </p>
    </section>
  );
}
