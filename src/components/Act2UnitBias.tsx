import { useState } from 'react';
import { sound } from '../utils/sound';

export function Act2UnitBias() {
  const [investAmount, setInvestAmount] = useState(5000);
  const [changePct, setChangePct] = useState(15);
  const [swappedEfficiency, setSwappedEfficiency] = useState(false);

  const cheapPrice = 2;
  const priceyPrice = 250;
  const cheapShares = investAmount / cheapPrice;
  const priceyShares = investAmount / priceyPrice;

  const profit = Math.round((investAmount * changePct) / 100);
  const finalValue = investAmount + profit;

  // Efficiency comparison
  const linPrincipal = swappedEfficiency ? 100000 : 10000;
  const linRate = 0.2;
  const zhouPrincipal = 100000;
  const zhouRate = 0.05;

  return (
    <section className="act-section" id="act-2">
      <div className="act-label">第 2 幕 · 实验一（控制变量）</div>
      <h2>打破“单价便宜”与“本金太小”的错觉</h2>

      <p className="prose">
        很多新手走进市场，看见 250 元一股的好标的扭头就走：“太贵了买不起！”转头买 2 元一股的小盘股，心里暗喜：“便宜，5,000 块能买整整 2,500 股！”
      </p>
      <p className="prose">
        为了不偷换变量，我们把下面两只单价差 125 倍的股票绑定在<strong>同一个涨跌幅滑块</strong>上。你亲手拉一拉看看：
      </p>

      {/* Step A: Unit Bias controlled experiment */}
      <div className="sketch-card">
        <div className="slider-row" style={{ marginTop: 0 }}>
          <div className="slider-header">
            <span>投入金额</span>
            <span className="slider-value">¥{investAmount.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={1000}
            max={50000}
            step={1000}
            value={investAmount}
            onChange={(e) => {
              sound.playTick();
              setInvestAmount(Number(e.target.value));
            }}
          />
        </div>

        <div className="slider-row">
          <div className="slider-header">
            <span>两只股票同步涨跌幅（控制变量）</span>
            <span className={`slider-value ${changePct >= 0 ? 'text-green' : 'text-red'}`}>
              {changePct > 0 ? `+${changePct}%` : `${changePct}%`}
            </span>
          </div>
          <input
            type="range"
            min={-30}
            max={30}
            step={5}
            value={changePct}
            onChange={(e) => {
              sound.playTick();
              setChangePct(Number(e.target.value));
            }}
          />
        </div>

        <div className="option-grid cols-2" style={{ marginTop: 16 }}>
          {/* Cheap unit card */}
          <div className="stat-box" style={{ background: '#FFFDF8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>低价股 A（¥2 / 股）</strong>
              <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>买到 {cheapShares.toLocaleString()} 股</span>
            </div>
            {/* Visual dense tiny slices */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(20, 1fr)',
                gap: 2,
                margin: '10px 0',
                padding: 6,
                background: 'var(--paper)',
                borderRadius: 8,
                border: '1px dashed rgba(58,53,50,0.3)',
              }}
              aria-hidden="true"
            >
              {Array.from({ length: 60 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    height: 6,
                    borderRadius: 1,
                    background: changePct >= 0 ? 'var(--green)' : 'var(--red)',
                    opacity: 0.72,
                  }}
                />
              ))}
            </div>
            <div className="stat-label">期末市值：¥{finalValue.toLocaleString()}</div>
            <div className={`stat-val ${profit >= 0 ? 'text-green' : 'text-red'}`}>
              {profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`}
            </div>
          </div>

          {/* Expensive unit card */}
          <div className="stat-box" style={{ background: '#FFFDF8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>高价股 B（¥250 / 股）</strong>
              <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>买到 {priceyShares.toLocaleString()} 股</span>
            </div>
            {/* Visual fewer large blocks */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: 4,
                margin: '10px 0',
                padding: 6,
                background: 'var(--paper)',
                borderRadius: 8,
                border: '1px dashed rgba(58,53,50,0.3)',
              }}
              aria-hidden="true"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    height: 22,
                    borderRadius: 3,
                    background: changePct >= 0 ? 'var(--green)' : 'var(--red)',
                    opacity: 0.72,
                  }}
                />
              ))}
            </div>
            <div className="stat-label">期末市值：¥{finalValue.toLocaleString()}</div>
            <div className={`stat-val ${profit >= 0 ? 'text-green' : 'text-red'}`}>
              {profit >= 0 ? `+¥${profit.toLocaleString()}` : `-¥${Math.abs(profit).toLocaleString()}`}
            </div>
          </div>
        </div>

        <div className="callout callout-green" style={{ marginBottom: 0 }}>
          🍕 <strong>披萨定律：</strong>把同一张披萨切成 2,500 小块还是 20 大块，总面积一模一样。决定盈利的永远是
          <strong>涨跌百分比</strong>与公司质地，而不是单股标价看起来“便不便宜”。
        </div>
      </div>

      {/* Step B: Capital efficiency */}
      <p className="prose">
        理解了百分比，再看另一个常见借口：“我就 1 万块钱，赚 20% 也才 2,000 块，不如别人 10 万赚 5% 拿 5,000 块多。”
      </p>

      <div className="sketch-card">
        <div className="option-grid cols-2">
          <div className="stat-box" style={{ background: swappedEfficiency ? 'var(--green-soft)' : '#FFFDF8' }}>
            <div className="stat-label">
              小林（本金 ¥{linPrincipal.toLocaleString()} · 年化收益率 <strong>+20%</strong>）
            </div>
            <div className="stat-val text-green">+¥{(linPrincipal * linRate).toLocaleString()}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
              资金效率：每 1 元钱多生出 0.20 元
            </div>
          </div>

          <div className="stat-box" style={{ background: '#FFFDF8' }}>
            <div className="stat-label">
              大周（本金 ¥{zhouPrincipal.toLocaleString()} · 年化收益率 <strong>+5%</strong>）
            </div>
            <div className="stat-val text-blue">+¥{(zhouPrincipal * zhouRate).toLocaleString()}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
              资金效率：每 1 元钱多生出 0.05 元
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              sound.playClick();
              setSwappedEfficiency((v) => !v);
            }}
          >
            {swappedEfficiency ? '↩️ 恢复小林原本的 ¥10,000' : '🔄 试试把 ¥100,000 交给小林'}
          </button>
          <span style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
            {swappedEfficiency
              ? '看！同等本金下，决定结果的从来是你的“资金效率”。'
              : '点击按钮，看看同样本金谁跑得更快。'}
          </span>
        </div>
      </div>

      <p className="prose">
        所以普通人起步时，<strong>本金少反而是保护伞</strong>——你练的不是今天赚几百块，而是用最小成本练出“看相对比例、选对好资产”的资金效率。
      </p>
    </section>
  );
}
