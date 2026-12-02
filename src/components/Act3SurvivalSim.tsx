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

/** Hand-drawn style expressive character SVG reacting to investor stress */
function MoodAvatar({ mood }: { mood: 'calm' | 'nervous' | 'panic' | 'victory' }) {
  const faceFill =
    mood === 'victory' ? '#E6F4EC' : mood === 'panic' ? '#FDECEA' : mood === 'nervous' ? '#FEF4E2' : '#FFFDF8';

  return (
    <svg viewBox="0 0 64 64" width="52" height="52" style={{ flexShrink: 0 }} aria-hidden="true">
      {/* Head circle */}
      <circle cx="32" cy="34" r="22" fill={faceFill} stroke="#3A3532" strokeWidth="2.4" />
      {/* Playful hair tuft */}
      <path d="M 24 14 Q 30 6 35 12 Q 40 7 42 15" fill="none" stroke="#3A3532" strokeWidth="2.2" strokeLinecap="round" />

      {mood === 'calm' && (
        <g>
          {/* Smiling closed/relaxed eyes */}
          <path d="M 21 31 Q 24 28 27 31" fill="none" stroke="#3A3532" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 37 31 Q 40 28 43 31" fill="none" stroke="#3A3532" strokeWidth="2.2" strokeLinecap="round" />
          {/* Warm smile */}
          <path d="M 25 41 Q 32 47 39 41" fill="none" stroke="#2E8B57" strokeWidth="2.4" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <circle cx="19" cy="38" r="2.8" fill="#E09124" opacity="0.28" />
          <circle cx="45" cy="38" r="2.8" fill="#E09124" opacity="0.28" />
        </g>
      )}

      {mood === 'nervous' && (
        <g>
          <circle cx="24" cy="32" r="2.4" fill="#3A3532" />
          <circle cx="40" cy="32" r="2.4" fill="#3A3532" />
          {/* Worried brows */}
          <path d="M 20 26 L 27 28" stroke="#3A3532" strokeWidth="2" strokeLinecap="round" />
          <path d="M 44 26 L 37 28" stroke="#3A3532" strokeWidth="2" strokeLinecap="round" />
          {/* Flat tense mouth */}
          <path d="M 26 43 Q 32 40 38 43" fill="none" stroke="#3A3532" strokeWidth="2.2" strokeLinecap="round" />
          {/* Single sweat drop */}
          <path d="M 49 20 Q 53 26 49 29 Q 45 26 49 20 Z" fill="#3B6FA0" opacity="0.85" />
        </g>
      )}

      {mood === 'panic' && (
        <g>
          {/* Wide shocked eyes */}
          <circle cx="24" cy="31" r="4.2" fill="#FFFDF8" stroke="#3A3532" strokeWidth="2" />
          <circle cx="24" cy="31" r="1.5" fill="#3A3532" />
          <circle cx="40" cy="31" r="4.2" fill="#FFFDF8" stroke="#3A3532" strokeWidth="2" />
          <circle cx="40" cy="31" r="1.5" fill="#3A3532" />
          {/* Wavy panic mouth */}
          <path d="M 23 44 Q 27 40 32 44 T 41 44" fill="none" stroke="#D6453A" strokeWidth="2.4" strokeLinecap="round" />
          {/* Sweat drops */}
          <path d="M 12 22 Q 15 27 12 30 Q 9 27 12 22 Z" fill="#3B6FA0" />
          <path d="M 52 20 Q 55 25 52 28 Q 49 25 52 20 Z" fill="#3B6FA0" />
        </g>
      )}

      {mood === 'victory' && (
        <g>
          {/* Happy eyes */}
          <path d="M 20 32 Q 24 27 28 32" fill="none" stroke="#2E8B57" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 36 32 Q 40 27 44 32" fill="none" stroke="#2E8B57" strokeWidth="2.5" strokeLinecap="round" />
          {/* Big grin */}
          <path d="M 24 40 Q 32 49 40 40 Z" fill="#2E8B57" stroke="#3A3532" strokeWidth="1.8" />
          {/* Sparkles */}
          <text x="48" y="20" fontSize="13">
            ✨
          </text>
        </g>
      )}
    </svg>
  );
}

