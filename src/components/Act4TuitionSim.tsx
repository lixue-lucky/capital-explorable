import { useEffect, useMemo, useState } from 'react';
import { sound } from '../utils/sound';

export function Act4TuitionSim() {
  const [firstBet, setFirstBet] = useState(5000);
  const [drawdownPct, setDrawdownPct] = useState(35);
  const [disciplined, setDisciplined] = useState(true);
  const [raceStep, setRaceStep] = useState(20); // 0..20 (age 25..45)
  const [isRacing, setIsRacing] = useState(false);

  const tuitionCost = Math.round((firstBet * drawdownPct) / 100);
  const smallTuitionCost = Math.round((5000 * drawdownPct) / 100);

  // Simulate 20-year wealth trajectory (age 25 -> 45), monthly contribution = 1500
  const { series25, series35, final25, final35 } = useMemo(() => {
    const monthlySave = 1500;
    const annualRate = disciplined ? 0.075 : -0.02;
    const r = annualRate / 12;

    const runPath = (startAge: number) => {
      const points: number[] = [];
      let wealth = 0;
      for (let age = 25; age <= 45; age++) {
        if (age < startAge) {
          points.push(0);
          continue;
        }
        if (age === startAge) {
          wealth = 5000 * (1 - drawdownPct / 100);
          points.push(Math.round(wealth));
          continue;
        }
        for (let m = 0; m < 12; m++) {
          wealth = wealth * (1 + r) + monthlySave;
        }
        points.push(Math.round(Math.max(0, wealth)));
      }
      return points;
    };

    const s25 = runPath(25);
    const s35 = runPath(35);
    return {
      series25: s25,
      series35: s35,
      final25: s25[s25.length - 1],
      final35: s35[s35.length - 1],
    };
  }, [disciplined, drawdownPct]);

  useEffect(() => {
    if (!isRacing) return;
    const timer = window.setInterval(() => {
      setRaceStep((prev) => {
        if (prev >= 20) {
          setIsRacing(false);
          sound.playSuccess();
          return 20;
        }
        sound.playTick();
        return prev + 1;
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [isRacing]);

  const startRace = () => {
    sound.playClick();
    setRaceStep(0);
    setIsRacing(true);
  };

  // SVG path helpers
  const w = 560;
  const h = 200;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const maxVal = Math.max(850000, final25, final35);

  const xAt = (idx: number) => padL + (idx / 20) * (w - padL - padR);
  const yAt = (val: number) => padT + ((maxVal - val) / maxVal) * (h - padT - padB);

  const toPath = (arr: number[], endIdx: number) =>
    arr
      .slice(0, endIdx + 1)
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
      .join(' ');

  const currentAge = 25 + raceStep;
  const val25Now = series25[raceStep];
  const val35Now = series35[raceStep];

  return (
    <section className="act-section" id="act-4">
      <div className="act-label">第 4 幕 · 实验三（仓位 × 复盘 × 时间）</div>
      <h2>新手学费，为什么用小钱早点交最划算？</h2>

      <p className="prose">
        游泳靠看书学不会，投资也一样。绝大多数人刚进场的一两年里，都难免因为经验不足踩一次坑。
      </p>
      <p className="prose">
        但请注意：<strong>亏钱本身并不会自动变成智慧</strong>。下面我们把“初次试错仓位”、“复盘纪律”和“时间复利”拆开，你自己调一调：
      </p>

      <div className="sketch-card">
        <div className="washi-tape" />

        <div className="slider-row" style={{ marginTop: 0 }}>
          <div className="slider-header">
            <span>① 初次入场试错本金</span>
            <span className="slider-value">¥{firstBet.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={5000}
            max={500000}
            step={5000}
            value={firstBet}
            onChange={(e) => {
              sound.playTick();
              setFirstBet(Number(e.target.value));
            }}
          />
        </div>

        <div className="slider-row">
          <div className="slider-header">
            <span>② 假设新手期遭遇一次踩坑回撤</span>
            <span className="slider-value text-red">-{drawdownPct}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={50}
            step={5}
            value={drawdownPct}
            onChange={(e) => {
              sound.playTick();
              setDrawdownPct(Number(e.target.value));
            }}
          />
        </div>

        {/* Tuition comparison */}
        <div className="stat-grid">
          <div className="stat-box" style={{ background: 'var(--green-soft)' }}>
            <div className="stat-label">用 ¥5,000 小仓位练手的学费</div>
            <div className="stat-val text-green">-¥{smallTuitionCost.toLocaleString()}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 3 }}>
              几顿聚餐钱，心态稳得住
            </div>
          </div>

          <div
            className="stat-box"
            style={{ background: tuitionCost >= 30000 ? 'var(--red-soft)' : '#FFFDF8' }}
          >
            <div className="stat-label">用当前 ¥{firstBet.toLocaleString()} 入场的学费</div>
            <div className={`stat-val ${tuitionCost >= 30000 ? 'text-red' : 'text-amber'}`}>
              -¥{tuitionCost.toLocaleString()}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 3 }}>
              {tuitionCost >= 50000
                ? '伤筋动骨，极易心态崩盘离场'
                : tuitionCost >= 15000
                  ? '肉疼明显，压力开始放大'
                  : '在多数人的可承受练手范围内'}
            </div>
          </div>
        </div>

        {/* Discipline toggle */}
        <div style={{ margin: '16px 0 12px' }}>
          <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>
            ③ 关键反转：交完一次学费之后，你有没有复盘并建立分散纪律？
          </div>
          <div className="option-grid cols-2">
            <button
              type="button"
              className={`choice-btn ${disciplined ? 'active-green' : ''}`}
              onClick={() => {
                sound.playClick();
                setDisciplined(true);
              }}
            >
              <span className="choice-title">✅ 认真复盘，建立分散与纪律</span>
              <span className="choice-desc">之后按年化 ~7.5% 稳健复利，每月定投 ¥1,500 闲钱</span>
            </button>

            <button
              type="button"
              className={`choice-btn ${!disciplined ? 'active-red' : ''}`}
              onClick={() => {
                sound.playClick();
                setDisciplined(false);
              }}
            >
              <span className="choice-title">❌ 不复盘，继续听消息追涨杀跌</span>
              <span className="choice-desc">小钱亏完换大钱，反复高买低卖（年化 -2%）</span>
            </button>
          </div>
        </div>

        {/* 25 vs 35 compound race chart */}
        <div
          style={{
            background: '#FAF6EE',
            border: '2px solid var(--ink-border)',
            borderRadius: 12,
            padding: '10px 8px 8px',
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '0 6px 8px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <span className={disciplined ? 'text-green' : 'text-red'}>
                ● 25岁起步（{currentAge}岁：¥{val25Now.toLocaleString()}）
              </span>
              <span className="text-blue">
                ● 35岁起步（{currentAge}岁：¥{val35Now.toLocaleString()}）
              </span>
            </div>
            <button
              type="button"
              className="btn"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={startRace}
              disabled={isRacing}
            >
              {isRacing ? `🏃 赛跑中 (${currentAge}岁)...` : '▶️ 播放 20 年复利赛跑'}
            </button>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', height: 'auto' }}>
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const v = maxVal * ratio;
              return (
                <g key={ratio}>
                  <line
                    x1={padL}
                    y1={yAt(v)}
                    x2={w - padR}
                    y2={yAt(v)}
                    stroke="rgba(58,53,50,0.14)"
                    strokeDasharray="3 4"
                  />
                  <text x={padL - 8} y={yAt(v) + 4} fontSize="11" textAnchor="end" fill="#645D56">
                    {Math.round(v / 10000)}万
                  </text>
                </g>
              );
            })}

            {[25, 30, 35, 40, 45].map((age) => (
              <text key={age} x={xAt(age - 25)} y={h - 8} fontSize="11" textAnchor="middle" fill="#645D56">
                {age}岁
              </text>
            ))}

            <path d={toPath(series35, raceStep)} fill="none" stroke="#3B6FA0" strokeWidth="3" strokeDasharray="6 4" />
            <path
              d={toPath(series25, raceStep)}
              fill="none"
              stroke={disciplined ? '#2E8B57' : '#D6453A'}
              strokeWidth="3.2"
            />

            {/* Racing dots */}
            <circle cx={xAt(raceStep)} cy={yAt(val35Now)} r="4.5" fill="#3B6FA0" stroke="#FFFDF8" strokeWidth="1.5" />
            <circle
              cx={xAt(raceStep)}
              cy={yAt(val25Now)}
              r="5"
              fill={disciplined ? '#2E8B57' : '#D6453A'}
              stroke="#FFFDF8"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        <div className={`callout ${disciplined ? 'callout-green' : 'callout-red'}`} style={{ marginBottom: 0 }}>
          {disciplined ? (
            <>
              ⏳ <strong>早起步的真正红利：</strong>哪怕 35 岁时同样理性地先用小钱练手、绝不一把梭哈，
              25 岁起步的人仅仅因为多出了 <strong>10 年复利时间</strong>，45 岁终值仍高出约{' '}
              <strong>¥{(final25 - final35).toLocaleString()}</strong>。
            </>
          ) : (
            <>
              ⚠️ <strong>反鸡汤提醒：</strong>把开关切到“不复盘”就能看到——如果只是盲目折腾，早进场 10 年反而多亏 10 年的钱。
              <strong>小仓位实战 + 复盘升级认知</strong>，才是真学费。
            </>
          )}
        </div>
      </div>
    </section>
  );
}
