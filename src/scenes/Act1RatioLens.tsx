import { useState } from 'react';
import { Character } from '../components/Characters.tsx';
import { CoinBurst } from '../components/CoinBurst.tsx';
import { CornerstoneBar } from '../components/CornerstoneBar.tsx';
import { calcRatioComparison, calcUnitPriceSlice } from '../engine/capitalModel.ts';
import { useSession } from '../state/sessionStore.tsx';
import { sound } from '../utils/sound.ts';

interface Act1Props {
  onNext: () => void;
}

export function Act1RatioLens({ onNext }: Act1Props) {
  const { recordRatioPick, recordStockPick, unlockStone } = useSession();

  const [tab, setTab] = useState<'efficiency' | 'unit'>('efficiency');
  const [picked, setPicked] = useState<'left' | 'right' | null>(null);
  const [equalized, setEqualized] = useState(false);

  // Beat 2: Unit-price illusion
  const [stockPick, setStockPick] = useState<'cheap' | 'pricey' | null>(null);
  const [pct, setPct] = useState(20);
  const [hasTestedUnit, setHasTestedUnit] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const ratioData = calcRatioComparison(equalized);
  const cheapSlice = calcUnitPriceSlice(5_000, 2, pct);
  const priceySlice = calcUnitPriceSlice(5_000, 200, pct);

  const handlePickRatio = (side: 'left' | 'right') => {
    sound.playPop(1.05);
    setPicked(side);
    recordRatioPick(side === 'right');
  };

  const handleToggleEqualize = () => {
    const next = !equalized;
    setEqualized(next);
    if (next) {
      sound.playFlip();
      setBurstKey((k) => k + 1);
    } else {
      sound.playPop(0.9);
    }
  };

  const handlePickStock = (which: 'cheap' | 'pricey') => {
    sound.playPop(1.05);
    setStockPick(which);
    recordStockPick(which === 'cheap');
    if (!hasTestedUnit) {
      setHasTestedUnit(true);
      unlockStone(0);
      sound.playMarimba(523.25);
      setBurstKey((k) => k + 1);
    }
  };

  const handleSliderChange = (nextPct: number) => {
    sound.playTick();
    setPct(nextPct);
    if (!hasTestedUnit) {
      setHasTestedUnit(true);
      unlockStone(0);
      sound.playMarimba(523.25);
    }
  };

  return (
    <div>
      <CornerstoneBar />

      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: tab === 'efficiency' ? 'var(--amber-soft)' : undefined,
            borderColor: tab === 'efficiency' ? 'var(--amber)' : undefined,
          }}
          onClick={() => {
            sound.playPop(1.0);
            setTab('efficiency');
          }}
        >
          ① 谁更会赚钱？
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: tab === 'unit' ? 'var(--amber-soft)' : undefined,
            borderColor: tab === 'unit' ? 'var(--amber)' : undefined,
          }}
          onClick={() => {
            sound.playPop(1.0);
            setTab('unit');
          }}
        >
          ② 便宜股的错觉
        </button>
      </div>

      {tab === 'efficiency' ? (
        <>
          <div className="stage-canvas weather-sunny">
            <CoinBurst burstKey={burstKey} count={6} />

            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginBottom: 12 }}>
              同样一年行情，凭感觉点一张卡片：下面两位谁的投资水平更高？
            </div>

            <div className="choice-grid-2">
              <button
                type="button"
                className="choice-card"
                style={{
                  background: picked === 'left' || equalized ? 'var(--green-soft)' : 'var(--paper)',
                  borderColor: picked === 'left' || equalized ? 'var(--green)' : 'var(--ink-border)',
                }}
                onClick={() => handlePickRatio('left')}
              >
                <Character id="turtle" mood={equalized || picked === 'left' ? 'happy' : 'idle'} size={68} />
                <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-soft)' }}>
                  本金 ¥{ratioData.leftPrincipal.toLocaleString()}
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: equalized ? 22 : 21,
                    fontWeight: 900,
                    color: equalized ? 'var(--green)' : 'var(--ink)',
                  }}
                >
                  赚了 ¥{ratioData.leftProfit.toLocaleString()}
                </span>
                <span
                  style={{
                    fontSize: equalized ? 15 : 12.5,
                    fontWeight: equalized ? 900 : 700,
                    color: equalized ? 'var(--green)' : 'var(--ink-soft)',
                  }}
                >
                  收益率 +50%
                </span>
              </button>

              <button
                type="button"
                className="choice-card"
                style={{
                  background: picked === 'right' && !equalized ? 'var(--amber-soft)' : 'var(--paper)',
                  borderColor: picked === 'right' && !equalized ? 'var(--amber)' : 'var(--ink-border)',
                }}
                onClick={() => handlePickRatio('right')}
              >
                <Character id="hero" mood={equalized ? 'sweat' : picked === 'right' ? 'happy' : 'idle'} size={68} />
                <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-soft)' }}>
                  本金 ¥100,000
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: equalized ? 19 : 22,
                    fontWeight: 900,
                    color: equalized ? 'var(--ink-soft)' : 'var(--amber)',
                  }}
                >
                  赚了 ¥{ratioData.rightProfit.toLocaleString()}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)' }}>
                  收益率 +15%
                </span>
              </button>
            </div>

            <div style={{ textAlign: 'center', marginTop: 14, minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {picked ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={handleToggleEqualize}>
                  {equalized ? '↩️ 切回 ¥10,000 本金再看一眼' : '🔄 给左边也换成 ¥100,000 本金试试！'}
                </button>
              ) : (
                <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>👆 先随手点上面任意一张卡片</span>
              )}
            </div>
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text">
              {equalized ? (
                <>
                  <strong>突破一：投资看的是「盈亏比例」，不是本金大小，也不是盈亏绝对值！</strong>
                  <br />
                  同样 10 万本金，+50% 能赚 5 万，是 +15% 的三倍多——几千块其实就足够开始练手了。
                </>
              ) : picked === 'right' ? (
                <>
                  15,000 确实比 5,000 看着多三倍，但那是靠 10 倍本金堆出来的。
                  <br />
                  点上面的<strong>「换成 ¥100,000 本金」</strong>看看反转！
                </>
              ) : picked === 'left' ? (
                <>
                  眼光很毒！左边虽然只赚了 ¥5,000，但赚钱效率高得多——
                  <br />
                  点上面的<strong>「换成 ¥100,000 本金」</strong>亲眼看看差距！
                </>
              ) : (
                <>
                  很多人迟迟不开始琢磨投资，最大的借口就是“反正我现在也没几个钱”。
                </>
              )}
            </p>

            <div className="action-row">
              {equalized ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    sound.playPop(1.05);
                    setTab('unit');
                  }}
                >
                  再看一个常见错觉：便宜股 vs 贵价股 →
                </button>
              ) : null}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="stage-canvas weather-sunny">
            <CoinBurst burstKey={burstKey} direction={pct >= 0 ? 'gain' : 'loss'} count={5} />

            <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)', marginBottom: 12 }}>
              手里有 ¥5,000，假设未来涨幅一样，你更想买哪只？点一下试试：
            </div>

            <div className="choice-grid-2" style={{ marginBottom: 12 }}>
              <button
                type="button"
                className={`choice-card ${stockPick === 'cheap' ? 'is-selected' : ''}`}
                onClick={() => handlePickStock('cheap')}
              >
                <span style={{ fontSize: 13, fontWeight: 900 }}>看着很“便宜”</span>
                <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>¥2 / 股 · 能买 2,500 股</span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    marginTop: 4,
                    color: !hasTestedUnit
                      ? 'var(--amber)'
                      : pct > 0
                        ? 'var(--green)'
                        : pct < 0
                          ? 'var(--red)'
                          : 'var(--ink)',
                  }}
                >
                  {!hasTestedUnit
                    ? '点我买它'
                    : pct >= 0
                      ? `+¥${cheapSlice.profit.toLocaleString()}`
                      : `-¥${Math.abs(cheapSlice.profit).toLocaleString()}`}
                </span>
              </button>

              <button
                type="button"
                className={`choice-card ${stockPick === 'pricey' ? 'is-selected' : ''}`}
                onClick={() => handlePickStock('pricey')}
              >
                <span style={{ fontSize: 13, fontWeight: 900 }}>看着“好贵”</span>
                <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>¥200 / 股 · 只买 25 股</span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 20,
                    fontWeight: 900,
                    marginTop: 4,
                    color: !hasTestedUnit
                      ? 'var(--blue)'
                      : pct > 0
                        ? 'var(--green)'
                        : pct < 0
                          ? 'var(--red)'
                          : 'var(--ink)',
                  }}
                >
                  {!hasTestedUnit
                    ? '点我买它'
                    : pct >= 0
                      ? `+¥${priceySlice.profit.toLocaleString()}`
                      : `-¥${Math.abs(priceySlice.profit).toLocaleString()}`}
                </span>
              </button>
            </div>

            {hasTestedUnit && (
              <div
                style={{
                  background: 'var(--paper)',
                  border: '1.5px solid rgba(43,40,38,0.25)',
                  borderRadius: 12,
                  padding: '9px 12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, marginBottom: 5 }}>
                  <span>左右拉动涨跌幅看看：</span>
                  <span className="tabular-nums" style={{ color: pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {pct > 0 ? `+${pct}%` : `${pct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  step={5}
                  value={pct}
                  aria-label="同步涨跌比例滑块"
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                />
              </div>
            )}

            {hasTestedUnit && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10 }}>
                <Character id="fox" mood="sweat" size={48} />
                <span className="stamp-badge stamp-green" style={{ fontSize: 12, padding: '3px 10px' }}>
                  完全一样！一分钱都不差
                </span>
              </div>
            )}
          </div>

          <div className="narrative-deck">
            <p className="subtitle-text">
              {hasTestedUnit ? (
                <>
                  <strong>爱买“便宜垃圾股”、看见好公司嫌“单价太贵”扭头就走</strong>，都是被绝对数字骗了。
                  <br />
                  把一张披萨切成 2,500 小块，披萨并不会变大——决定回报的只有涨幅比例和公司本身好不好。
                </>
              ) : (
                <>
                  为什么很多人总爱买几块钱一股的“便宜股”？<strong>先点上面任意一只买下看看！</strong>
                </>
              )}
            </p>

            <div className="action-row">
              {hasTestedUnit ? (
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => {
                    sound.playPop(1.05);
                    onNext();
                  }}
                >
                  进入突破二：给投资款判“无期徒刑” →
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