export function Act3SurvivalSim() {
  const [universeId, setUniverseId] = useState<UniverseId>('classic');
  const [fundMode, setFundMode] = useState<FundMode>('urgent');
  const [assetQuality, setAssetQuality] = useState<AssetQuality>('good');
  const [speed, setSpeed] = useState<1 | 2>(1);

  const [month, setMonth] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [exitMonth, setExitMonth] = useState<number | null>(null);
  const [exitEquity, setExitEquity] = useState<number | null>(null);
  const [activeEnding, setActiveEnding] = useState<EndingId | null>(null);
  const [panicOnBadAsset, setPanicOnBadAsset] = useState(false);
  const [unlockedEndings, setUnlockedEndings] = useState<EndingId[]>([]);
  const [cardShake, setCardShake] = useState(false);

  const warnedRef = useRef(false);
  const fanfarePlayedRef = useRef(false);

  const scenario = useMemo(
    () => MARKET_SCENARIOS.find((s) => s.id === universeId) ?? MARKET_SCENARIOS[0],
    [universeId]
  );

  const priceSeries = assetQuality === 'good' ? scenario.goodSeries : BAD_ASSET_SERIES;

  const computeSnapshot = (m: number) => {
    const price = priceSeries[m];
    if (fundMode === 'leverage') {
      const grossAsset = (INITIAL_EQUITY + LEVERAGE_BORROW) * price;
      const debt = LEVERAGE_BORROW * (1 + MARGIN_ANNUAL_RATE * (m / 12));
      const equity = Math.max(0, grossAsset - debt);
      const marginRatio = grossAsset / debt;
      return { equity, marginRatio, price };
    }
    const equity = INITIAL_EQUITY * price;
    return { equity, marginRatio: null as number | null, price };
  };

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

  // Fanfare when all 5 endings are unlocked for the first time
  useEffect(() => {
    if (unlockedEndings.length === 5 && !fanfarePlayedRef.current) {
      fanfarePlayedRef.current = true;
      setTimeout(() => sound.playFanfare(), 320);
    }
  }, [unlockedEndings.length]);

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
    setPanicOnBadAsset(false);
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
    setPanicOnBadAsset(assetQuality === 'bad');
    triggerEnding('panic-sell', month, currentSnap.equity);
  };

  // Pure time ticker
  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = speed === 2 ? 42 : 85;
    const timer = window.setInterval(() => {
      setMonth((prev) => (prev >= 120 ? 120 : prev + 1));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isRunning, speed]);

  // Evaluate automatic market rules cleanly whenever month advances
  useEffect(() => {
    if (!isRunning || month === 0) return;

    if (exitMonth === null) {
      const snap = computeSnapshot(month);

      if (fundMode === 'urgent' && month === URGENT_DEADLINE_MONTH) {
        if (snap.equity < INITIAL_EQUITY) {
          triggerEnding('deadline', month, snap.equity);
        } else {
          setExitMonth(month);
          setExitEquity(snap.equity);
          sound.playStamp('warn');
        }
      } else if (
        fundMode === 'leverage' &&
        snap.marginRatio !== null &&
        snap.marginRatio <= MARGIN_CALL_RATIO
      ) {
        triggerEnding('margin-call', month, snap.equity);
      } else if (month >= 120) {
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

  // Dynamic news headline ticker reacting to market phase
  const headline = useMemo(() => {
    if (month === 0) {
      return { tone: 'neutral', text: '📰 准备就绪：选好资金性质与标的质地，按下「开始 10 年模拟」进入市场。' };
    }
    if (exitMonth !== null) {
      if (assetQuality === 'bad') {
        return { tone: 'neutral', text: '📰 你已离场，灰虚线显示这只衰退个股后来一路阴跌……' };
      }
      return { tone: 'red', text: '📰 你已经提前出局了——灰虚线正在演完你错过的后续行情……' };
    }
    if (assetQuality === 'bad' && month > 40) {
      return { tone: 'red', text: '📰 财报持续爆雷：这家公司主营萎缩、机构撤离，股价连创新低…' };
    }
    if (drawdownFromPeakPct <= -30) {
      return { tone: 'red', text: '📰 极度恐慌！朋友圈都在晒割肉销户截图，大V高呼“这次真的不一样”！' };
    }
    if (drawdownFromPeakPct <= -18) {
      return { tone: 'red', text: '📰 财经热搜：市场连续大跌！评论区一片哀嚎：“要不要先卖了避避风头？”' };
    }
    if (returnPct >= 50) {
      return { tone: 'green', text: '📰 长期复利发力：曾经让你失眠的回撤，在拉长后的曲线里只是个小坑。' };
    }
    if (returnPct >= 20) {
      return { tone: 'green', text: '📰 市场回暖：群里重新开始热闹，有人问“现在还能上车吗？”' };
    }
    return { tone: 'neutral', text: '📰 平淡震荡期：涨跌乏味，市场无人问津，考验耐心的时刻到了。' };
  }, [month, exitMonth, assetQuality, drawdownFromPeakPct, returnPct]);

  // Life quality meter (0..100)
  const lifeMeter = useMemo(() => {
    if (fundMode === 'patient') {
      return Math.max(92, Math.min(100, Math.round(100 + Math.min(0, returnPct) * 0.12)));
    }
    if (fundMode === 'leverage') {
      if (activeEnding === 'margin-call') return 12;
      const stress = Math.min(0, returnPct) * 1.4;
      return Math.max(15, Math.min(100, Math.round(88 + stress)));
    }
    if (activeEnding === 'deadline') return 25;
    const stress = Math.min(0, returnPct) * 1.25;
    return Math.max(22, Math.min(100, Math.round(92 + stress)));
  }, [fundMode, returnPct, activeEnding]);

  const avatarMood: 'calm' | 'nervous' | 'panic' | 'victory' =
    activeEnding === 'survived'
      ? 'victory'
      : lifeMeter < 55 || activeEnding === 'margin-call' || activeEnding === 'deadline' || activeEnding === 'panic-sell'
        ? 'panic'
        : lifeMeter < 85
          ? 'nervous'
          : 'calm';

  // SVG chart coordinates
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

  const approxMarginPrice = (MARGIN_CALL_RATIO * (1 + MARGIN_ANNUAL_RATE * (month / 12))) / 2;
  const absDD = Math.abs(Math.round(drawdownFromPeakPct));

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
        <div className="washi-tape" />

        {/* Scenario universe + Speed selector */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-soft)' }}>剧本：</span>
            {MARKET_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className="btn"
                style={{
                  padding: '4px 10px',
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

          <button
            type="button"
            className="btn"
            style={{ padding: '4px 10px', fontSize: 12 }}
            onClick={() => {
              sound.playClick();
              setSpeed((s) => (s === 1 ? 2 : 1));
            }}
            title="切换模拟播放速度"
          >
            ⏩ 速度：{speed}x
          </button>
        </div>

        {/* Live market headline ticker */}
        <div
          className={`news-ticker ${
            headline.tone === 'red' ? 'tone-red' : headline.tone === 'green' ? 'tone-green' : ''
          }`}
        >
          {headline.text}
        </div>

        {/* SVG Chart */}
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

            <circle
              cx={xAt(month)}
              cy={yAt(priceSeries[month])}
              r="5"
              fill={exitMonth !== null ? '#8A817A' : '#E09124'}
              stroke="#3A3532"
              strokeWidth="2"
            />
          </svg>

          {activeEnding && (
            <div style={{ position: 'absolute', top: 14, right: 14 }}>
              <span className={`stamp-badge stamp-${ENDINGS[activeEnding].tone}`}>
                {ENDINGS[activeEnding].stamp}
              </span>
            </div>
          )}
        </div>

        {/* Escalating tempting red panic-sell button */}
        {showPanicButton && (
          <div style={{ marginTop: 12 }}>
            <button type="button" className="btn-panic" onClick={handlePanicSell}>
              {absDD >= 30
                ? `🚨 暴跌 ${absDD}%！群里都在割肉了，扛不住了，我要卖出！`
                : `😰 已经从高点回撤 ${absDD}% 了！扛不住了，我要卖出！`}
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

        {/* Expressive mood avatar + life quality meter */}
        <div className="mood-row">
          <MoodAvatar mood={avatarMood} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
              <span>
                日常生活安心条：
                {avatarMood === 'victory'
                  ? ' 🎉 稳稳穿越牛熊！'
                  : lifeMeter >= 85
                    ? ' 🍵 稳稳喝茶睡大觉'
                    : lifeMeter >= 55
                      ? ' 😰 半夜刷行情失眠'
                      : ' 💔 心态与生活全乱套'}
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
            <strong>
              {activeEnding === 'panic-sell' && panicOnBadAsset
                ? '💡 惊喜彩蛋：你在“衰退垃圾股”上果断止损了！'
                : ENDINGS[activeEnding].title}
            </strong>
            <div style={{ marginTop: 4 }}>
              {activeEnding === 'panic-sell' && panicOnBadAsset
                ? '承认选错烂标的并及时止损，其实救了你一命！但如果是优质宽基指数，暴跌时手抖卖出往往就倒在了黎明前——切换回「优质分散资产」再试一次看看！'
                : ENDINGS[activeEnding].desc}
            </div>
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

          {unlockedEndings.length === 5 && (
            <div className="celebration-banner">
              <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--green)' }}>
                🏆 恭喜解锁全部 5 个结局 · 称号：「资本觉醒者」
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>
                你已经亲手踩完了期限、杠杆、选品和心态四大坑——在模拟世界交完这些学费，现实里就能少走一大截弯路！
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="prose" style={{ fontSize: 14, color: 'var(--ink-soft)' }}>
        *注：普通消费贷/网贷虽无券商盘中 130% 强平线，但每月刚性本息还款同样会在低谷期拖垮现金流；而参考标普 500 等百年宽基历史数据，名义长期年化约 9.9%~10.7%（扣除通胀实际约 6.6%~7.7%），但仍存在类似“漫长失落十年”的极端盘整期。
      </p>
    </section>
  );
}
